-- =====================================================
-- SONGS SECTION
-- =====================================================

CREATE TABLE IF NOT EXISTS artist (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS album (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  artist_id INTEGER NOT NULL,
  FOREIGN KEY (artist_id) REFERENCES artist(id)
);

CREATE TABLE IF NOT EXISTS song (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  artist_id INTEGER,
  album_id INTEGER,
  release_yr INTEGER,
  FOREIGN KEY (artist_id) REFERENCES artist(id),
  FOREIGN KEY (album_id) REFERENCES album(id),
  CHECK (release_yr >= 1000 AND release_yr <= EXTRACT(YEAR FROM NOW())::INTEGER)
);

-- =====================================================
-- USERS SECTION
-- =====================================================

CREATE TABLE IF NOT EXISTS "user" (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  pass_hash VARCHAR(255) NOT NULL,
  created_at DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_song (
  user_id INTEGER NOT NULL,
  song_id INTEGER NOT NULL,
  PRIMARY KEY (user_id, song_id),
  FOREIGN KEY (user_id) REFERENCES "user"(id),
  FOREIGN KEY (song_id) REFERENCES song(id)
);

-- =====================================================
-- TAGS SECTION
-- =====================================================

CREATE TABLE IF NOT EXISTS tag (
  name VARCHAR(255) PRIMARY KEY,
  category VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS tags_saved_song (
  s_user_id INTEGER NOT NULL,
  s_song_id INTEGER NOT NULL,
  tag_name VARCHAR(255) NOT NULL,
  PRIMARY KEY (s_user_id, s_song_id, tag_name),
  FOREIGN KEY (s_user_id, s_song_id) REFERENCES saved_song(user_id, song_id),
  FOREIGN KEY (tag_name) REFERENCES tag(name)
);

CREATE TABLE IF NOT EXISTS user_saved_tag (
  user_id  INTEGER      NOT NULL,
  tag_name VARCHAR(255) NOT NULL,
  PRIMARY KEY (user_id, tag_name),
  FOREIGN KEY (user_id)  REFERENCES "user"(id)  ON DELETE CASCADE,
  FOREIGN KEY (tag_name) REFERENCES tag(name)   ON DELETE CASCADE
);

-- =====================================================
-- PLAYLISTS SECTION
-- =====================================================

CREATE TABLE IF NOT EXISTS playlist (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  user_id INTEGER NOT NULL,
  tag_based BOOLEAN NOT NULL,
  FOREIGN KEY (user_id) REFERENCES "user"(id)
);

CREATE TABLE IF NOT EXISTS filtered_by (
  p_id INTEGER NOT NULL,
  t_name VARCHAR(255) NOT NULL,
  is_exclude BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (p_id, t_name),
  FOREIGN KEY (p_id) REFERENCES playlist(id),
  FOREIGN KEY (t_name) REFERENCES tag(name)
);

CREATE TABLE IF NOT EXISTS has_song (
  p_id INTEGER NOT NULL,
  song_id INTEGER NOT NULL,
  PRIMARY KEY (p_id, song_id),
  FOREIGN KEY (p_id) REFERENCES playlist(id),
  FOREIGN KEY (song_id) REFERENCES song(id)
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Song lookups
CREATE INDEX idx_song_artist ON song(artist_id);
CREATE INDEX idx_song_album ON song(album_id);

-- Playlist queries
CREATE INDEX idx_playlist_user ON playlist(user_id);

-- Saved songs lookups
CREATE INDEX idx_saved_song_user ON saved_song(user_id);
CREATE INDEX idx_saved_song_song ON saved_song(song_id);

-- Tag-based queries
CREATE INDEX idx_tags_saved_song_user_song ON tags_saved_song(s_user_id, s_song_id);
CREATE INDEX idx_tags_saved_song_tag ON tags_saved_song(tag_name);

-- User saved tag lookups
CREATE INDEX idx_user_saved_tag_user ON user_saved_tag(user_id);

-- Playlist filtering
CREATE INDEX idx_filtered_by_playlist ON filtered_by(p_id);
CREATE INDEX idx_filtered_by_tag ON filtered_by(t_name);

-- Playlist songs
CREATE INDEX idx_has_song_playlist ON has_song(p_id);
CREATE INDEX idx_has_song_song ON has_song(song_id);