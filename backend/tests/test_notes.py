def test_create_note(client):
    customer_response = client.post(
        "/customers",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "company": "ABC Technologies",
            "status": "Lead",
        },
    )

    customer_id = customer_response.json()["id"]

    response = client.post(
        "/notes",
        json={
            "customer_id": customer_id,
            "content": "Customer requested a product demo.",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["customer_id"] == customer_id
    assert data["content"] == (
        "Customer requested a product demo."
    )

def test_get_customer_notes(client):
    customer_response = client.post(
        "/customers",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "company": "ABC Technologies",
            "status": "Lead",
        },
    )

    customer_id = customer_response.json()["id"]

    client.post(
        "/notes",
        json={
            "customer_id": customer_id,
            "content": "First customer note",
        },
    )

    client.post(
        "/notes",
        json={
            "customer_id": customer_id,
            "content": "Second customer note",
        },
    )

    response = client.get(
        f"/notes/{customer_id}"
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["customer_id"] == customer_id