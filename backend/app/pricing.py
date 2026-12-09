"""Règles métier : remises de location et chevauchement de dates (mêmes règles que src/utils/format.js)."""
from datetime import date


def rental_days(debut: date, fin: date) -> int:
    """Nombre de jours inclusifs (du 1er au 3 = 3 jours)."""
    return max((fin - debut).days + 1, 0)


def discount_percent(days: int) -> int:
    if days >= 22:
        return 30
    if days >= 8:
        return 20
    if days >= 4:
        return 10
    return 0


def rental_total(daily_fcfa: int, days: int, qty: int = 1) -> int:
    brut = daily_fcfa * days * qty
    return round(brut * (100 - discount_percent(days)) / 100)


def overlaps(a_debut: date, a_fin: date, b_debut: date, b_fin: date) -> bool:
    """Deux périodes inclusives se chevauchent-elles ?"""
    return a_debut <= b_fin and b_debut <= a_fin
