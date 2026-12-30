from uuid import UUID

from fastapi.testclient import TestClient

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_session


def create_wedding(client: TestClient, name: str = "Maya & Jordan") -> dict[str, object]:
    response = client.post("/api/v1/weddings", json={"name": name})
    assert response.status_code == 201
    return response.json()


def test_health_checks_database(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert response.headers["x-request-id"]


def test_protected_routes_require_a_bearer_token(client: TestClient) -> None:
    client.app.dependency_overrides.pop(get_current_user)

    response = client.get("/api/v1/weddings")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "unauthorized"
    assert response.headers["www-authenticate"] == "Bearer"


def test_wedding_membership_scopes_tasks_guests_and_budget(client: TestClient) -> None:
    wedding = create_wedding(client)
    wedding_id = wedding["id"]
    assert isinstance(wedding_id, str)
    UUID(wedding_id)

    task_response = client.post(
        f"/api/v1/weddings/{wedding_id}/tasks",
        json={"title": "Book the venue", "category": "Venue"},
    )
    guest_response = client.post(
        f"/api/v1/weddings/{wedding_id}/guests",
        json={"full_name": "Avery Guest", "rsvp_status": "pending"},
    )
    budget_response = client.post(
        f"/api/v1/weddings/{wedding_id}/budget-items",
        json={
            "category": "Venue",
            "planned_amount": 1250000,
            "spent_amount": 250000,
            "currency": "USD",
        },
    )

    assert task_response.status_code == 201
    assert task_response.json()["title"] == "Book the venue"
    assert guest_response.status_code == 201
    assert guest_response.json()["full_name"] == "Avery Guest"
    assert budget_response.status_code == 201
    assert budget_response.json()["planned_amount"] == 1250000

    client.app.dependency_overrides[get_current_user] = lambda: AuthenticatedUser(
        id="different-user"
    )
    assert client.get("/api/v1/weddings").json() == []
    assert client.get(f"/api/v1/weddings/{wedding_id}/tasks").status_code == 404
    assert client.get(f"/api/v1/weddings/{wedding_id}/guests").status_code == 404
    assert client.get(f"/api/v1/weddings/{wedding_id}/budget-items").status_code == 404


def test_task_can_be_updated_filtered_and_deleted(client: TestClient) -> None:
    wedding = create_wedding(client)
    wedding_id = wedding["id"]
    created = client.post(
        f"/api/v1/weddings/{wedding_id}/tasks",
        json={"title": "Confirm the venue"},
    ).json()
    task_url = f"/api/v1/weddings/{wedding_id}/tasks/{created['id']}"

    updated = client.patch(task_url, json={"is_completed": True})

    assert updated.status_code == 200
    assert updated.json()["is_completed"] is True
    assert len(client.get(f"/api/v1/weddings/{wedding_id}/tasks?status=completed").json()) == 1
    assert client.delete(task_url).status_code == 204
    assert client.get(task_url).status_code == 404


def test_validation_errors_do_not_echo_request_values(client: TestClient) -> None:
    secret_like_value = "do-not-echo-this-value"
    response = client.post(
        "/api/v1/weddings",
        json={"name": "", "location": secret_like_value},
    )
    body = response.json()

    assert response.status_code == 422
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["request_id"] == response.headers["x-request-id"]
    assert secret_like_value not in response.text


def test_unhandled_errors_return_safe_request_correlated_response(client: TestClient) -> None:
    internal_detail = "private-database-detail"

    def broken_database():
        raise RuntimeError(internal_detail)

    client.app.dependency_overrides[get_session] = broken_database
    response = client.get("/api/v1/health")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"
    assert response.json()["error"]["request_id"] == response.headers["x-request-id"]
    assert internal_detail not in response.text


def test_negative_budget_values_are_rejected(client: TestClient) -> None:
    wedding = create_wedding(client)
    response = client.post(
        f"/api/v1/weddings/{wedding['id']}/budget-items",
        json={"category": "Venue", "planned_amount": -1},
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"
