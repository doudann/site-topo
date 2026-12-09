import os
from datetime import date

os.environ["DATABASE_URL"] = "sqlite:///./test_terra.db"
os.environ["ADMIN_TOKEN"] = "test-token"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import seed  # noqa: E402
from app import pricing  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture()
def client():
    seed.run(reset=True)
    with TestClient(app) as c:
        yield c


# --- Remises FCFA ---
@pytest.mark.parametrize("days,expected", [(1, 0), (3, 0), (4, 10), (7, 10), (8, 20), (21, 20), (22, 30), (60, 30)])
def test_discount(days, expected):
    assert pricing.discount_percent(days) == expected


def test_rental_total():
    assert pricing.rental_total(10000, 3) == 30000
    assert pricing.rental_total(10000, 4) == 36000          # -10 %
    assert pricing.rental_total(10000, 10, qty=2) == 160000  # -20 %
    assert pricing.rental_total(10000, 22) == 154000         # -30 %


def test_rental_days_inclusive():
    assert pricing.rental_days(date(2027, 1, 1), date(2027, 1, 3)) == 3


# --- Chevauchement ---
def test_overlaps():
    d = lambda x: date(2027, 1, x)  # noqa: E731
    assert pricing.overlaps(d(1), d(5), d(5), d(9))      # même jour de bascule
    assert pricing.overlaps(d(3), d(4), d(1), d(10))     # inclus
    assert not pricing.overlaps(d(1), d(4), d(5), d(9))  # consécutifs


# --- API ---
def test_health_and_list(client):
    assert client.get("/api/health").json()["status"] == "ok"
    items = client.get("/api/equipements").json()
    assert len(items) == 19 and "rentDailyFcfa" in items[0]
    assert all(i["category"] == "drone" for i in client.get("/api/equipements?category=drone").json())


def test_detail_has_calibration_logs(client):
    e = client.get("/api/equipements/topcon-gt-1200").json()
    assert len(e["calibrationLogs"]) == 3


def test_devis_and_overlap(client):
    gt = client.get("/api/equipements/topcon-gt-1200").json()  # 1 seule unité en location
    line = {"equipmentId": gt["id"], "mode": "location", "quantite": 1, "dateDebut": "2027-02-01", "dateFin": "2027-02-10"}
    payload = {"client": {"nom": "Test", "telephone": "699000000", "villeChantier": "Douala"}, "lignes": [line]}

    r = client.post("/api/devis", json=payload)
    assert r.status_code == 201
    body = r.json()
    assert body["reference"].startswith("DEV-")
    assert body["totalLocationFcfa"] == pricing.rental_total(gt["rentDailyFcfa"], 10)  # -20 % recalculé serveur
    assert body["cautionFcfa"] == gt["depositFcfa"]

    # Unité déjà prise sur une période qui chevauche -> refus
    dispo = client.post("/api/locations/disponibilite", json={"equipmentId": gt["id"], "dateDebut": "2027-02-05", "dateFin": "2027-02-12"}).json()
    assert dispo["disponible"] is False and dispo["unitesLibres"] == 0
    assert client.post("/api/devis", json={**payload, "lignes": [{**line, "dateDebut": "2027-02-10", "dateFin": "2027-02-11"}]}).status_code == 409

    # Période libre -> OK
    assert client.post("/api/devis", json={**payload, "lignes": [{**line, "dateDebut": "2027-02-11", "dateFin": "2027-02-12"}]}).status_code == 201


def test_devis_achat_stock(client):
    m = client.get("/api/equipements/dji-matrice-350-rtk-p1").json()
    p = {"client": {"nom": "Test", "telephone": "699000000", "villeChantier": "Yaoundé"},
         "lignes": [{"equipmentId": m["id"], "mode": "achat", "quantite": 5}]}
    assert client.post("/api/devis", json=p).status_code == 409
    p["lignes"][0]["quantite"] = 1
    assert client.post("/api/devis", json=p).json()["totalAchatFcfa"] == m["salePriceFcfa"]


def test_admin_protected(client):
    assert client.patch("/api/admin/equipements/1", json={"stock_sale": 9}).status_code == 401
    r = client.patch("/api/admin/equipements/1", json={"stock_sale": 9}, headers={"X-Admin-Token": "test-token"})
    assert r.json()["stockSale"] == 9
