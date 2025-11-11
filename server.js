import app from "#app";
import db from "#db/client";

const PORT = process.env.PORT ?? 3000;

await db.connect();

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}...`);
});

const express = require("express");
const client = require("./db");

const app = express();
app.use(express.json());

// GET /tracks - Get all tracks
app.get("/tracks", async (req, res, next) => {
  try {
    const result = await client.query("SELECT * FROM tracks ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /tracks/:id - Get a specific track
app.get("/tracks/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await client.query("SELECT * FROM tracks WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Track not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /playlists - Get all playlists
app.get("/playlists", async (req, res, next) => {
  try {
    const result = await client.query("SELECT * FROM playlists ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /playlists - Create a new empty playlist
app.post("/playlists", async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name || !description) {
      return res
        .status(400)
        .json({ error: "Name and description are required" });
    }

    const result = await client.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING *",
      [name, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /playlists/:id - Get a specific playlist
app.get("/playlists/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await client.query("SELECT * FROM playlists WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /playlists/:id/tracks - Get all tracks in a playlist
app.get("/playlists/:id/tracks", async (req, res, next) => {
  try {
    const { id } = req.params;

    // First check if playlist exists
    const playlistCheck = await client.query(
      "SELECT id FROM playlists WHERE id = $1",
      [id]
    );
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    const result = await client.query(
      `SELECT t.* FROM tracks t
       INNER JOIN playlists_tracks pt ON t.id = pt.track_id
       WHERE pt.playlist_id = $1
       ORDER BY t.id`,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /playlists/:id/tracks - Add a track to a playlist
app.post("/playlists/:id/tracks", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { trackId } = req.body;

    if (!trackId) {
      return res.status(400).json({ error: "trackId is required" });
    }

    // Check if playlist exists
    const playlistCheck = await client.query(
      "SELECT id FROM playlists WHERE id = $1",
      [id]
    );
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    // Check if track exists
    const trackCheck = await client.query(
      "SELECT id FROM tracks WHERE id = $1",
      [trackId]
    );
    if (trackCheck.rows.length === 0) {
      return res.status(404).json({ error: "Track not found" });
    }

    const result = await client.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2) RETURNING *",
      [id, trackId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);

  // Handle PostgreSQL unique constraint violation
  if (err.code === "23505") {
    return res.status(409).json({ error: "Track is already in this playlist" });
  }

  // Handle PostgreSQL foreign key violation
  if (err.code === "23503") {
    return res.status(400).json({ error: "Invalid playlist or track ID" });
  }

  // Handle invalid input syntax (e.g., non-numeric ID)
  if (err.code === "22P02") {
    return res.status(400).json({ error: "Invalid ID format" });
  }

  // Generic server error
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
