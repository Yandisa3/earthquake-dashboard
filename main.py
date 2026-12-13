import os
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from apscheduler.schedulers.asyncio import AsyncIOScheduler

from database import Base, engine, SessionLocal
from models import Earthquake
from services import fetch_and_save, earthquake_to_dict
from websocket_manager import ConnectionManager

Base.metadata.create_all(bind=engine)

manager = ConnectionManager()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def scheduled_refresh():
    db = SessionLocal()
    try:
        new_quakes = await fetch_and_save(db)
        print(f"[scheduler] added {len(new_quakes)} new earthquakes")
        if new_quakes:
            await manager.broadcast({"type": "new_earthquakes", "data": new_quakes})
    except Exception as error:
        print(f"[scheduler] refresh failed: {error}")
    finally:
        db.close()


scheduler = AsyncIOScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await scheduled_refresh()
    scheduler.add_job(scheduled_refresh, "interval", seconds=60)
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(lifespan=lifespan)
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def home():
    return {"message": "Earthquake API is running"}


@app.post("/earthquakes/refresh")
async def refresh_earthquakes(db: Session = Depends(get_db)):
    new_quakes = await fetch_and_save(db)
    if new_quakes:
        await manager.broadcast({"type": "new_earthquakes", "data": new_quakes})
    return {"added": len(new_quakes)}


@app.get("/earthquakes")
def list_earthquakes(db: Session = Depends(get_db)):
    rows = db.query(Earthquake).order_by(Earthquake.time.desc()).all()
    return [earthquake_to_dict(row) for row in rows]


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
