# 🎶 NextTrack: Transparent Music Recommendation System

NextTrack is a final-year project that implements a **transparent, content-based music recommendation system**.  
Unlike commercial platforms such as Spotify or Apple Music, NextTrack avoids opaque “black box” algorithms and instead focuses on **clarity, reproducibility, and educational value**.  

The project demonstrates how open datasets such as **MusicBrainz** can be transformed into a usable recommendation engine, supported by a full **backend + frontend architecture**.

---

## 📖 Project Overview

- **Template Used:** Final-Year Project Template 7.2 (Music Recommendation API)  
- **Goal:** Build an API-driven, rule-based recommendation system that is open, modular, and easy to extend.  
- **Focus Users:**  
  - Developers & educators: require transparent, reproducible APIs.  
  - Casual listeners: want an intuitive, lightweight frontend to explore music.  

---

## ✨ Features

- **Artist Search** → fuzzy search using trigram indexes in PostgreSQL.  
- **Genre & Vibe Explorer** → browse music by genre, mood, or tags.  
- **Historical Explorer** → explore artists active in a chosen era.  
- **Favourites Recommender** → input 1–3 favourite tracks to get recommendations.  
- **Interactive Frontend** → built with React + Tailwind, offering a clean SPA experience.  
- **Swagger API Docs** → live documentation for all endpoints.  

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A[React + Tailwind Frontend] --> B[Express.js API Layer]
    B --> C[Business Logic Layer]
    C --> D[PostgreSQL DB in Docker]
    B --> E[Swagger Documentation]
```

## 👨‍💻 Author

- Developed by CHAN, Siu Him
- Final-Year Project – 2025
- Institution: University of London - BSc Computer Science

## 📜 License

MIT License © 2025 CHAN, Siu Him