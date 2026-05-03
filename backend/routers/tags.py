"""
Tag management routes.

Tags are stored globally in the `tag` table but each user has their own
saved set tracked in `user_saved_tag`. GET /tags returns only the current
user's saved tags. Creating a tag auto-saves it for the creator. Deleting
a tag removes it from the current user's set only — the global tag record
and other users' data are unaffected. When deleting, filtered_by entries
are only removed for tag_based playlists.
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
    """List tags saved by the current user, with a count of their songs carrying each tag."""
    with db.cursor() as cur:
        cur.execute(
            """
            SELECT t.name, t.category,
                   COUNT(tss.s_song_id) AS song_count
            FROM tag t
            INNER JOIN user_saved_tag ust
                   ON ust.tag_name = t.name AND ust.user_id = %s
            LEFT JOIN tags_saved_song tss
                   ON tss.tag_name = t.name AND tss.s_user_id = %s
            GROUP BY t.name, t.category
            ORDER BY t.name
            """,
            (user_id, user_id),
        )
        return [{"name": r[0], "category": r[1], "song_count": r[2]} for r in cur.fetchall()]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_tag(req: CreateTagRequest, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Create a new global tag and save it for the creating user.

    Tag names are the primary key and must be unique.
    Returns HTTP 400 if a tag with the same name already exists.
    """
    with db.cursor() as cur:
        cur.execute("SELECT 1 FROM tag WHERE name = %s", (req.name,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Tag already exists")
        cur.execute("INSERT INTO tag (name, category) VALUES (%s, %s)", (req.name, req.category))
        cur.execute(
            "INSERT INTO user_saved_tag (user_id, tag_name) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (user_id, req.name),
        )
    db.commit()
    return {"name": req.name, "category": req.category}


@router.delete("/{tag_name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_name: str, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Remove a tag from the current user's saved set.

    Cleans up the user's song associations and tag_based playlist filter
    records for this tag, then removes the user_saved_tag row. The global
    tag record is left intact so other users are unaffected. Non-tag-based
    playlist filter entries are preserved.
    """
    with db.cursor() as cur:
        cur.execute(
            "SELECT 1 FROM user_saved_tag WHERE user_id = %s AND tag_name = %s",
            (user_id, tag_name),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Tag not found in your saved tags")
        cur.execute(
            "DELETE FROM tags_saved_song WHERE s_user_id = %s AND tag_name = %s",
            (user_id, tag_name),
        )
        cur.execute(
            """
            DELETE FROM filtered_by
            WHERE t_name = %s
              AND p_id IN (SELECT id FROM playlist WHERE user_id = %s AND tag_based = true)
            """,
            (tag_name, user_id),
        )
        cur.execute(
            "DELETE FROM user_saved_tag WHERE user_id = %s AND tag_name = %s",
            (user_id, tag_name),
        )
    db.commit()


@router.get("/{tag_name}/songs")
def list_songs_for_tag(tag_name: str, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Return all songs in the current user's library that carry the given tag."""
    with db.cursor() as cur:
        cur.execute(
            "SELECT 1 FROM user_saved_tag WHERE user_id = %s AND tag_name = %s",
            (user_id, tag_name),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Tag not found in your saved tags")
        cur.execute(
            """
            SELECT s.id, s.title, ar.name, al.name, s.release_yr,
                   COALESCE(array_agg(tss2.tag_name) FILTER (WHERE tss2.tag_name IS NOT NULL), ARRAY[]::text[])
            FROM tags_saved_song tss
            JOIN saved_song ss ON ss.user_id = tss.s_user_id AND ss.song_id = tss.s_song_id
            JOIN song s ON s.id = tss.s_song_id
            LEFT JOIN artist ar ON ar.id = s.artist_id
            LEFT JOIN album al ON al.id = s.album_id
            LEFT JOIN tags_saved_song tss2
                   ON tss2.s_user_id = tss.s_user_id AND tss2.s_song_id = tss.s_song_id
            WHERE tss.s_user_id = %s AND tss.tag_name = %s
            GROUP BY s.id, ar.name, al.name, s.release_yr
            ORDER BY s.title
            """,
            (user_id, tag_name),
        )
        return [
            {"id": r[0], "title": r[1], "artist": r[2], "album": r[3], "release_yr": r[4], "tags": r[5]}
            for r in cur.fetchall()
        ]
