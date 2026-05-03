"""
Playlist routes.

Playlists can be manual (tag_based=False) or tag-based (tag_based=True).
Manual playlists are created with just a name and populated by hand.
Tag-based playlists are generated from include/exclude tag criteria: songs
carrying any include tag are selected, then songs carrying any exclude tag
are removed. The criteria are stored in filtered_by (is_exclude=False for
include, True for exclude). Tag-based song regeneration only runs when the
playlist is saved with tag_based=True.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from database import get_db
from auth import get_current_user_id

router = APIRouter(prefix="/playlists", tags=["playlists"])


class CreatePlaylistRequest(BaseModel):
    name: str
    include_tags: list[str] = []
    exclude_tags: list[str] = []


class UpdatePlaylistRequest(BaseModel):
    add_song_ids: list[int] = []
    remove_song_ids: list[int] = []


class SavePlaylistRequest(BaseModel):
    name: str
    tag_based: bool
    include_tags: list[str] = []
    exclude_tags: list[str] = []
    song_ids: list[int] = []


@router.get("")
def list_playlists(user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """List all of the user's playlists with metadata and include-tag summary."""
    with db.cursor() as cur:
        cur.execute(
            """
            SELECT p.id, p.name, p.tag_based,
                   COALESCE(array_agg(DISTINCT fb.t_name)
                            FILTER (WHERE fb.t_name IS NOT NULL AND fb.is_exclude = FALSE),
                            ARRAY[]::text[]),
                   COUNT(DISTINCT hs.song_id)
            FROM playlist p
            LEFT JOIN filtered_by fb ON fb.p_id = p.id
            LEFT JOIN has_song hs ON hs.p_id = p.id
            WHERE p.user_id = %s
            GROUP BY p.id, p.name, p.tag_based
            ORDER BY p.id DESC
            """,
            (user_id,),
        )
        return [
            {"id": r[0], "name": r[1], "tag_based": r[2], "tags": r[3], "song_count": r[4]}
            for r in cur.fetchall()
        ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_playlist(
    req: CreatePlaylistRequest,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Create a new playlist.

    If include_tags is empty, a manual playlist (tag_based=False) is created
    with no initial songs. If include_tags is provided, a tag-based playlist
    is generated: songs carrying any include tag are selected, then songs
    carrying any exclude tag are removed.
    """
    with db.cursor() as cur:
        if not req.include_tags:
            cur.execute(
                "INSERT INTO playlist (name, user_id, tag_based) VALUES (%s, %s, FALSE) RETURNING id",
                (req.name, user_id),
            )
            playlist_id = cur.fetchone()[0]
            db.commit()
            return {"id": playlist_id, "song_count": 0}

        # Tag-based generation
        cur.execute(
            """
            SELECT DISTINCT s_song_id FROM tags_saved_song
            WHERE s_user_id = %s AND tag_name = ANY(%s)
            """,
            (user_id, req.include_tags),
        )
        included = {r[0] for r in cur.fetchall()}

        if req.exclude_tags and included:
            cur.execute(
                """
                SELECT DISTINCT s_song_id FROM tags_saved_song
                WHERE s_user_id = %s AND tag_name = ANY(%s)
                """,
                (user_id, req.exclude_tags),
            )
            included -= {r[0] for r in cur.fetchall()}

        cur.execute(
            "INSERT INTO playlist (name, user_id, tag_based) VALUES (%s, %s, TRUE) RETURNING id",
            (req.name, user_id),
        )
        playlist_id = cur.fetchone()[0]

        for tag in req.include_tags:
            cur.execute(
                "INSERT INTO filtered_by (p_id, t_name, is_exclude) VALUES (%s, %s, FALSE)",
                (playlist_id, tag),
            )
        for tag in req.exclude_tags:
            cur.execute(
                "INSERT INTO filtered_by (p_id, t_name, is_exclude) VALUES (%s, %s, TRUE)",
                (playlist_id, tag),
            )
        for song_id in included:
            cur.execute(
                "INSERT INTO has_song (p_id, song_id) VALUES (%s, %s)",
                (playlist_id, song_id),
            )

    db.commit()
    return {"id": playlist_id, "song_count": len(included)}


@router.get("/{playlist_id}")
def get_playlist(playlist_id: int, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Return a playlist with include/exclude tags and the full song list."""
    with db.cursor() as cur:
        cur.execute(
            "SELECT id, name, tag_based FROM playlist WHERE id = %s AND user_id = %s",
            (playlist_id, user_id),
        )
        p = cur.fetchone()
        if not p:
            raise HTTPException(status_code=404, detail="Playlist not found")

        cur.execute(
            "SELECT t_name, is_exclude FROM filtered_by WHERE p_id = %s",
            (playlist_id,),
        )
        tag_rows = cur.fetchall()
        include_tags = [r[0] for r in tag_rows if not r[1]]
        exclude_tags = [r[0] for r in tag_rows if r[1]]

        cur.execute(
            """
            SELECT s.id, s.title, ar.name, al.name
            FROM has_song hs
            JOIN song s ON s.id = hs.song_id
            LEFT JOIN artist ar ON ar.id = s.artist_id
            LEFT JOIN album al ON al.id = s.album_id
            WHERE hs.p_id = %s
            ORDER BY s.title
            """,
            (playlist_id,),
        )
        songs = [{"id": r[0], "title": r[1], "artist": r[2], "album": r[3]} for r in cur.fetchall()]

    return {
        "id": p[0],
        "name": p[1],
        "tag_based": p[2],
        "tags": include_tags,
        "include_tags": include_tags,
        "exclude_tags": exclude_tags,
        "songs": songs,
    }


@router.put("/{playlist_id}")
def save_playlist(
    playlist_id: int,
    req: SavePlaylistRequest,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Save all edits to a playlist: name, tag_based flag, filter tags, and songs.

    If tag_based=True and include_tags is non-empty, songs are regenerated
    from the tag criteria (manual song_ids are ignored). Otherwise, the
    playlist songs are replaced with the provided song_ids.
    """
    with db.cursor() as cur:
        cur.execute(
            "SELECT id FROM playlist WHERE id = %s AND user_id = %s",
            (playlist_id, user_id),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Playlist not found")

        cur.execute(
            "UPDATE playlist SET name = %s, tag_based = %s WHERE id = %s",
            (req.name, req.tag_based, playlist_id),
        )

        cur.execute("DELETE FROM filtered_by WHERE p_id = %s", (playlist_id,))
        for tag in req.include_tags:
            cur.execute(
                "INSERT INTO filtered_by (p_id, t_name, is_exclude) VALUES (%s, %s, FALSE) ON CONFLICT DO NOTHING",
                (playlist_id, tag),
            )
        for tag in req.exclude_tags:
            cur.execute(
                "INSERT INTO filtered_by (p_id, t_name, is_exclude) VALUES (%s, %s, TRUE) ON CONFLICT DO NOTHING",
                (playlist_id, tag),
            )

        if req.tag_based and req.include_tags:
            cur.execute(
                """
                SELECT DISTINCT s_song_id FROM tags_saved_song
                WHERE s_user_id = %s AND tag_name = ANY(%s)
                """,
                (user_id, req.include_tags),
            )
            included = {r[0] for r in cur.fetchall()}
            if req.exclude_tags and included:
                cur.execute(
                    """
                    SELECT DISTINCT s_song_id FROM tags_saved_song
                    WHERE s_user_id = %s AND tag_name = ANY(%s)
                    """,
                    (user_id, req.exclude_tags),
                )
                included -= {r[0] for r in cur.fetchall()}
            cur.execute("DELETE FROM has_song WHERE p_id = %s", (playlist_id,))
            for song_id in included:
                cur.execute(
                    "INSERT INTO has_song (p_id, song_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
                    (playlist_id, song_id),
                )
        else:
            cur.execute("DELETE FROM has_song WHERE p_id = %s", (playlist_id,))
            for song_id in req.song_ids:
                cur.execute(
                    "INSERT INTO has_song (p_id, song_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
                    (playlist_id, song_id),
                )

    db.commit()
    return {"message": "Playlist saved"}


@router.patch("/{playlist_id}")
def update_playlist(
    playlist_id: int,
    req: UpdatePlaylistRequest,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Incrementally add or remove individual songs from a playlist."""
    with db.cursor() as cur:
        cur.execute(
            "SELECT id FROM playlist WHERE id = %s AND user_id = %s",
            (playlist_id, user_id),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Playlist not found")

        for song_id in req.remove_song_ids:
            cur.execute(
                "DELETE FROM has_song WHERE p_id = %s AND song_id = %s",
                (playlist_id, song_id),
            )
        for song_id in req.add_song_ids:
            cur.execute(
                "INSERT INTO has_song (p_id, song_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
                (playlist_id, song_id),
            )

    db.commit()
    return {"message": "Playlist updated"}


@router.delete("/{playlist_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_playlist(playlist_id: int, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Delete a playlist and all its associated records."""
    with db.cursor() as cur:
        cur.execute(
            "SELECT id FROM playlist WHERE id = %s AND user_id = %s",
            (playlist_id, user_id),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Playlist not found")

        cur.execute("DELETE FROM has_song WHERE p_id = %s", (playlist_id,))
        cur.execute("DELETE FROM filtered_by WHERE p_id = %s", (playlist_id,))
        cur.execute("DELETE FROM playlist WHERE id = %s", (playlist_id,))

    db.commit()
