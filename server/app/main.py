from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import *
from app.database import Base, engine
from app.routes import users, auth, questions, quizzes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Questorage API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(auth.router)
app.include_router(questions.router)
app.include_router(quizzes.router)

@app.get("/")
def health_check():
    return {"message": "Questorage API working!"}