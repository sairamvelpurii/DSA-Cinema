# DSA Cinema — Cinematic DSA Learning & Pattern Recognition Platform

> **SEE THE SCENE -> UNDERSTAND THE CONFLICT -> IDENTIFY THE CLUE -> RECOGNIZE THE PATTERN -> WRITE PSEUDOCODE -> IMPLEMENT IN PYTHON -> SOLVE INDEPENDENTLY.**

DSA Cinema is a full-stack learning and pattern-recognition platform built around the **250 official NeetCode problems** in **Python 3 exclusively**, using verified Telugu cinema scenes and Telugu movie-inspired scenarios from a curated 63-film universe as memorable cognitive anchors.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React, custom SVG visualizers
- **Backend:** Node.js, Express 5 REST API
- **Database:** MongoDB Community Server + Mongoose (12 persistent collections)
- **DSA Language:** Python 3 exclusively

---

## Features

1. **All 250 Official NeetCode Problems (18 Categories)**
   - Every problem includes a 12-section guided lesson, **always-accessible Pseudocode Workspace** (language-independent brute-force & optimized pseudocode, Python 3 solution, and explanation), line-by-line walkthroughs, dry runs, edge cases, common mistakes, and independent interview transfer scenarios.
2. **Telugu Movie Universe (63 Approved Films)**
   - Every cinematic story uses verified characters and clearly labeled `real_scene` vs `fictional_inspired` triggers strictly from your 63-film Telugu watchlist.
3. **Data Structures Academy (20 Structures)**
   - 17-section deep guides paired with an interactive operation simulator (Array, String, Hash Map/Set, Stack, Queue, Deque, Singly/Doubly Linked List, Binary Tree, BST, AVL, Trie, Heap, Priority Queue, Graph, DSU, Matrix, Monotonic Stack/Queue).
4. **Sorting Algorithms Academy (10 Algorithms)**
   - Step-by-step animated bar visualizer with real-time Comparisons / Swaps / Writes telemetry, custom input arrays, and a multi-algorithm **Comparison Arena**.
5. **Algorithm Pattern DNA (26 Patterns)**
   - Reusable invariants, trigger phrases, counter-examples, SVG variations, and Python templates.
6. **Training, Recall & MongoDB Persistence**
   - Scene-to-Pattern Recall Checkpoints (`Recall Mode`), blind coding (`Practice Arena` & `Interview Mode`), **1d -> 3d -> 7d -> 14d -> 30d** Spaced Repetition (`Revision Center`), unlabeled `Mastery Challenge` quizzes across all 18 categories, Bookmarks, Personal Notes, Progress Analytics, and a Database CMS with JSON import/export.

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB Community Server** (`mongod`) running locally on port `27017`
- *(Optional)* **MongoDB Compass** for inspecting the database (`mongodb://127.0.0.1:27017/dsa_cinema`)

### 2. Start MongoDB
- **Windows Service (Admin terminal):**
  ```powershell
  Start-Service MongoDB
  ```
- **Or run a standalone user daemon (no admin required):**
  ```powershell
  $dbDir = "$env:LOCALAPPDATA\DSA-Cinema\mongodb"
  New-Item -ItemType Directory -Path $dbDir -Force | Out-Null
  & "C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" --dbpath $dbDir --port 27017
  ```

### 3. Install Dependencies & Configure Environment
```bash
npm install
cp .env.example .env
```
Default `.env` values:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dsa_cinema
CLIENT_ORIGIN=http://localhost:5173
```

### 4. Seed All Content into MongoDB
```bash
npm run seed
```
This seeds all 12 Mongoose models (`problems`, `categories`, `moviereferences`, `datastructures`, `sortingalgorithms`, `algorithmpatterns`, and default `usersettings`).

### 5. Run Frontend + Backend Locally
```bash
npm run dev:full
```
- **Frontend:** http://localhost:5173
- **Express REST API:** http://localhost:5000/api/health
- **MongoDB Compass URI:** `mongodb://127.0.0.1:27017/dsa_cinema`
