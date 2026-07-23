from unittest.mock import patch


@patch("app.routers.ai.summarize_customer_notes")
def test_summarize_customer_notes(
    mock_summarize,
    client,
):
    customer_response = client.post(
        "/customers",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "company": "DriveX",
            "status": "lead",
        },
    )

    assert customer_response.status_code == 201

    customer_id = customer_response.json()["id"]

    note_response = client.post(
        "/notes",
        json={
            "customer_id": customer_id,
            "content": "Interested in the premium plan. Follow up on Monday.",
        },
    )

    assert note_response.status_code in (200, 201)

    mock_summarize.return_value = (
        "The customer is interested in the premium plan. "
        "Recommended action: follow up on Monday."
    )

    response = client.post(
        "/ai/summarize-notes",
        json={
            "customer_id": customer_id,
        },
    )

    assert response.status_code == 200

    response_data = response.json()

    assert response_data["customer_id"] == customer_id
    assert "premium plan" in response_data["summary"]
    assert mock_summarize.called


def test_summarize_customer_without_notes(client):
    customer_response = client.post(
        "/customers",
        json={
            "name": "Anita Rao",
            "email": "anita@example.com",
            "phone": "9988776655",
            "company": "Example Ltd",
            "status": "lead",
        },
    )

    customer_id = customer_response.json()["id"]

    response = client.post(
        "/ai/summarize-notes",
        json={
            "customer_id": customer_id,
        },
    )

    assert response.status_code == 400
    assert "note" in response.json()["detail"].lower()