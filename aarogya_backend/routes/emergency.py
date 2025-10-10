from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def emergency_status():
    return {"status": "Emergency system active"}
