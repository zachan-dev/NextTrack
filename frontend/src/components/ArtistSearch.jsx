import React, { useState, useEffect } from "react";

const typeOptions = [
  { value: "", label: "All Types" },
  { value: "Group", label: "Group" },
  { value: "Person", label: "Person" },
  { value: "Character", label: "Character" },
];

export default function ArtistSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [country, setCountry] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Fetch country list on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch(
          "https://restcountries.com/v3.1/all?fields=cca2,name"
        );
        const data = await res.json();

        const formatted = data
          .map((c) => ({
            code: c.cca2 || "",
            name: c.name?.common || "",
          }))
          .filter((c) => c.code && c.name);

        formatted.sort((a, b) => a.name.localeCompare(b.name));

        setCountries([{ code: "", name: "All Countries" }, ...formatted]);
      } catch (err) {
        console.error("Failed to fetch country list:", err);
      }
    };

    fetchCountries();
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const params = new URLSearchParams({ name: query });
      if (country) params.append("country", country);
      if (type) params.append("type", type);

      const res = await fetch(
        `http://localhost:3000/api/artists/search?${params.toString()}`
      );
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Error fetching artists:", err);
    } finally {
      setLoading(false);
    }
  };

  const addFavorite = (artist) => {
    if (!favorites.find((f) => f.id === artist.id)) {
      setFavorites([...favorites, artist]);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-xl font-bold">Artist Search</h2>

      {/* Search Input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter artist name..."
          className="border rounded p-2 flex-1"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <select
          className="border rounded p-3 w-52"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="border rounded p-3 w-52"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {typeOptions.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      {loading && <p>Loading...</p>}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((artist) => (
          <div
            key={artist.id}
            className="p-4 border rounded-xl shadow hover:shadow-lg bg-white transition"
          >
            <h3 className="font-bold text-lg">
              {artist.name}
              <span className="ml-2 text-sm text-gray-500">
                ({artist.type || "Unknown"})
              </span>
            </h3>
            <p className="text-sm text-gray-600">
              {artist.country || "Unknown"} |{" "}
              {artist.disambiguation || "No details"}
            </p>
            {artist.tags?.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Tags: {artist.tags.join(", ")}
              </p>
            )}
            <p className="text-xs text-blue-600 mt-1">
              Score: {artist.score}
            </p>

            <button
              onClick={() => addFavorite(artist)}
              className="mt-3 bg-pink-500 text-white px-3 py-1 rounded hover:bg-pink-600"
            >
              ❤️ Add to Favorites
            </button>
          </div>
        ))}
      </div>

      {/* Favorites Section */}
      {favorites.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-4">My Favorites</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((artist) => (
              <div
                key={artist.id}
                className="p-4 border rounded-xl shadow bg-yellow-50"
              >
                <h3 className="font-bold text-lg">{artist.name}</h3>
                <p className="text-sm text-gray-600">
                  {artist.country || "Unknown"} | {artist.type || "Unknown"}
                </p>
                {artist.tags?.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Tags: {artist.tags.join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
