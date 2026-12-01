from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_creer_et_lire_une_tache():
    reponse = client.post("/tasks", json={"title": "Tache de test", "done": False})
    assert reponse.status_code == 201
    assert reponse.json()["title"] == "Tache de test"

    task_id = reponse.json()["id"]
    lecture = client.get(f"/tasks/{task_id}")
    assert lecture.status_code == 200

    client.delete(f"/tasks/{task_id}")


def test_tache_introuvable():
    reponse = client.get("/tasks/999999")
    assert reponse.status_code == 404