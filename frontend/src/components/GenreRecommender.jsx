import React, { useState, useRef } from "react";

function GenreRecommender() {
  const [genre, setGenre] = useState("");
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [customGenre, setCustomGenre] = useState("");

  // Track currently playing
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(new Audio());

  const genres = ["rock", "pop", "jazz", "classical", "hip hop", "electronic"];

  const fetchGenre = async (g) => {
    setGenre(g);
    setLoading(true);
    setErr("");
    setTracks([]); // clear old results

    try {
      const res = await fetch(`/api/explore/genre?genre=${encodeURIComponent(g)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTracks(Array.isArray(data.results) ? data.results : []);
    } catch (e) {
      setErr("Failed to fetch tracks.");
      setTracks([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (track) => {
    if (favorites.find((f) => f.id === track.id)) {
      setFavorites(favorites.filter((f) => f.id !== track.id));
    } else {
      setFavorites([...favorites, track]);
    }
  };

  const formatLength = (ms) => {
    if (!ms) return "Unknown";
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const togglePlay = (track) => {
    const audio = audioRef.current;

    // If clicking same track
    if (playingId === track.id) {
      if (!audio.paused) {
        audio.pause();
      } else {
        audio.play();
      }
      return;
    }

    // If switching to a new track
    audio.pause();
    audio.src = track.previewUrl || "";
    if (audio.src) {
      audio.play();
      setPlayingId(track.id);
    } else {
      alert("No preview available for this track.");
    }

    // When track ends, reset state
    audio.onended = () => setPlayingId(null);
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-semibold mb-4">Genre/Vibe/Tag Recommender</h2>

      {/* Predefined genre buttons */}
      <div className="flex gap-2 flex-wrap mb-4">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => fetchGenre(g)}
            className={`px-4 py-2 rounded ${
              genre === g ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Custom genre input */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={customGenre}
          onChange={(e) => setCustomGenre(e.target.value)}
          placeholder="Enter a custom genre..."
          className="border rounded px-3 py-2 flex-1"
        />
        <button
          onClick={() => customGenre.trim() && fetchGenre(customGenre)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {err && <p className="text-red-600">{err}</p>}

      {!loading && !err && tracks.length === 0 && genre && (
        <p className="text-gray-500 text-sm">
          No tracks found for <span className="font-semibold">"{genre}"</span>.
        </p>
      )}

      {/* Results */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tracks.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded shadow p-4 transition hover:shadow-lg"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold">{t.title}</h3>
              <button
                onClick={() => toggleFavorite(t)}
                className="text-pink-500 hover:text-pink-600"
                title="Add to Favorites"
              >
                {favorites.find((f) => f.id === t.id) ? "❤️" : "♡"}
              </button>
            </div>
            <p className="text-sm text-gray-600">{t.artist}</p>
            <p className="text-xs text-gray-500">
              Length: {formatLength(t.length)} · Score: {t.score ?? "N/A"}
            </p>
            {t.disambiguation && (
              <p className="text-xs text-gray-500 mt-1">{t.disambiguation}</p>
            )}

            {/* Play/Pause button */}
            {t.previewUrl ? (
              <button
                onClick={() => togglePlay(t)}
                className="mt-3 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
              >
                {playingId === t.id && !audioRef.current.paused ? "⏸ Pause" : "▶ Play"}
              </button>
            ) : (
              <p className="mt-3 text-xs text-gray-400">No preview available</p>
            )}
          </div>
        ))}
      </div>

      {/* Favorites */}
      {favorites.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-4">My Favorite Tracks</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((f) => (
              <div key={f.id} className="bg-yellow-50 rounded shadow p-4">
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.artist}</p>
                <p className="text-xs text-gray-500">
                  Length: {formatLength(f.length)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GenreRecommender;
