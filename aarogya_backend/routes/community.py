from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from utils.community_storage import create_post, list_posts, get_post, add_reply

router = APIRouter()

class PostRequest(BaseModel):
    user_id: str
    title: str
    content: str

class ReplyRequest(BaseModel):
    user_id: str
    content: str

@router.post("/create")
async def create_post_endpoint(payload: PostRequest):
    post = create_post(payload.user_id, payload.title, payload.content)
    return {"status": "success", "post": post}

@router.get("/list")
async def list_posts_endpoint():
    posts = list_posts()
    return {"posts": posts}

@router.get("/{post_id}")
async def get_post_endpoint(post_id: str):
    post = get_post(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@router.post("/{post_id}/reply")
async def reply_post_endpoint(post_id: str, payload: ReplyRequest):
    reply = add_reply(post_id, payload.user_id, payload.content)
    if not reply:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"status": "success", "reply": reply}
