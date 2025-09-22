import React, { useState, useRef } from "react";

function HistoryRecommender() {
  const minYear = 1950;
  const maxYear = 2025;
  const [hoverYear, setHoverYear] = useState(null);
  const [startYear, setStartYear] = useState(null);
  const [endYear, setEndYear] = useState(null);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [playingTrack, setPlayingTrack] = useState(null);
  const audioRef = useRef(null);

  const barRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!barRef.current) return;
    const rect = barRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.min(Math.max(x / rect.width, 0), 1);
    const year = Math.round(minYear + ratio * (maxYear - minYear));
    setHoverYear(year);
  };

  const handleClick = () => {
    if (startYear === null) {
      setStartYear(hoverYear);
    } else if (endYear === null) {
      if (hoverYear >= startYear) setEndYear(hoverYear);
    } else {
      setStartYear(hoverYear);
      setEndYear(null);
    }
  };

  const fetchHistory = async () => {
    if (!startYear || !endYear) {
      setErr("Please select both start and end year.");
      return;
    }
    const from = Math.min(startYear, endYear);
    const to = Math.max(startYear, endYear);

    setLoading(true);
    setErr("");
    setResults({});
    try {
      const res = await fetch(`/api/history?from=${from}&to=${to}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResults(data.results || {});
    } catch (e) {
      setErr("Failed to fetch historical data.");
      setResults({});
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = (track) => {
    if (!track.preview_url) return;

    if (playingTrack?.id === track.id) {
      audioRef.current.pause();
      setPlayingTrack(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(track.preview_url);
      audioRef.current = audio;
      setPlayingTrack(track);
      audio.play();

      audio.onended = () => setPlayingTrack(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-semibold mb-6">History Recommender</h2>

      {/* Timeline */}
      <div className="mb-2">
        <div
          ref={barRef}
          className="relative h-12 bg-gray-200 rounded cursor-pointer"
          onMouseMove={handleMouseMove}
          onClick={handleClick}
        >
          {startYear && (
            <div
              className="absolute top-0 h-12 w-1 bg-blue-600"
              style={{
                left: `${((startYear - minYear) / (maxYear - minYear)) * 100}%`,
              }}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-blue-600">
                {startYear}
              </span>
            </div>
          )}
          {endYear && (
            <div
              className="absolute top-0 h-12 w-1 bg-red-600"
              style={{
                left: `${((endYear - minYear) / (maxYear - minYear)) * 100}%`,
              }}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-red-600">
                {endYear}
              </span>
            </div>
          )}
          {hoverYear && (
            <div
              className={`absolute top-0 h-12 w-0.5 ${
                startYear !== null && hoverYear < startYear
                  ? "bg-red-500 opacity-70"
                  : "bg-gray-500 opacity-50"
              }`}
              style={{
                left: `${((hoverYear - minYear) / (maxYear - minYear)) * 100}%`,
              }}
            >
              <span
                className={`absolute -top-6 left-1/2 -translate-x-1/2 text-xs ${
                  startYear !== null && hoverYear < startYear
                    ? "text-red-500 font-bold"
                    : "text-gray-500"
                }`}
              >
                {hoverYear}
              </span>
            </div>
          )}
        </div>

        {/* Scale ticks */}
        <div className="relative w-full mt-2 h-6">
          {Array.from({
            length: Math.floor((maxYear - minYear) / 10) + 1,
          }).map((_, i) => {
            const year = minYear + i * 10;
            const left = ((year - minYear) / (maxYear - minYear)) * 100;
            return (
              <div
                key={year}
                className="absolute flex flex-col items-center"
                style={{ left: `${left}%`, transform: "translateX(-50%)" }}
              >
                <div className="w-0.5 h-3 bg-gray-400"></div>
                <span className="mt-1 text-[10px]">{year}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <button
        onClick={fetchHistory}
        disabled={!startYear || !endYear}
        className={`px-4 py-2 rounded ${
          startYear && endYear
            ? "bg-blue-600 text-white"
            : "bg-gray-400 text-gray-100 cursor-not-allowed"
        }`}
      >
        Search this Period
      </button>

      {loading && <p className="text-sm text-gray-600 mt-4">Loading…</p>}
      {err && <p className="text-sm text-red-600 mt-4">{err}</p>}

      {/* Results */}
      <div className="mt-6 space-y-8">
        {Object.keys(results)
          .sort()
          .map((year) => (
            <div key={year}>
              <h3 className="text-xl font-bold text-blue-700 mb-4">{year}</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results[year].map((t) => (
                  <div
                    key={t.id}
                    className="bg-white rounded shadow p-4 transition hover:shadow-lg"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-bold">{t.title}</h3>
                      {t.preview_url && (
                        <button
                          onClick={() => togglePlay(t)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Play Preview"
                        >
                          {playingTrack?.id === t.id ? "⏸️" : "▶️"}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{t.artist}</p>
                    {!t.preview_url && (
                      <p className="text-xs text-gray-400 mt-1">
                        No preview available
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default HistoryRecommender;
