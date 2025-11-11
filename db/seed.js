import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // Clear existing data
  await db.query("DELETE FROM playlists_tracks");
  await db.query("DELETE FROM playlists");
  await db.query("DELETE FROM tracks");

  // Reset sequences
  await db.query("ALTER SEQUENCE playlists_id_seq RESTART WITH 1");
  await db.query("ALTER SEQUENCE tracks_id_seq RESTART WITH 1");
  await db.query("ALTER SEQUENCE playlists_tracks_id_seq RESTART WITH 1");

  // Insert 20+ tracks
  const tracks = [
    ["Bohemian Rhapsody", 354000],
    ["Stairway to Heaven", 482000],
    ["Hotel California", 391000],
    ["Imagine", 183000],
    ["Smells Like Teen Spirit", 301000],
    ["Billie Jean", 294000],
    ["Sweet Child O' Mine", 356000],
    ["Purple Rain", 522000],
    ["Wonderwall", 258000],
    ["Come As You Are", 219000],
    ["Don't Stop Believin'", 251000],
    ["Africa", 295000],
    ["Livin' on a Prayer", 249000],
    ["Take on Me", 225000],
    ["Every Breath You Take", 252000],
    ["Under Pressure", 248000],
    ["Dancing Queen", 230000],
    ["September", 215000],
    ["Mr. Brightside", 222000],
    ["Superstition", 245000],
    ["What's Going On", 232000],
    ["Respect", 147000],
  ];

  for (const track of tracks) {
    await db.query(
      "INSERT INTO tracks (name, duration_ms) VALUES ($1, $2)",
      track
    );
  }

  // Insert 10+ playlists
  const playlists = [
    ["Classic Rock Legends", "The best of classic rock from the 70s and 80s"],
    ["Feel Good Hits", "Upbeat songs to brighten your day"],
    ["Road Trip Anthems", "Perfect songs for long drives"],
    ["Workout Motivation", "High-energy tracks to power through your workout"],
    ["Chill Vibes", "Relaxing songs for winding down"],
    ["80s Nostalgia", "Greatest hits from the 1980s"],
    ["Grunge Era", "Essential grunge tracks from the 90s"],
    ["Soul Classics", "Timeless soul and funk music"],
    ["Party Playlist", "Get the party started with these hits"],
    ["Romantic Ballads", "Love songs for special moments"],
  ];

  for (const playlist of playlists) {
    await db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2)",
      playlist
    );
  }

  // Insert 15+ playlists_tracks relationships
  const playlistTracks = [
    [1, 1], // Classic Rock Legends - Bohemian Rhapsody
    [1, 2], // Classic Rock Legends - Stairway to Heaven
    [1, 3], // Classic Rock Legends - Hotel California
    [2, 6], // Feel Good Hits - Billie Jean
    [2, 9], // Feel Good Hits - Wonderwall
    [2, 17], // Feel Good Hits - Dancing Queen
    [3, 11], // Road Trip Anthems - Don't Stop Believin'
    [3, 13], // Road Trip Anthems - Livin' on a Prayer
    [3, 19], // Road Trip Anthems - Mr. Brightside
    [4, 5], // Workout Motivation - Smells Like Teen Spirit
    [4, 7], // Workout Motivation - Sweet Child O' Mine
    [6, 14], // 80s Nostalgia - Take on Me
    [6, 15], // 80s Nostalgia - Every Breath You Take
    [7, 5], // Grunge Era - Smells Like Teen Spirit
    [7, 10], // Grunge Era - Come As You Are
    [8, 20], // Soul Classics - Superstition
    [8, 21], // Soul Classics - What's Going On
    [8, 22], // Soul Classics - Respect
    [9, 18], // Party Playlist - September
    [9, 17], // Party Playlist - Dancing Queen
  ];

  for (const pt of playlistTracks) {
    await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2)",
      pt
    );
  }
}
