"""API TERRA-MÈTRE — FastAPI."""
import os
import random
from contextlib import asynccontextmanager
from datetime import date, datetime
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, select

from . import pricing
from .db import get_session, init_db
from .models import CalibrationLog, Equipment, EquipmentUnit, Quote, QuoteLine, RentalReservation
from .schemas import (AvailabilityIn, AvailabilityOut, CalibrationIn, EquipmentDetail, EquipmentOut,
                      EquipmentUpdate, QuoteCreated, QuoteIn, StatusIn)

ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "change-moi")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
MEDIA_DIR = Path(os.getenv("MEDIA_DIR", Path(__file__).resolve().parent.parent / "media"))
ACTIVE = ("reserve", "en_cours")


@asynccontextmanager
async def lifespan(_app):
    init_db()
    yield


app = FastAPI(title="TERRA-MÈTRE API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["*"], allow_headers=["*"])
MEDIA_DIR.joinpath("equipements").mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")


def require_admin(x_admin_token: str = Header(default="")):
    if x_admin_token != ADMIN_TOKEN:
        raise HTTPException(401, "Token admin invalide")


# ---------- Logique de disponibilité ----------
def free_units(s: Session, equipment_id: int, debut: date, fin: date) -> list[EquipmentUnit]:
    units = s.exec(select(EquipmentUnit).where(EquipmentUnit.equipment_id == equipment_id, EquipmentUnit.actif == True)).all()  # noqa: E712
    resas = s.exec(select(RentalReservation).where(RentalReservation.equipment_id == equipment_id,
                                                   RentalReservation.statut.in_(ACTIVE))).all()
    busy = {r.unit_id for r in resas if pricing.overlaps(debut, fin, r.date_debut, r.date_fin)}
    return [u for u in units if u.id not in busy]


def get_equipment_or_404(s: Session, equipment_id: int) -> Equipment:
    e = s.get(Equipment, equipment_id)
    if not e:
        raise HTTPException(404, "Équipement introuvable")
    return e


# ---------- Public ----------
@app.get("/api/health")
def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


@app.get("/api/equipements", response_model=list[EquipmentOut], response_model_by_alias=True)
def list_equipments(category: Optional[str] = None, mode: Optional[str] = Query(None, pattern="^(achat|location)$"),
                    discipline: Optional[str] = None, in_stock: bool = False, q: Optional[str] = None,
                    s: Session = Depends(get_session)):
    items = s.exec(select(Equipment).order_by(Equipment.id)).all()
    out = []
    for e in items:
        if category and e.category != category:
            continue
        if mode == "achat" and not e.sale_available:
            continue
        if mode == "location" and not e.rent_available:
            continue
        if discipline and discipline not in (e.discipline_tags or []):
            continue
        if in_stock and not ((mode != "location" and e.stock_sale > 0) or (mode != "achat" and e.stock_rent > 0)):
            continue
        if q and q.lower() not in f"{e.name} {e.brand} {e.summary}".lower():
            continue
        out.append(e)
    return out


@app.get("/api/equipements/{slug}", response_model=EquipmentDetail, response_model_by_alias=True)
def get_equipment(slug: str, s: Session = Depends(get_session)):
    e = s.exec(select(Equipment).where(Equipment.slug == slug)).first()
    if not e:
        raise HTTPException(404, "Équipement introuvable")
    detail = EquipmentDetail.model_validate(e)
    detail.calibration_logs = sorted(e.calibration_logs, key=lambda l: l.date_calibrage, reverse=True)
    return detail


@app.post("/api/locations/disponibilite", response_model=AvailabilityOut, response_model_by_alias=True)
def availability(body: AvailabilityIn, s: Session = Depends(get_session)):
    if body.date_fin < body.date_debut:
        raise HTTPException(422, "La date de fin doit être après la date de début")
    e = get_equipment_or_404(s, body.equipment_id)
    days = pricing.rental_days(body.date_debut, body.date_fin)
    libres = len(free_units(s, e.id, body.date_debut, body.date_fin))
    return AvailabilityOut(disponible=e.rent_available and libres >= body.quantite, unites_libres=libres,
                           prix_total_fcfa=pricing.rental_total(e.rent_daily_fcfa, days, body.quantite),
                           remise_pourcent=pricing.discount_percent(days), caution_fcfa=e.deposit_fcfa * body.quantite)


def new_reference(s: Session) -> str:
    year = date.today().year
    while True:
        ref = f"DEV-{year}-{random.randint(1000, 9999)}"
        if not s.exec(select(Quote).where(Quote.reference == ref)).first():
            return ref


@app.post("/api/devis", response_model=QuoteCreated, response_model_by_alias=True, status_code=201)
def create_quote(body: QuoteIn, s: Session = Depends(get_session)):
    c = body.client
    quote = Quote(reference=new_reference(s), nom=c.nom, entreprise=c.entreprise, telephone=c.telephone,
                  ville_chantier=c.ville_chantier, mode_retrait=c.mode_retrait, notes=c.notes)
    s.add(quote)
    s.flush()
    reserved_now: dict[int, set[int]] = {}

    for l in body.lignes:
        e = get_equipment_or_404(s, l.equipment_id)
        if l.mode == "achat":
            if not e.sale_available or e.stock_sale < l.quantite:
                s.rollback()
                raise HTTPException(409, f"Stock insuffisant à la vente pour {e.name}")
            total = e.sale_price_fcfa * l.quantite
            s.add(QuoteLine(quote_id=quote.id, equipment_id=e.id, mode="achat", quantite=l.quantite,
                            prix_unitaire_fcfa=e.sale_price_fcfa, total_fcfa=total))
            quote.total_achat_fcfa += total
        else:
            if not (l.date_debut and l.date_fin) or l.date_fin < l.date_debut:
                s.rollback()
                raise HTTPException(422, f"Dates de location invalides pour {e.name}")
            libres = [u for u in free_units(s, e.id, l.date_debut, l.date_fin)
                      if u.id not in reserved_now.get(e.id, set())]
            if not e.rent_available or len(libres) < l.quantite:
                s.rollback()
                raise HTTPException(409, f"Plus assez d'unités libres pour {e.name} sur ces dates")
            days = pricing.rental_days(l.date_debut, l.date_fin)
            total = pricing.rental_total(e.rent_daily_fcfa, days, l.quantite)
            caution = e.deposit_fcfa * l.quantite
            s.add(QuoteLine(quote_id=quote.id, equipment_id=e.id, mode="location", quantite=l.quantite,
                            date_debut=l.date_debut, date_fin=l.date_fin, jours=days,
                            remise_pourcent=pricing.discount_percent(days), prix_unitaire_fcfa=e.rent_daily_fcfa,
                            total_fcfa=total, caution_fcfa=caution))
            for u in libres[: l.quantite]:  # réservation provisoire des unités
                s.add(RentalReservation(equipment_id=e.id, unit_id=u.id, quote_id=quote.id,
                                        date_debut=l.date_debut, date_fin=l.date_fin))
                reserved_now.setdefault(e.id, set()).add(u.id)
            quote.total_location_fcfa += total
            quote.caution_fcfa += caution

    s.commit()
    s.refresh(quote)
    return QuoteCreated(reference=quote.reference, created_at=quote.created_at,
                        message="Merci ! Votre demande est enregistrée, nous vous rappelons sous 24 h.",
                        total_achat_fcfa=quote.total_achat_fcfa, total_location_fcfa=quote.total_location_fcfa,
                        caution_fcfa=quote.caution_fcfa)


# ---------- Admin (header X-Admin-Token) ----------
admin = [Depends(require_admin)]


@app.patch("/api/admin/equipements/{equipment_id}", dependencies=admin, response_model=EquipmentOut, response_model_by_alias=True)
def update_equipment(equipment_id: int, body: EquipmentUpdate, s: Session = Depends(get_session)):
    e = get_equipment_or_404(s, equipment_id)
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(e, k, v)
    e.updated_at = datetime.utcnow()
    s.add(e)
    s.commit()
    s.refresh(e)
    return e


@app.post("/api/admin/equipements/{equipment_id}/calibrages", dependencies=admin, status_code=201)
def add_calibration(equipment_id: int, body: CalibrationIn, s: Session = Depends(get_session)):
    e = get_equipment_or_404(s, equipment_id)
    log = CalibrationLog(equipment_id=e.id, **body.model_dump(exclude={"certificate_ref", "next_calibration_date"}))
    e.last_calibration_date = body.date_calibrage
    if body.certificate_ref:
        e.certificate_ref = body.certificate_ref
    if body.next_calibration_date:
        e.next_calibration_date = body.next_calibration_date
    s.add_all([log, e])
    s.commit()
    return {"id": log.id}


@app.get("/api/admin/devis", dependencies=admin)
def list_quotes(s: Session = Depends(get_session)):
    quotes = s.exec(select(Quote).order_by(Quote.created_at.desc())).all()
    return [{**q.model_dump(), "lignes": [l.model_dump() for l in q.lines]} for q in quotes]


@app.patch("/api/admin/devis/{reference}", dependencies=admin)
def update_quote_status(reference: str, body: StatusIn, s: Session = Depends(get_session)):
    if body.statut not in ("nouveau", "confirme", "cloture"):
        raise HTTPException(422, "Statut invalide")
    q = s.exec(select(Quote).where(Quote.reference == reference)).first()
    if not q:
        raise HTTPException(404, "Devis introuvable")
    q.statut = body.statut
    s.add(q)
    s.commit()
    return {"reference": q.reference, "statut": q.statut}


@app.get("/api/admin/reservations", dependencies=admin)
def list_reservations(s: Session = Depends(get_session)):
    return s.exec(select(RentalReservation).order_by(RentalReservation.date_debut)).all()


@app.patch("/api/admin/reservations/{resa_id}", dependencies=admin)
def update_reservation(resa_id: int, body: StatusIn, s: Session = Depends(get_session)):
    if body.statut not in ("reserve", "en_cours", "retourne", "annule"):
        raise HTTPException(422, "Statut invalide")
    r = s.get(RentalReservation, resa_id)
    if not r:
        raise HTTPException(404, "Réservation introuvable")
    r.statut = body.statut
    s.add(r)
    s.commit()
    return r
