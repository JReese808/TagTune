"""
Song library routes.

Manages the authenticated user's personal song library: adding songs,
removing them, listing and searching them, and applying or removing tags.
Songs, artists, and albums exist in shared tables; the user's relationship
to a song is represented by the saved_song join table.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from database import get_db
from auth import get_current_user_id

router = APIRouter(prefix="/songs", tags=["songs"])


class AddSongRequest(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    release_yr: Optional[int] = None


def _row_to_song(row) -> dict:
    """Convert a database row from the song SELECT query into a response dict.

    Column order matches _SONG_SELECT:
      0: id, 1: title, 2: artist name, 3: album name, 4: release_yr, 5: tags array
    """
    return {
        "id": row[0],
        "title": row[1],
        "artist": row[2],
        "album": row[3],
        "release_yr": row[4],
        "tags": row[5] if row[5] else [],
    }


def _row_to_song_detail(song_row, playlist_rows) -> dict:
    base = _row_to_song(song_row)
    base["playlists"] = [{"id": r[0], "name": r[1]} for r in playlist_rows]
    return base


# Base SELECT used by both list_songs and get_song.
# array_agg collects all tags for a song into a single array column so the
# result is one row per song rather than one row per song-tag pair.
_SONG_SELECT = """
    SELECT s.id, s.title, ar.name, al.name, s.release_yr,
           COALESCE(array_agg(tss.tag_name) FILTER (WHERE tss.tag_name IS NOT NULL), ARRAY[]::text[])
    FROM saved_song ss
    JOIN song s ON s.id = ss.song_id
    LEFT JOIN artist ar ON ar.id = s.artist_id
    LEFT JOIN album al ON al.id = s.album_id
    LEFT JOIN tags_saved_song tss
           ON tss.s_user_id = ss.user_id AND tss.s_song_id = ss.song_id
    WHERE ss.user_id = %s
"""


@router.get("")
def list_songs(
    search: Optional[str] = None,
    tags: Optional[str] = None,
    exclude_tags: Optional[str] = None,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """List all songs in the user's library.

    Optional query parameters:
      - search: case-insensitive substring match on title, artist, or album
      - tags: comma-separated list of tag names; returns songs with at least
              one matching tag (OR logic)
      - exclude_tags: comma-separated list of tag names; excludes songs that
                      carry any of these tags
    """
    query = _SONG_SELECT
    params: list = [user_id]

    if search:
        query += " AND (s.title ILIKE %s OR ar.name ILIKE %s OR al.name ILIKE %s)"
        like = f"%{search}%"
        params += [like, like, like]

    if tags:
        tag_list = [t.strip() for t in tags.split(",") if t.strip()]
        # ANY(%s) tests whether tag_name is a member of the provided array.
        query += """
            AND ss.song_id IN (
                SELECT s_song_id FROM tags_saved_song
                WHERE s_user_id = %s AND tag_name = ANY(%s)
            )
        """
        params += [user_id, tag_list]

    if exclude_tags:
        excl_list = [t.strip() for t in exclude_tags.split(",") if t.strip()]
        query += """
            AND ss.song_id NOT IN (
                SELECT s_song_id FROM tags_saved_song
                WHERE s_user_id = %s AND tag_name = ANY(%s)
            )
        """
        params += [user_id, excl_list]

    query += " GROUP BY s.id, ar.name, al.name ORDER BY s.title"

    with db.cursor() as cur:
        cur.execute(query, params)
        return [_row_to_song(r) for r in cur.fetchall()]


@router.get("/browse")
def browse_songs(search: Optional[str] = None, db=Depends(get_db)):
    """Search all songs in the global catalog regardless of user library."""
    query = """
        SELECT s.id, s.title, ar.name, al.name, s.release_yr, ARRAY[]::text[]
        FROM song s
        LEFT JOIN artist ar ON ar.id = s.artist_id
        LEFT JOIN album al ON al.id = s.album_id
    """
    params: list = []
    if search:
        query += " WHERE (s.title ILIKE %s OR ar.name ILIKE %s OR al.name ILIKE %s)"
        like = f"%{search}%"
        params += [like, like, like]
    query += " ORDER BY s.title"
    with db.cursor() as cur:
        cur.execute(query, params)
        return [_row_to_song(r) for r in cur.fetchall()]


@router.get("/{song_id}")
def get_song(song_id: int, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Return a single song from the user's library, including its tags and playlists.

    Returns HTTP 404 if the song is not in the user's library.
    """
    query = _SONG_SELECT + " AND ss.song_id = %s GROUP BY s.id, ar.name, al.name"
    with db.cursor() as cur:
        cur.execute(query, [user_id, song_id])
        row = cur.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Song not found in your library")
        cur.execute(
            """
            SELECT p.id, p.name
            FROM has_song hs
            JOIN playlist p ON p.id = hs.p_id
            WHERE hs.song_id = %s AND p.user_id = %s
            ORDER BY p.name
            """,
            (song_id, user_id),
        )
        playlist_rows = cur.fetchall()
    return _row_to_song_detail(row, playlist_rows)


@router.post("", status_code=status.HTTP_201_CREATED)
def add_song(req: AddSongRequest, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Add a song to the user's library.

    Follows a find-or-create pattern at each level of the hierarchy:
      1. Find or create the artist by name.
      2. Find or create the album by name + artist.
      3. Find or create the song by title + artist + album.
      4. Insert a saved_song record linking the user to the song.

    ON CONFLICT DO NOTHING on the final insert means calling this endpoint
    with an already-saved song is a safe no-op — it returns the existing
    song's ID without error.
    """
    with db.cursor() as cur:
        # Step 1: artist
        cur.execute("SELECT id FROM artist WHERE name = %s", (req.artist,))
        row = cur.fetchone()
        artist_id = row[0] if row else None
        if artist_id is None:
            cur.execute("INSERT INTO artist (name) VALUES (%s) RETURNING id", (req.artist,))
            artist_id = cur.fetchone()[0]

        # Step 2: album (optional — song may not belong to an album)
        album_id = None
        if req.album:
            cur.execute(
                "SELECT id FROM album WHERE name = %s AND artist_id = %s",
                (req.album, artist_id),
            )
            row = cur.fetchone()
            album_id = row[0] if row else None
            if album_id is None:
                cur.execute(
                    "INSERT INTO album (name, artist_id) VALUES (%s, %s) RETURNING id",
                    (req.album, artist_id),
                )
                album_id = cur.fetchone()[0]

        # Step 3: song
        # IS NOT DISTINCT FROM treats NULL = NULL as true, unlike the = operator.
        cur.execute(
            "SELECT id FROM song WHERE title = %s AND artist_id = %s AND album_id IS NOT DISTINCT FROM %s",
            (req.title, artist_id, album_id),
        )
        row = cur.fetchone()
        song_id = row[0] if row else None
        if song_id is None:
            cur.execute(
                "INSERT INTO song (title, artist_id, album_id, release_yr) VALUES (%s, %s, %s, %s) RETURNING id",
                (req.title, artist_id, album_id, req.release_yr),
            )
            song_id = cur.fetchone()[0]

        # Step 4: save to user's library
        cur.execute(
            "INSERT INTO saved_song (user_id, song_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (user_id, song_id),
        )
    db.commit()
    return {"id": song_id}


@router.delete("/{song_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_song(song_id: int, user_id: int = Depends(get_current_user_id), db=Depends(get_db)):
    """Remove a song from the user's library.

    Deletes all tags the user applied to the song first to satisfy the
    foreign key constraint on tags_saved_song before removing the
    saved_song record.
    """
    with db.cursor() as cur:
        cur.execute(
            "DELETE FROM tags_saved_song WHERE s_user_id = %s AND s_song_id = %s",
            (user_id, song_id),
        )
        cur.execute(
            "DELETE FROM saved_song WHERE user_id = %s AND song_id = %s",
            (user_id, song_id),
        )
    db.commit()


@router.post("/{song_id}/tags/{tag_name}", status_code=status.HTTP_201_CREATED)
def tag_song(
    song_id: int,
    tag_name: str,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Apply a tag to a song in the user's library.

    Both the song (in the user's library) and the tag must already exist.
    Applying a tag that is already applied is a safe no-op.
    """
    with db.cursor() as cur:
        cur.execute(
            "SELECT 1 FROM saved_song WHERE user_id = %s AND song_id = %s",
            (user_id, song_id),
        )
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Song not found in your library")
        cur.execute("SELECT 1 FROM tag WHERE name = %s", (tag_name,))
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Tag not found")
        cur.execute(
            "INSERT INTO tags_saved_song (s_user_id, s_song_id, tag_name) VALUES (%s, %s, %s) ON CONFLICT DO NOTHING",
            (user_id, song_id, tag_name),
        )
        cur.execute(
            "INSERT INTO user_saved_tag (user_id, tag_name) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (user_id, tag_name),
        )
    db.commit()
    return {"message": "Tag applied"}


@router.delete("/{song_id}/tags/{tag_name}", status_code=status.HTTP_204_NO_CONTENT)
def untag_song(
    song_id: int,
    tag_name: str,
    user_id: int = Depends(get_current_user_id),
    db=Depends(get_db),
):
    """Remove a tag from a song in the user's library."""
    with db.cursor() as cur:
        cur.execute(
            "DELETE FROM tags_saved_song WHERE s_user_id = %s AND s_song_id = %s AND tag_name = %s",
            (user_id, song_id, tag_name),
        )
    db.commit()
