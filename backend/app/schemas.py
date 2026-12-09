"""Schémas d'entrée/sortie. Sortie JSON en camelCase pour correspondre au front React."""
from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


class CalibrationLogOut(Camel):
    id: int
    date_calibrage: date
    operateur_banc: str
    ecart_mesure: str
    verdict: str
    fichier_pv_pdf: Optional[str] = None


class EquipmentOut(Camel):
    id: int
    slug: str
    name: str
    brand: str
    category: str
    discipline_tags: list[str] = []
    image_url: Optional[str] = None
    condition: str
    summary: str
    sale_available: bool
    sale_price_fcfa: int
    stock_sale: int
    rent_available: bool
    rent_daily_fcfa: int
    deposit_fcfa: int
    stock_rent: int
    service_year: Optional[int]
    usage_metric: str
    precision_factory: str
    precision_after_calibration: str
    residual_error: str
    last_calibration_date: Optional[date]
    next_calibration_date: Optional[date]
    calibration_lab: str
    certificate_ref: str
    serial_prefix: str
    warranty_or_support: str
    included_accessories: list[str] = []
    highlights: list[str] = []


class EquipmentDetail(EquipmentOut):
    calibration_logs: list[CalibrationLogOut] = []


class AvailabilityIn(Camel):
    equipment_id: int
    date_debut: date
    date_fin: date
    quantite: int = Field(1, ge=1)


class AvailabilityOut(Camel):
    disponible: bool
    unites_libres: int
    prix_total_fcfa: int
    remise_pourcent: int
    caution_fcfa: int


class ClientIn(Camel):
    nom: str = Field(min_length=2)
    entreprise: str = ""
    telephone: str = Field(min_length=6)
    ville_chantier: str = Field(min_length=2)
    mode_retrait: Literal["retrait", "livraison"] = "retrait"
    notes: str = ""


class QuoteLineIn(Camel):
    equipment_id: int
    mode: Literal["achat", "location"]
    quantite: int = Field(1, ge=1)
    date_debut: Optional[date] = None
    date_fin: Optional[date] = None


class QuoteIn(Camel):
    client: ClientIn
    lignes: list[QuoteLineIn] = Field(min_length=1)


class QuoteCreated(Camel):
    reference: str
    created_at: datetime
    message: str
    total_achat_fcfa: int
    total_location_fcfa: int
    caution_fcfa: int


# --- Admin ---
class EquipmentUpdate(BaseModel):
    """Champs modifiables par l'admin (snake_case)."""
    sale_price_fcfa: Optional[int] = None
    stock_sale: Optional[int] = None
    rent_daily_fcfa: Optional[int] = None
    deposit_fcfa: Optional[int] = None
    stock_rent: Optional[int] = None
    sale_available: Optional[bool] = None
    rent_available: Optional[bool] = None
    image_url: Optional[str] = None
    condition: Optional[str] = None
    summary: Optional[str] = None
    precision_after_calibration: Optional[str] = None
    residual_error: Optional[str] = None
    last_calibration_date: Optional[date] = None
    next_calibration_date: Optional[date] = None
    certificate_ref: Optional[str] = None


class CalibrationIn(BaseModel):
    date_calibrage: date
    operateur_banc: str
    ecart_mesure: str
    verdict: Literal["conforme", "ajuste", "non_conforme"]
    fichier_pv_pdf: Optional[str] = None
    certificate_ref: Optional[str] = None
    next_calibration_date: Optional[date] = None


class StatusIn(BaseModel):
    statut: str
