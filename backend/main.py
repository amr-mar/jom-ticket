from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ticket_api.config import settings
from ticket_api.routers import health, tickets


app = FastAPI(
    title="Ticket Desk API",
    description="Authenticated CRUD API for the shared Ticket Desk board.",
    version="1.0.0",
)
local_frontend_origins = ["http://localhost:6200", "http://127.0.0.1:6200"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(settings.cors_origins + local_frontend_origins)),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health.router)
app.include_router(tickets.router)
