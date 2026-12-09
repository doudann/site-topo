"""Initialise la base avec les 8 équipements, leurs unités de parc et un historique de calibrage.
Usage : python seed.py            (ne fait rien si la base contient déjà des équipements)
        python seed.py --reset    (vide et recrée)
"""
import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path

from sqlmodel import Session, SQLModel, select

from app.db import engine, init_db
from app.models import CalibrationLog, Equipment, EquipmentUnit

DATA = json.loads((Path(__file__).parent / "seed_data.json").read_text(encoding="utf-8"))
OPERATEURS = ["J. Mbarga", "E. Nkoulou", "A. Tchoumi"]


def snake(name: str) -> str:
    return re.sub(r"(?<!^)(?=[A-Z])", "_", name).lower()


def to_model(item: dict) -> Equipment:
    d = {snake(k): v for k, v in item.items() if k != "id"}
    # Images servies par l'API : /media/equipements/<fichier>.webp
    d["image_url"] = "/media/equipements/" + Path(item["imageUrl"]).name if item.get("imageUrl") else None
    for k in ("last_calibration_date", "next_calibration_date"):
        d[k] = date.fromisoformat(d[k]) if d.get(k) else None
    return Equipment(**d)


def run(reset: bool = False):
    if reset:
        SQLModel.metadata.drop_all(engine)
    init_db()
    with Session(engine) as s:
        if s.exec(select(Equipment)).first():
            print("Base déjà initialisée (utilisez --reset pour recréer).")
            return
        for item in DATA:
            e = to_model(item)
            s.add(e)
            s.flush()
            for i in range(e.stock_rent):
                s.add(EquipmentUnit(equipment_id=e.id, serial_number=f"{e.serial_prefix}{e.service_year}{i + 1:03d}",
                                    service_year=e.service_year))
            # 3 passages au banc, tous les 6 mois, le dernier = last_calibration_date
            last = e.last_calibration_date or date.today()
            for n, verdict in enumerate(["conforme", "ajuste", "conforme"]):
                d = last - timedelta(days=182 * (2 - n))
                s.add(CalibrationLog(equipment_id=e.id, date_calibrage=d, operateur_banc=OPERATEURS[n % 3],
                                     ecart_mesure=e.residual_error if n == 2 else "dans la tolérance",
                                     verdict=verdict,
                                     fichier_pv_pdf=f"/media/pv/{e.slug}-{d.isoformat()}.pdf"))
        s.commit()
        print(f"{len(DATA)} équipements créés.")


if __name__ == "__main__":
    run(reset="--reset" in sys.argv)
