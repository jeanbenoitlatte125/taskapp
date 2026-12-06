import os

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from google import genai

from database import SessionLocal, engine, Base
from models import TaskDB

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class TaskCreate(BaseModel):
    title: str
    done: bool = False


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/tasks")
def list_tasks(db: Session = Depends(get_db)):
    return db.query(TaskDB).all()


@app.post("/tasks", status_code=201)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    new_task = TaskDB(title=task.title, done=task.done)
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task


@app.get("/tasks/{task_id}")
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if task is None:
        raise HTTPException(status_code=404, detail="Tâche introuvable")
    return task


@app.put("/tasks/{task_id}")
def update_task(task_id: int, data: TaskCreate, db: Session = Depends(get_db)):
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if task is None:
        raise HTTPException(status_code=404, detail="Tâche introuvable")
    task.title = data.title
    task.done = data.done
    db.commit()
    db.refresh(task)
    return task


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if task is None:
        raise HTTPException(status_code=404, detail="Tâche introuvable")
    db.delete(task)
    db.commit()
    return {"message": "Tâche supprimée"}


@app.get("/summarize")
def summarize_tasks(db: Session = Depends(get_db)):
    tasks = db.query(TaskDB).all()
    if not tasks:
        return {"summary": "Aucune tâche à résumer."}

    liste = "\n".join(
        f"- {t.title} ({'terminée' if t.done else 'à faire'})" for t in tasks
    )

    try:
        client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        reponse = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=f"Résume cette liste de tâches en 2 phrases et dis par quoi commencer :\n{liste}",
        )
        return {"summary": reponse.text}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erreur du service IA : {e}")