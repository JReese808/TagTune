"""
Playlist routes.

Playlists are generated from tag criteria: a set of include tags and an
optional set of exclude tags. The generation algorithm selects songs from
the user's library that carry at least one include tag, then removes any
songs that carry an exclude tag. The resulting song IDs are stored in the
has_song table and the filter criteria are recorded in filtered_by for
display purposes.

After generation a playlist can be manually edited by adding or removing
individual songs via PATCH /playlists/{id}.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from database import get_db
from auth import get_current_user_id

router = APIRouter(prefix="/playlists", tags=["playlists"])


class GeneratePlaylistRequest(BaseModel):
    name: str
    include_tags: list[str]
    exclude_tags: list[str] = []


class UpdatePlaylistRequest(BaseModel):
    add_song_ids: list[int] = []
    remove_song_ids: list[int] = []


@router.get("")
def list_playlists(user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """List all of the user's playlists.

    Returns each playlist's metadata, the tags it was generated from, and
    the total number of songs it contains. Songs themselves are not returned
    here — use GET /playlists/{id} for the full song list.
    """
    with db.cursor() as cur:
        cur.execute(
            """
            SELECT p.id, p.name, p.tag_based,
                   COALESCE(array_agg(DISTINCT fb.t_name) FILTER (WHERE fb.t_name IS NOT NULL), ARRAY[]::text[]),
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
def generate_playlist(
    req: GeneratePlaylistRequest,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Generate a new playlist from tag inclusion and exclusion criteria.

    Algorithm:
      1. Select all song IDs from the user's library that carry at least one
         tag from include_tags (OR logic — any match qualifies).
      2. Remove any song IDs that carry at least one tag from exclude_tags.
      3. Insert the playlist record, the filter criteria, and the song list.

    The set arithmetic (steps 1-2) is performed in Python after two small
    DB queries rather than in a single complex SQL statement for clarity.

    Returns HTTP 400 if include_tags is empty, as that would match every
    song in the library.
    """
    if not req.include_tags:
        raise HTTPException(status_code=400, detail="At least one include tag is required")

    with db.cursor() as cur:
        # Step 1: songs with ANY include tag
        cur.execute(
            """
            SELECT DISTINCT s_song_id FROM tags_saved_song
            WHERE s_user_id = %s AND tag_name = ANY(%s)
            """,
            (user_id, req.include_tags),
        )
        included = {r[0] for r in cur.fetchall()}

        # Step 2: remove songs with ANY exclude tag
        if req.exclude_tags and included:
            cur.execute(
                """
                SELECT DISTINCT s_song_id FROM tags_saved_song
                WHERE s_user_id = %s AND tag_name = ANY(%s)
                """,
                (user_id, req.exclude_tags),
            )
            included -= {r[0] for r in cur.fetchall()}

        # Step 3: persist the playlist, its filter criteria, and its songs
        cur.execute(
            "INSERT INTO playlist (name, user_id, tag_based) VALUES (%s, %s, TRUE) RETURNING id",
            (req.name, user_id),
        )
        playlist_id = cur.fetchone()[0]

        for tag in req.include_tags:
            cur.execute(
                "INSERT INTO filtered_by (p_id, t_name) VALUES (%s, %s)",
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
    """Return a playlist with its filter tags and the full ordered song list.

    Issues three separate queries:
      1. Playlist metadata (name, tag_based flag).
      2. The tags used to generate the playlist (from filtered_by).
      3. The songs in the playlist with artist and album names (from has_song).

    Returns HTTP 404 if the playlist does not exist or belongs to another user.
    """
    with db.cursor() as cur:
        cur.execute(
            "SELECT id, name, tag_based FROM playlist WHERE id = %s AND user_id = %s",
            (playlist_id, user_id),
        )
        p = cur.fetchone()
        if not p:
            raise HTTPException(status_code=404, detail="Playlist not found")

        cur.execute("SELECT t_name FROM filtered_by WHERE p_id = %s", (playlist_id,))
        tags = [r[0] for r in cur.fetchall()]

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

    return {"id": p[0], "name": p[1], "tag_based": p[2], "tags": tags, "songs": songs}


@router.patch("/{playlist_id}")
def update_playlist(
    playlist_id: int,
    req: UpdatePlaylistRequest,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Manually add or remove songs from an existing playlist.

    Processes remove_song_ids first, then add_song_ids. Adding a song that
    is already in the playlist is a safe no-op (ON CONFLICT DO NOTHING).
    """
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
    """Delete a playlist and all associated records.

    Removes has_song and filtered_by records before the playlist itself to
    satisfy foreign key constraints.
    """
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
