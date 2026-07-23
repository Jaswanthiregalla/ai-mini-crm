def create_sample_customer(client):
    response = client.post(
        "/customers",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "company": "ABC Technologies",
            "status": "Lead",
        },
    )

    return response.json()


def test_create_customer(client):
    response = client.post(
        "/customers",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "phone": "9876543210",
            "company": "ABC Technologies",
            "status": "Lead",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Rahul Sharma"
    assert data["email"] == "rahul@example.com"
    assert data["status"] == "Lead"
    assert "id" in data


def test_create_customer_with_duplicate_email(client):
    customer = {
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "phone": "9876543210",
        "company": "ABC Technologies",
        "status": "Lead",
    }

    client.post("/customers", json=customer)

    response = client.post(
        "/customers",
        json=customer,
    )

    assert response.status_code == 409
    assert response.json()["detail"] == (
        "Customer with this email already exists"
    )


def test_get_customers(client):
    create_sample_customer(client)

    response = client.get("/customers")

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["name"] == "Rahul Sharma"


def test_get_customer_by_id(client):
    customer = create_sample_customer(client)

    response = client.get(
        f"/customers/{customer['id']}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == customer["id"]


def test_get_missing_customer(client):
    response = client.get("/customers/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Customer not found"


def test_update_customer(client):
    customer = create_sample_customer(client)

    response = client.put(
        f"/customers/{customer['id']}",
        json={
            "company": "DriveX Technologies",
            "status": "Qualified",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["company"] == "DriveX Technologies"
    assert data["status"] == "Qualified"
    assert data["name"] == "Rahul Sharma"


def test_delete_customer(client):
    customer = create_sample_customer(client)

    response = client.delete(
        f"/customers/{customer['id']}"
    )

    assert response.status_code == 204

    response = client.get(
        f"/customers/{customer['id']}"
    )

    assert response.status_code == 404