"""API v1 router aggregating all module routers and health check."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1 import admin, analyzer, auth, emergency, learning, quiz, rewards, simulation, user
from app.core.dependencies import get_db

api_router = APIRouter(prefix="/api/v1")


@api_router.get("/health", tags=["Health"])
async def health_check(db: AsyncSession = Depends(get_db)) -> dict:
    """Verify API availability and database connectivity."""
    await db.execute(text("SELECT 1"))
    return {"status": "healthy", "service": "digikavach-api", "version": "1.0.0"}


api_router.include_router(auth.router)
api_router.include_router(learning.router)
api_router.include_router(simulation.router)
api_router.include_router(quiz.router)
api_router.include_router(analyzer.router)
api_router.include_router(user.router)
api_router.include_router(emergency.router)
api_router.include_router(rewards.router)
api_router.include_router(admin.router)
