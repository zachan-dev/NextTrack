import React, { useState } from "react";

function FavoriteRecommender() {
  const [inputs, setInputs] = useState(["", "", ""]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleChange = (i, val) => {
    const copy = [...inputs];
    copy[i] = val;
    setInputs(copy);
  };

  const handleSubmit = async () => {
    const tracks = inputs.filter((x) => x.trim());
    if (tracks.length === 0) {
      setErr("Please enter at least one track.");
      return;
    }

    setLoading(true);
    setErr("");
    setResults([]);

    try {
      const res = await fetch("/api/favorites/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tracks }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      setErr("Failed to fetch recommendations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-semibold">Favorite Recommender</h2>

      {/* Inputs */}
      <div className="grid sm:grid-cols-3 gap-4">
        {inputs.map((val, i) => (
          <input
            key={i}
            type="text"
            value={val}
            onChange={(e) => handleChange(i, e.target.value)}
            placeholder={`Favorite Track ${i + 1}`}
            className="border rounded px-3 py-2"
          />
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Recommend
      </button>

      {loading && <p>Loading…</p>}
      {err && <p className="text-red-600">{err}</p>}

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-8 space-y-8">
          <h3 className="text-lg font-bold mb-2">Recommendations</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded shadow p-4 hover:shadow-lg transition"
              >
                <h4 className="font-bold">{t.title}</h4>
                <p className="text-sm text-gray-600">{t.artist}</p>
                {t.disambiguation && (
                  <p className="text-xs text-gray-500">{t.disambiguation}</p>
                )}

                {/* Playable audio if backend includes a previewUrl */}
                {t.previewUrl && (
                  <audio
                    controls
                    className="mt-2 w-full"
                    src={t.previewUrl}
                  >
                    Your browser does not support the audio element.
                  </audio>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FavoriteRecommender;
