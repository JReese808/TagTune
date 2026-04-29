"""
Application entry point.

Creates the FastAPI instance, configures CORS middleware to allow requests from
the frontend, and registers all route modules. Uvicorn imports this module and
calls the `app` object to handle incoming HTTP connections.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, songs, tags, playlists

app = FastAPI(title="TagTune API")

# Allow the Vite dev server to call this API from the browser.
# Without this, the browser blocks cross-origin requests to a different port.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(songs.router)
app.include_router(tags.router)
app.include_router(playlists.router)
