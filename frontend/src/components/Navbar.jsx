import React from "react";

function Navbar({ tab, setTab }) {
  const tabs = [
    { key: "artists", label: "Artist Search" },
    { key: "genres", label: "Genre Recommender" },
    { key: "history", label: "History Recommender" },
    { key: "favorites", label: "Favorites Recommender" },
  ];

  return (
    <nav className="bg-blue-700 text-white px-6 py-3 shadow-md flex items-center justify-between">
      {/* Left: Logo / Title */}
      <div className="flex items-center gap-2">
        {/* If you want image logo instead of emoji: 
            <img src="/nexttrack.png" alt="NextTrack Logo" className="h-8 w-8" /> 
        */}
        <span className="text-xl font-bold tracking-wide">🎵 NextTrack</span>
      </div>

      {/* Right: Navigation Tabs */}
      <ul className="flex gap-4">
        {tabs.map((t) => (
          <li key={t.key}>
            <button
              onClick={() => setTab(t.key)}
              className={`px-3 py-2 rounded-md transition ${
                tab === t.key
                  ? "bg-white text-blue-700 font-semibold shadow"
                  : "hover:bg-blue-600"
              }`}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navbar;
