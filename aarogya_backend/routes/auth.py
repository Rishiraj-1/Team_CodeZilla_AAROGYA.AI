from fastapi import APIRouter, Depends, HTTPException
from utils.firebase_auth import get_current_user, get_optional_user
from typing import Optional

router = APIRouter()

@router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """
    Get current authenticated user information
    """
    return {
        "user": current_user,
        "message": "User authenticated successfully"
    }

@router.get("/profile")
async def get_user_profile(current_user: dict = Depends(get_current_user)):
    """
    Get user profile information
    """
    return {
        "uid": current_user["uid"],
        "email": current_user["email"],
        "name": current_user["name"],
        "picture": current_user["picture"],
        "email_verified": current_user["email_verified"]
    }

@router.get("/protected")
async def protected_route(current_user: dict = Depends(get_current_user)):
    """
    Example of a protected route that requires authentication
    """
    return {
        "message": f"Hello {current_user.get('name', 'User')}! This is a protected route.",
        "user_id": current_user["uid"]
    }

@router.get("/public")
async def public_route(current_user: Optional[dict] = Depends(get_optional_user)):
    """
    Example of a public route that can work with or without authentication
    """
    if current_user:
        return {
            "message": f"Hello {current_user.get('name', 'User')}! You are authenticated.",
            "authenticated": True,
            "user_id": current_user["uid"]
        }
    else:
        return {
            "message": "Hello! This is a public route. You are not authenticated.",
            "authenticated": False
        }
