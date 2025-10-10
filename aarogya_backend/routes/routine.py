from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def routine_summary():
    return {"routine": "Routine planner active"}
