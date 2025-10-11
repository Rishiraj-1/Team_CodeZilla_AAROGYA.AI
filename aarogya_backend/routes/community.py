from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from utils.community_storage import create_post, list_posts, get_post, add_reply

router = APIRouter()

class PostRequest(BaseModel):
    user_id: str
    title: str
    content: str
    category: str = "general"

class ReplyRequest(BaseModel):
    user_id: str
    content: str

@router.options("/create")
async def create_post_options():
    return JSONResponse(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
        }
    )

@router.post("/create")
async def create_post_endpoint(payload: PostRequest):
    post = create_post(payload.user_id, payload.title, payload.content, payload.category)
    return {"status": "success", "post": post}

@router.options("/list")
async def list_posts_options():
    return JSONResponse(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
        }
    )

@router.get("/list")
async def list_posts_endpoint():
    posts = list_posts()
    return {"posts": posts}

@router.options("/{post_id}")
async def get_post_options(post_id: str):
    return JSONResponse(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
        }
    )

@router.get("/{post_id}")
async def get_post_endpoint(post_id: str):
    post = get_post(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@router.options("/{post_id}/reply")
async def reply_post_options(post_id: str):
    return JSONResponse(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
        }
    )

@router.post("/{post_id}/reply")
async def reply_post_endpoint(post_id: str, payload: ReplyRequest):
    reply = add_reply(post_id, payload.user_id, payload.content)
    if not reply:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"status": "success", "reply": reply}
