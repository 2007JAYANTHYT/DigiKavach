"""Simulation (Scam Lab) API routes."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.simulation import SimulationAttemptRequest, SimulationAttemptResponse, SimulationResponse
from app.services import simulation_service

router = APIRouter(prefix="/simulations", tags=["Scam Lab"])


@router.get("", response_model=List[SimulationResponse])
async def list_simulations(
    category_id: Optional[str] = Query(default=None),
    difficulty: Optional[str] = Query(default=None),
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> List[SimulationResponse]:
    from app.database.simulation_i18n import localize_simulation

    scenarios = await simulation_service.get_scenarios(db, category_id=category_id, difficulty=difficulty)
    if lang == "en":
        return [SimulationResponse.model_validate(s) for s in scenarios]
    out: list[SimulationResponse] = []
    for s in scenarios:
        title, desc, data = localize_simulation(s.title, s.description, s.scenario_data, lang)
        out.append(
            SimulationResponse(
                id=s.id,
                category_id=s.category_id,
                title=title,
                description=desc,
                scenario_data=data,
                difficulty=s.difficulty,
                points=s.points,
            )
        )
    return out


@router.get("/history", response_model=List[SimulationAttemptResponse])
async def get_simulation_history(
    limit: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[SimulationAttemptResponse]:
    attempts = await simulation_service.get_user_attempts(db, current_user.id, limit=limit)
    return [SimulationAttemptResponse.model_validate(a) for a in attempts]


@router.get("/{scenario_id}", response_model=SimulationResponse)
async def get_simulation_detail(
    scenario_id: str,
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> SimulationResponse:
    from app.database.simulation_i18n import localize_simulation

    scenario = await simulation_service.get_scenario(db, scenario_id)
    if not scenario:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Simulation scenario not found")
    if lang == "en":
        return SimulationResponse.model_validate(scenario)
    title, desc, data = localize_simulation(scenario.title, scenario.description, scenario.scenario_data, lang)
    return SimulationResponse(
        id=scenario.id,
        category_id=scenario.category_id,
        title=title,
        description=desc,
        scenario_data=data,
        difficulty=scenario.difficulty,
        points=scenario.points,
    )


@router.post("/attempts", response_model=SimulationAttemptResponse, status_code=status.HTTP_201_CREATED)
async def submit_simulation_attempt(
    req: SimulationAttemptRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SimulationAttemptResponse:
    try:
        attempt = await simulation_service.submit_attempt(db, current_user.id, req)
        return SimulationAttemptResponse.model_validate(attempt)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
