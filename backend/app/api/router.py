from fastapi import APIRouter

from app.api.routes import budget, guests, health, tasks, weddings

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(weddings.router, prefix="/weddings", tags=["weddings"])
api_router.include_router(tasks.router, prefix="/weddings/{wedding_id}/tasks", tags=["tasks"])
api_router.include_router(guests.router, prefix="/weddings/{wedding_id}/guests", tags=["guests"])
api_router.include_router(
    budget.router,
    prefix="/weddings/{wedding_id}/budget-items",
    tags=["budget"],
)
