from dotenv import load_dotenv
from fastapi import FastAPI

load_dotenv()
app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import customers, notes
from app.routers import ai
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Powered Mini CRM API",
    version="1.0.0",
)

app.include_router(customers.router)
app.include_router(notes.router)
app.include_router(ai.router)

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

@app.get("/")
def root():
    return {
        "message": "AI-Powered Mini CRM API is running"
    }