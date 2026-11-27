"""Validation tests for FastAPI analytical endpoints."""

import json
from pathlib import Path

from fastapi.testclient import TestClient

from main import SUMMARY_JSON, app


client = TestClient(app)


def test_health_and_metadata() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    meta = client.get("/api/metadata")
    assert meta.status_code == 200
    data = meta.json()
    assert data["project_title"] == "Global Health Supply Chain Freight Cost & Delivery Performance Analysis"
    assert len(data["filters"]["countries"]) == 43
    assert len(data["filters"]["years"]) == 10


def test_dashboard_reconciles_with_summary() -> None:
    with open(SUMMARY_JSON, encoding="utf-8") as f:
        summary = json.load(f)

    res = client.get("/api/dashboard")
    assert res.status_code == 200
    d = res.json()
    assert d["empty"] is False
    kpis = d["kpis"]
    assert kpis["total_shipments"] == summary["kpis"]["total_unique_shipments"]
    assert kpis["total_line_items"] == summary["kpis"]["total_line_items"]
    assert abs(kpis["total_commodity_value_usd"] - summary["kpis"]["total_commodity_value_usd"]) < 0.05
    assert abs(kpis["total_freight_usd"] - summary["kpis"]["total_freight_cost_usd"]) < 0.05
    assert kpis["on_time_rate_shipment_pct"] == summary["kpis"]["on_time_delivery_rate_shipment_pct"]


def test_dashboard_filters_and_empty_state() -> None:
    res = client.get("/api/dashboard?fulfill_via=Direct%20Drop&shipment_mode=Air")
    assert res.status_code == 200
    assert res.json()["kpis"]["total_shipments"] == 3017

    empty = client.get("/api/dashboard?country=NonExistentCountry")
    assert empty.status_code == 200
    assert empty.json()["empty"] is True

    bad = client.get("/api/dashboard?year_from=2014&year_to=2010")
    assert bad.status_code == 400


def test_shipments_pagination_and_export() -> None:
    res = client.get("/api/shipments?page=1&page_size=10&sort_by=shipment_freight_usd&sort_dir=desc")
    assert res.status_code == 200
    payload = res.json()
    assert payload["total"] == 7030
    assert len(payload["rows"]) == 10
    assert payload["rows"][0]["asn_dn_num"] == "ASN-21423"

    exp = client.get("/api/shipments/export?country=Rwanda")
    assert exp.status_code == 200
    assert "ASN-21423" in exp.text
