"""Modèle de base de données (SQLModel). Compatible SQLite (local) et PostgreSQL (prod)."""
from datetime import date, datetime
from typing import Optional

from sqlalchemy import JSON, Column
from sqlmodel import Field, Relationship, SQLModel


def now():
    return datetime.utcnow()


class Equipment(SQLModel, table=True):
    __tablename__ = "equipments"
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(unique=True, index=True)
    name: str
    brand: str
    category: str = Field(index=True)  # drone | station | gnss | accessoire
    discipline_tags: list = Field(default_factory=list, sa_column=Column(JSON))
    image_url: Optional[str] = None
    condition: str = ""
    summary: str = ""
    sale_available: bool = True
    sale_price_fcfa: int = 0
    stock_sale: int = 0
    rent_available: bool = True
    rent_daily_fcfa: int = 0
    deposit_fcfa: int = 0
    stock_rent: int = 0
    service_year: Optional[int] = None
    usage_metric: str = ""
    precision_factory: str = ""
    precision_after_calibration: str = ""
    residual_error: str = ""
    last_calibration_date: Optional[date] = None
    next_calibration_date: Optional[date] = None
    calibration_lab: str = ""
    certificate_ref: str = ""
    serial_prefix: str = ""
    warranty_or_support: str = ""
    included_accessories: list = Field(default_factory=list, sa_column=Column(JSON))
    highlights: list = Field(default_factory=list, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=now)
    updated_at: datetime = Field(default_factory=now)

    calibration_logs: list["CalibrationLog"] = Relationship(back_populates="equipment")
    units: list["EquipmentUnit"] = Relationship(back_populates="equipment")


class CalibrationLog(SQLModel, table=True):
    __tablename__ = "calibration_logs"
    id: Optional[int] = Field(default=None, primary_key=True)
    equipment_id: int = Field(foreign_key="equipments.id", index=True)
    date_calibrage: date
    operateur_banc: str
    ecart_mesure: str
    verdict: str  # conforme | ajuste | non_conforme
    fichier_pv_pdf: Optional[str] = None
    equipment: Optional[Equipment] = Relationship(back_populates="calibration_logs")


class EquipmentUnit(SQLModel, table=True):
    """Unité physique du parc locatif (numéro de série)."""
    __tablename__ = "equipment_units"
    id: Optional[int] = Field(default=None, primary_key=True)
    equipment_id: int = Field(foreign_key="equipments.id", index=True)
    serial_number: str = Field(unique=True)
    service_year: Optional[int] = None
    actif: bool = True
    equipment: Optional[Equipment] = Relationship(back_populates="units")


class Quote(SQLModel, table=True):
    __tablename__ = "quotes"
    id: Optional[int] = Field(default=None, primary_key=True)
    reference: str = Field(unique=True, index=True)  # DEV-YYYY-XXXX
    nom: str
    entreprise: str = ""
    telephone: str
    ville_chantier: str
    mode_retrait: str = "retrait"
    notes: str = ""
    total_achat_fcfa: int = 0
    total_location_fcfa: int = 0
    caution_fcfa: int = 0
    statut: str = "nouveau"  # nouveau | confirme | cloture
    created_at: datetime = Field(default_factory=now)
    lines: list["QuoteLine"] = Relationship(back_populates="quote")


class QuoteLine(SQLModel, table=True):
    __tablename__ = "quote_lines"
    id: Optional[int] = Field(default=None, primary_key=True)
    quote_id: int = Field(foreign_key="quotes.id", index=True)
    equipment_id: int = Field(foreign_key="equipments.id")
    mode: str  # achat | location
    quantite: int = 1
    date_debut: Optional[date] = None
    date_fin: Optional[date] = None
    jours: int = 0
    remise_pourcent: int = 0
    prix_unitaire_fcfa: int = 0
    total_fcfa: int = 0
    caution_fcfa: int = 0
    quote: Optional[Quote] = Relationship(back_populates="lines")


class RentalReservation(SQLModel, table=True):
    __tablename__ = "rental_reservations"
    id: Optional[int] = Field(default=None, primary_key=True)
    equipment_id: int = Field(foreign_key="equipments.id", index=True)
    unit_id: int = Field(foreign_key="equipment_units.id", index=True)
    quote_id: Optional[int] = Field(default=None, foreign_key="quotes.id")
    date_debut: date
    date_fin: date
    statut: str = "reserve"  # reserve | en_cours | retourne | annule
