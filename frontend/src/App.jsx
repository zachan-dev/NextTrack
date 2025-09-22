import React, { useState } from "react";
import Navbar from "./components/Navbar";
import ArtistSearch from "./components/ArtistSearch";
import GenreRecommender from "./components/GenreRecommender";
import HistoryRecommender from "./components/HistoryRecommender";
import FavoritesRecommender from "./components/FavoritesRecommender";

function App() {
  const [tab, setTab] = useState("artists");

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar tab={tab} setTab={setTab} />

      <div className="p-6">
        {/* Artist Search */}
        <div className={tab === "artists" ? "" : "hidden"}>
          <ArtistSearch />
        </div>

        {/* Genre Recommender */}
        <div className={tab === "genres" ? "" : "hidden"}>
          <GenreRecommender />
        </div>

        {/* History Recommender */}
        <div className={tab === "history" ? "" : "hidden"}>
          <HistoryRecommender />
        </div>

        {/* Favorites Recommender */}
        <div className={tab === "favorites" ? "" : "hidden"}>
          <FavoritesRecommender />
        </div>
      </div>
    </div>
  );
}

export default App;
