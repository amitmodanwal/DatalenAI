import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.razorpay_service import RazorpayService

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "DataLens" in data["service"]

def test_auth_and_login():
    # Login with seeded demo account
    response = client.post("/api/auth/login", json={
        "email": "student@datalens.ai",
        "password": "StudentPass123!"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "student@datalens.ai"
    assert data["user"]["role"] == "student"

def test_load_sample_dataset_and_audit():
    response = client.post("/api/upload/sample/student")
    assert response.status_code == 200
    data = response.json()
    session_id = data["id"]
    assert data["row_count"] == 25
    assert data["col_count"] == 9
    assert data["audit"]["quality_score"] > 80
    assert len(data["audit"]["columns"]) == 9
    return session_id

def test_statistics_and_charts():
    # Load sample
    sample_res = client.post("/api/upload/sample/retail")
    assert sample_res.status_code == 200
    session_id = sample_res.json()["id"]

    # Get summary statistics
    stats_res = client.get(f"/api/statistics/{session_id}")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert len(stats["numerical"]) > 0
    assert len(stats["categorical"]) > 0

    # Get dynamic chart data: Bar chart
    bar_chart_res = client.post("/api/statistics/chart-data", json={
        "session_id": session_id,
        "chart_type": "bar",
        "x_column": "Category",
        "y_column": "Revenue",
        "aggregation": "sum"
    })
    assert bar_chart_res.status_code == 200
    chart_data = bar_chart_res.json()
    assert len(chart_data["data"]) > 0

    # Get preview-data
    preview_res = client.get(f"/api/statistics/preview-data/{session_id}?limit=25")
    assert preview_res.status_code == 200
    preview_data = preview_res.json()
    assert "preview_records" in preview_data
    assert len(preview_data["preview_records"]) > 0
    assert "columns" in preview_data

def test_preview_data_with_nans():
    # Upload a CSV that explicitly contains NaNs and empty cells
    import io
    csv_content = "Name,Age,Score,Notes\nAlice,24,,Good\nBob,,95.5,\nCharlie,30,88.0,nan\n"
    files = {"file": ("nan_test.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    upload_res = client.post("/api/upload", files=files)
    assert upload_res.status_code == 200
    session_id = upload_res.json()["id"]

    # Preview data should successfully return with nulls, not crash with 500
    preview_res = client.get(f"/api/statistics/preview-data/{session_id}?limit=10")
    assert preview_res.status_code == 200
    preview_data = preview_res.json()
    records = preview_data["preview_records"]
    assert len(records) == 3
    # Check that Alice's Score is None
    assert records[0]["Score"] is None
    # Check that Bob's Age is None
    assert records[1]["Age"] is None
    # Check that Charlie's Notes ('nan') is sanitized to None
    assert records[2]["Notes"] is None

def test_cleaning_preview_and_apply():
    sample_res = client.post("/api/upload/sample/student")
    session_id = sample_res.json()["id"]

    # Preview dropping duplicates
    prev_res = client.post("/api/cleaning/preview", json={
        "session_id": session_id,
        "action": {
            "action_type": "remove_duplicates",
            "params": {}
        }
    })
    assert prev_res.status_code == 200
    prev_data = prev_res.json()
    assert "diff_summary" in prev_data

    # Apply cleaning action
    apply_res = client.post("/api/cleaning/apply", json={
        "session_id": session_id,
        "actions": [{
            "action_type": "remove_duplicates",
            "params": {}
        }]
    })
    assert apply_res.status_code == 200
    assert apply_res.json()["id"] == session_id

def test_ai_insights_and_chat():
    sample_res = client.post("/api/upload/sample/student")
    session_id = sample_res.json()["id"]

    # AI Insights
    insights_res = client.get(f"/api/ai/insights/{session_id}")
    assert insights_res.status_code == 200
    insights = insights_res.json()
    assert "summary" in insights
    assert len(insights["key_findings"]) > 0
    assert len(insights["recommendations"]) > 0
    assert len(insights["limitations"]) > 0

    # AI Chat
    chat_res = client.post("/api/ai/chat", json={
        "session_id": session_id,
        "message": "Are there any missing values in this dataset?"
    })
    assert chat_res.status_code == 200
    chat_data = chat_res.json()
    assert "reply" in chat_data
    assert len(chat_data["suggested_followups"]) > 0

def test_pdf_report_generation():
    sample_res = client.post("/api/upload/sample/retail")
    session_id = sample_res.json()["id"]

    report_res = client.get(f"/api/reports/download-pdf/{session_id}")
    assert report_res.status_code == 200
    assert report_res.headers["content-type"] == "application/pdf"
    assert len(report_res.content) > 1000

def test_razorpay_verification_and_subscription():
    # Login as student
    login_res = client.post("/api/auth/login", json={
        "email": "student@datalens.ai",
        "password": "StudentPass123!"
    })
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create order
    order_res = client.post("/api/subscriptions/create-order", json={"plan_id": "pro"}, headers=headers)
    assert order_res.status_code == 200
    order_data = order_res.json()
    order_id = order_data["order_id"]

    payment_id = "pay_test_9876543210"
    valid_sig = RazorpayService.compute_signature(order_id, payment_id)

    # Verify valid payment signature
    verify_res = client.post("/api/subscriptions/verify-payment", json={
        "order_id": order_id,
        "payment_id": payment_id,
        "signature": valid_sig,
        "plan_id": "pro"
    }, headers=headers)
    assert verify_res.status_code == 200
    assert verify_res.json()["plan"] == "pro"

def test_privacy_purge():
    sample_res = client.post("/api/upload/sample/student")
    session_id = sample_res.json()["id"]

    purge_res = client.post(f"/api/analysis/{session_id}/purge")
    assert purge_res.status_code == 200
    assert "Not a byte left behind" in purge_res.json()["message"]

    # Verify session no longer exists
    get_res = client.get(f"/api/analysis/{session_id}")
    assert get_res.status_code == 404

def test_telemetry_tracking_and_dashboard_stats():
    # 1. Track page view
    track_res = client.post("/api/telemetry/track", json={
        "visitor_id": "vid_test_12345",
        "session_id": "sid_test_12345",
        "event_type": "page_view",
        "path": "/app/upload",
        "device_type": "Desktop",
        "browser": "Chrome",
        "os": "macOS",
        "is_new_session": True
    })
    assert track_res.status_code == 200
    assert track_res.json()["status"] == "ok"

    # 2. Track CSV file upload event
    upload_evt_res = client.post("/api/telemetry/track", json={
        "visitor_id": "vid_test_12345",
        "session_id": "sid_test_12345",
        "event_type": "file_upload",
        "file_name": "quarterly_sales.csv",
        "file_type": "csv",
        "file_size_bytes": 104200,
        "row_count": 520,
        "duration_seconds": 35
    })
    assert upload_evt_res.status_code == 200

    # 3. Track Heartbeat
    hb_res = client.post("/api/telemetry/heartbeat", json={
        "visitor_id": "vid_test_12345",
        "session_id": "sid_test_12345",
        "active_seconds": 25,
        "path": "/app/analysis/123"
    })
    assert hb_res.status_code == 200

    # 4. Fetch Founder Dashboard Stats
    dash_res = client.get("/api/admin/dashboard-stats?days=7")
    assert dash_res.status_code == 200
    data = dash_res.json()
    assert "overview" in data
    assert "file_formats" in data
    assert "daily_trend" in data
    assert "section_time_spent" in data
    assert "recent_activity" in data
    assert data["overview"]["total_visitors"] > 0
    assert data["file_formats"]["csv_count"] >= 1
