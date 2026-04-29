"""
Tag management routes.

Tags are global — any user can create a tag and it is visible to all users.
The song count returned by GET /tags is scoped to the requesting user's
library, not a global count.

Deleting a tag removes it from all users' saved songs and from all
playlist filter criteria before removing the tag record itself, in order
to satisfy foreign key constraints.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from database import get_db
from auth import get_current_user_id

router = APIRouter(prefix="/tags", tags=["tags"])


class CreateTagRequest(BaseModel):
    name: str
    category: Optional[str] = None


@router.get("")
def list_tags(user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """List all tags with their category and the number of the user's songs that carry each tag.

    The LEFT JOIN with the user filter means tags with zero songs for this
    user are still returned (with song_count = 0), not omitted.
    """
    with db.cursor() as cur:
        cur.execute(
            """
            SELECT t.name, t.category,
                   COUNT(tss.s_song_id) AS song_count
            FROM tag t
            LEFT JOIN tags_saved_song tss
                   ON tss.tag_name = t.name AND tss.s_user_id = %s
            GROUP BY t.name, t.category
            ORDER BY t.name
            """,
            (user_id,),
        )
        return [{"name": r[0], "category": r[1], "song_count": r[2]} for r in cur.fetchall()]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_tag(req: CreateTagRequest, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Create a new tag with an optional category grouping.

    Tag names are the primary key in the database and must be unique.
    Returns HTTP 400 if a tag with the same name already exists.
    """
    with db.cursor() as cur:
        cur.execute("SELECT 1 FROM tag WHERE name = %s", (req.name,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Tag already exists")
        cur.execute("INSERT INTO tag (name, category) VALUES (%s, %s)", (req.name, req.category))
    db.commit()
    return {"name": req.name, "category": req.category}


@router.delete("/{tag_name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_name: str, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Delete a tag globally.

    Removes the tag from all users' song associations and from all playlist
    filter records before deleting the tag itself. Order matters — the
    child records must be removed before the parent to satisfy foreign key
    constraints.
    """
    with db.cursor() as cur:
        cur.execute("DELETE FROM tags_saved_song WHERE tag_name = %s", (tag_name,))
        cur.execute("DELETE FROM filtered_by WHERE t_name = %s", (tag_name,))
        cur.execute("DELETE FROM tag WHERE name = %s", (tag_name,))
    db.commit()
