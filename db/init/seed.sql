-- =====================================================
-- TagTune seed data — 20 popular rock songs
-- Runs automatically after init.sql on first docker-compose up.
-- To re-seed a running database: python db/seed/seed.py
-- To reset completely:  docker-compose down -v && docker-compose up
-- =====================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

BEGIN;

-- USER
-- pgcrypto's bf (Blowfish) format is compatible with Python's bcrypt.checkpw()
INSERT INTO "user" (id, username, pass_hash, created_at)
VALUES (1, 'default', crypt('password', gen_salt('bf', 10)), '2024-01-01')
ON CONFLICT DO NOTHING;

-- ARTISTS
INSERT INTO artist (id, name) VALUES
(1,  'Queen'),
(2,  'Led Zeppelin'),
(3,  'Eagles'),
(4,  'Guns N'' Roses'),
(5,  'Nirvana'),
(6,  'AC/DC'),
(7,  'Metallica'),
(8,  'The Killers'),
(9,  'The White Stripes'),
(10, 'Radiohead'),
(11, 'Red Hot Chili Peppers'),
(12, 'Oasis'),
(13, 'Journey'),
(14, 'Foo Fighters'),
(15, 'Coldplay'),
(16, 'Aerosmith'),
(17, 'Pearl Jam')
ON CONFLICT DO NOTHING;

-- ALBUMS
INSERT INTO album (id, name, artist_id) VALUES
(1,  'A Night at the Opera',               1),
(2,  'Led Zeppelin IV',                    2),
(3,  'Hotel California',                   3),
(4,  'Appetite for Destruction',           4),
(5,  'Nevermind',                          5),
(6,  'Back in Black',                      6),
(7,  'Metallica',                          7),
(8,  'Hot Fuss',                           8),
(9,  'Elephant',                           9),
(10, 'Pablo Honey',                        10),
(11, 'Blood Sugar Magik',              11),
(12, '(What''s the Story) Morning Glory?', 12),
(13, 'Escape',                             13),
(14, 'Use Your Illusion I',                4),
(15, 'There Is Nothing Left to Lose',      14),
(16, 'Parachute',                          15),
(17, 'Toys in the Attic',                  16),
(18, 'Ten',                                17)
ON CONFLICT DO NOTHING;

-- SONGS
INSERT INTO song (id, title, artist_id, album_id, release_yr) VALUES
(1,  'Bohemian Rhapsody',           1,  1,  1975),
(2,  'Stairway to Heaven',          2,  2,  1971),
(3,  'Hotel California',            3,  3,  1977),
(4,  'Sweet Child O'' Mine',        4,  4,  1987),
(5,  'Smells Like Teen Spirit',     5,  5,  1991),
(6,  'Back in Black',               6,  6,  1980),
(7,  'Enter Sandman',               7,  7,  1991),
(8,  'Mr. Brightside',              8,  8,  2003),
(9,  'Seven Nation Army',           9,  9,  2003),
(10, 'Creep',                       10, 10, 1992),
(11, 'Under the Bridge',            11, 11, 1992),
(12, 'Wonderwall',                  12, 12, 1995),
(13, 'Don''t Stop Believin''',      13, 13, 1981),
(14, 'Welcome to the Jungle',       4,  4,  1987),
(15, 'November Rain',               4,  14, 1991),
(16, 'Learn to Fly',                14, 15, 1999),
(17, 'Yellow',                      15, 16, 2000),
(18, 'Walk This Way',               16, 17, 1975),
(19, 'Black',                       17, 18, 1991),
(20, 'Come As You Are',             5,  5,  1991)
ON CONFLICT DO NOTHING;

-- TAGS
INSERT INTO tag (name, category) VALUES
('Rock',         'Genre'),
('Classic Rock', 'Genre'),
('Hard Rock',    'Genre'),
('Alternative',  'Genre'),
('Grunge',       'Genre'),
('Metal',        'Genre'),
('Indie Rock',   'Genre'),
('Pop Rock',     'Genre'),
('Punk',         'Genre'),
('Arena Rock',   'Genre'),
('Epic',         'Mood'),
('Anthemic',     'Mood'),
('Mellow',       'Mood'),
('Upbeat',       'Mood'),
('Dark',         'Mood')
ON CONFLICT DO NOTHING;

-- SAVED SONGS (all 20 songs saved by user id=1)
INSERT INTO saved_song (user_id, song_id) VALUES
(1,1),(1,2),(1,3),(1,4),(1,5),(1,6),(1,7),(1,8),(1,9),(1,10),
(1,11),(1,12),(1,13),(1,14),(1,15),(1,16),(1,17),(1,18),(1,19),(1,20)
ON CONFLICT DO NOTHING;

-- TAGS ON SAVED SONGS
INSERT INTO tags_saved_song (s_user_id, s_song_id, tag_name) VALUES
(1, 1,  'Classic Rock'),
(1, 1,  'Arena Rock'),
(1, 1,  'Epic'),
(1, 2,  'Classic Rock'),
(1, 2,  'Rock'),
(1, 2,  'Epic'),
(1, 3,  'Classic Rock'),
(1, 3,  'Rock'),
(1, 4,  'Hard Rock'),
(1, 4,  'Classic Rock'),
(1, 5,  'Grunge'),
(1, 5,  'Alternative'),
(1, 6,  'Hard Rock'),
(1, 6,  'Classic Rock'),
(1, 7,  'Metal'),
(1, 7,  'Hard Rock'),
(1, 7,  'Dark'),
(1, 8,  'Indie Rock'),
(1, 8,  'Alternative'),
(1, 9,  'Alternative'),
(1, 9,  'Rock'),
(1, 10, 'Alternative'),
(1, 10, 'Rock'),
(1, 10, 'Dark'),
(1, 11, 'Alternative'),
(1, 11, 'Rock'),
(1, 12, 'Indie Rock'),
(1, 12, 'Mellow'),
(1, 13, 'Classic Rock'),
(1, 13, 'Arena Rock'),
(1, 13, 'Anthemic'),
(1, 14, 'Hard Rock'),
(1, 14, 'Classic Rock'),
(1, 15, 'Hard Rock'),
(1, 15, 'Epic'),
(1, 16, 'Alternative'),
(1, 16, 'Rock'),
(1, 17, 'Pop Rock'),
(1, 17, 'Mellow'),
(1, 18, 'Classic Rock'),
(1, 18, 'Rock'),
(1, 19, 'Grunge'),
(1, 19, 'Alternative'),
(1, 20, 'Grunge'),
(1, 20, 'Alternative')
ON CONFLICT DO NOTHING;

-- USER SAVED TAGS
INSERT INTO user_saved_tag (user_id, tag_name) VALUES
(1, 'Rock'),
(1, 'Classic Rock'),
(1, 'Hard Rock'),
(1, 'Alternative'),
(1, 'Grunge'),
(1, 'Metal'),
(1, 'Indie Rock'),
(1, 'Pop Rock'),
(1, 'Arena Rock'),
(1, 'Epic'),
(1, 'Anthemic'),
(1, 'Mellow'),
(1, 'Dark')
ON CONFLICT DO NOTHING;

-- PLAYLISTS
INSERT INTO playlist (id, name, user_id, tag_based) VALUES
(1, 'Classic Rock Anthems', 1, TRUE),
(2, 'Grunge & Alt',         1, TRUE),
(3, 'Metal & Hard Rock',    1, TRUE),
(4, 'Indie & Alt',          1, TRUE),
(5, 'Mellow Rock',          1, TRUE),
(6, 'Rock Essentials',      1, TRUE)
ON CONFLICT DO NOTHING;

-- PLAYLIST FILTER TAGS
INSERT INTO filtered_by (p_id, t_name) VALUES
(1, 'Classic Rock'),
(1, 'Arena Rock'),
(2, 'Grunge'),
(2, 'Alternative'),
(3, 'Metal'),
(3, 'Hard Rock'),
(4, 'Indie Rock'),
(4, 'Alternative'),
(5, 'Mellow'),
(5, 'Pop Rock'),
(6, 'Rock'),
(6, 'Classic Rock'),
(6, 'Alternative')
ON CONFLICT DO NOTHING;

-- PLAYLIST SONGS (songs matching any filter tag — OR logic)
INSERT INTO has_song (p_id, song_id) VALUES
(1,1),(1,2),(1,3),(1,4),(1,6),(1,13),(1,14),(1,18),
(2,5),(2,8),(2,9),(2,10),(2,11),(2,16),(2,19),(2,20),
(3,4),(3,6),(3,7),(3,14),(3,15),
(4,5),(4,8),(4,9),(4,10),(4,11),(4,12),(4,16),(4,19),(4,20),
(5,12),(5,17),
(6,1),(6,2),(6,3),(6,4),(6,5),(6,6),(6,8),(6,9),(6,10),(6,11),
(6,13),(6,14),(6,16),(6,18),(6,19),(6,20)
ON CONFLICT DO NOTHING;

-- RESET SEQUENCES so future auto-inserts don't conflict with seed IDs
SELECT setval(pg_get_serial_sequence('"user"',  'id'), (SELECT MAX(id) FROM "user"));
SELECT setval(pg_get_serial_sequence('artist',  'id'), (SELECT MAX(id) FROM artist));
SELECT setval(pg_get_serial_sequence('album',   'id'), (SELECT MAX(id) FROM album));
SELECT setval(pg_get_serial_sequence('song',    'id'), (SELECT MAX(id) FROM song));
SELECT setval(pg_get_serial_sequence('playlist','id'), (SELECT MAX(id) FROM playlist));

COMMIT;
