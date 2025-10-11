import os
import json
from datetime import datetime
from uuid import uuid4

BASE_DIR = "community_posts"
os.makedirs(BASE_DIR, exist_ok=True)

def create_post(user_id: str, title: str, content: str, category: str = "general") -> dict:
    post_id = str(uuid4())
    ts = datetime.utcnow().isoformat()
    post = {
        "post_id": post_id,
        "user_id": user_id,
        "title": title,
        "content": content,
        "category": category,
        "timestamp": ts,
        "replies": []
    }
    path = os.path.join(BASE_DIR, f"{post_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(post, f, ensure_ascii=False, indent=2)
    return post

def list_posts() -> list:
    posts = []
    for fn in os.listdir(BASE_DIR):
        if fn.endswith(".json"):
            path = os.path.join(BASE_DIR, fn)
            try:
                with open(path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                posts.append(data)
            except:
                continue
    posts.sort(key=lambda x: x["timestamp"], reverse=True)
    return posts

def get_post(post_id: str) -> dict | None:
    path = os.path.join(BASE_DIR, f"{post_id}.json")
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def add_reply(post_id: str, user_id: str, reply_content: str) -> dict | None:
    post = get_post(post_id)
    if not post:
        return None
    ts = datetime.utcnow().isoformat()
    reply = {"user_id": user_id, "content": reply_content, "timestamp": ts}
    post["replies"].append(reply)
    path = os.path.join(BASE_DIR, f"{post_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(post, f, ensure_ascii=False, indent=2)
    return reply
