# TagTune #
---
## Setting Up ##

### Prerequisites ###
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Steps ###

1. **Clone the repository**
   ```
   git clone <repo-url>
   cd TagTune
   ```

2. **Start all services**
   ```
   docker-compose up --build
   ```
   First run downloads images and installs dependencies — takes 2–3 minutes.
   Subsequent runs start in seconds.

   > **Seed data is loaded automatically on first start.** The database is pre-populated with 20 rock songs, 15 tags, and 6 playlists owned by a default account:
   > - Username: `default`
   > - Password: `password`

3. **Open in browser**

   | Service | URL | Notes |
   |---|---|---|
   | Frontend | http://localhost:5173 | Main app UI |
   | pgAdmin | http://localhost:8080 | DB admin |
   | Backend API | http://localhost:8000/docs | FastAPI Swagger UI |

4. **Connect pgAdmin to the database**

   1. Open [http://localhost:8080](http://localhost:8080) and log in:
      - Email: `admin@local.com`
      - Password: `admin`
   2. Right-click **Servers → Register → Server…**
   3. On the **General** tab, set Name to anything (e.g. `TagTune`)
   4. On the **Connection** tab, enter:

      | Field | Value |
      |---|---|
      | Host | `db` |
      | Port | `5432` |
      | Database | `tagtune_db` |
      | Username | `tagtune_user` |
      | Password | `tagtune_pass` |

   5. Click **Save** — the `tagtune_db` database will appear in the tree.

5. **Stop**
   ```
   docker-compose down
   ```

### Re-seeding / Resetting ###

The init scripts in `db/init/` only run once (on a fresh volume). To wipe and re-seed from scratch:
```
docker-compose down -v
docker-compose up
```

To re-seed a running database without wiping it (adds data if missing, skips existing rows):
```
# Create a virtual environment the first time
python -m venv db/seed/.venv
source db/seed/.venv/Scripts/activate   # Windows — or: source db/seed/.venv/bin/activate on Mac/Linux
pip install bcrypt psycopg2-binary

python db/seed/seed.py
```

## Mission Statement ##
    Traditional playlists are static and manually curated. Reordering, duplicating, or adjusting playlists to match a specific mood or context is time-consuming, and repeated listening to the same fixed queue can become monotonous. Existing music platforms offer limited flexibility for dynamically reshaping playlists based on evolving user preferences or situational context.
    TagTune will provide a tag-based song library management system that enables users to dynamically generate playlists based on flexible criteria rather than fixed songs. By associating songs with both default metadata and user-defined tags, the system allows playlists to be generated automatically in response to user-selected attributes such as mood, genre, era, or personal context. This enables a new level of customization, novel to the music consumer industry.

## Scope and Design ##

### User Story ###
1. User logs in
2. User saves songs
a. Songs can be added one by one
b. Songs can be added from a preexisting music library
3. User creates tags
a. The user can optionally add tags to a category
b. The user can optionally add tags to a song
4. User chooses tags to create a playlist from
a. Tags can be included or specifically excluded
5. Application generates the playlist
6. User can optionally modify the playlist
7. User can send the playlist to listen to on their music listening platform

### Software Philosophy ###
    The philosophy behind the database and functional design is as follows. The application should be as simple with as few components as possible. Simplicity promotes scalability. The focus of every component is to promote user experience. If it is not needed for the described user story, it is outside the scope of this application. 
    The main software efforts will be authentication, storage of songs, tags, and playlists, calls to music platform APIs, and an easy-to-navigate user interface. 

## Database Design ##

### EER Diagram ###
![alt text](images/eer-diagram.png)

### Relational Diagram ###
![alt text](images/relational-diagram.png)

## Development Process ##
Development shall follow an incremental release flow. Additional features may be noted but not progressed toward until the MVP is achieved.
Release 1
•	User login
•	Song library
•	Tag/category creation
•	Song tagging
Release 2
•	Filtering library by tags
•	Preview query
Release 3 (MVP)
•	Static playlist creation
Backlog
•	Spotify API integration
•	Dynamic playlists
•	Randomization
•	Play count
•	Weighted tags and ranking songs by relevance