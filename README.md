# 🏡 Wanderlust - Full-Stack Airbnb Clone (React SPA + Node Express API)

🔗 **Live Platform Demo**: [https://airbnb-1-gnio.onrender.com](https://airbnb-1-gnio.onrender.com)

[![React Version](https://img.shields.io/badge/react-v18.3.1-blue.svg)](https://react.dev/)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.2.0-green.svg)](https://nodejs.org/)
[![Express.js Version](https://img.shields.io/badge/express-v4.19.2-orange.svg)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/database-MongoDB-green.svg)](https://www.mongodb.com/)
[![Realtime](https://img.shields.io/badge/websocket-Socket.io-black.svg)](https://socket.io/)

**Wanderlust** is a state-of-the-art, full-stack travel listing and booking application designed to replicate the core experience of Airbnb. Built using a decoupled client-server architecture, it features a responsive React Single Page Application (SPA) styled with custom Bootstrap 5, backed by an Express REST API, a MongoDB Atlas database, Mapbox geocoding, and real-time Socket.io instant messaging between guests and hosts.

---

## 📐 Backend System Architecture & Data Flows

Wanderlust is designed as a high-concurrency decoupled system utilizing real-time event loops, geospatial indexing APIs, and secure multi-part media pipelines.

### 1. System Architecture Flowchart
```mermaid
graph TB
    subgraph Client Tier [React SPA Client]
        UI[Vite & React Frontend]
        AuthCtx[Auth Context & Locale State]
        WS_Client[Socket.io WebSockets Client]
    end

    subgraph Server Tier [Express Backend API]
        API[Express Router Controller]
        WS_Server[Socket.io WebSocket Wrapper]
        Passport[Passport JS Auth Middleware]
    end

    subgraph Integrations [Third-Party API Integrations]
        Mapbox[Mapbox GL JS Geocoding API]
        Cloudinary[Cloudinary CDN Media Manager]
        IP_API[IP Geolocation API]
    end

    subgraph Storage [Database Tier]
        MongoDb[(MongoDB Atlas Cloud)]
    end

    %% Client Operations
    UI -->|JSON REST Calls| API
    WS_Client <-->|Duplex Frames| WS_Server
    UI -->|Fetch Geolocation| IP_API

    %% Server Processes
    API -->|Auth Verification| Passport
    API -->|Upload Listing Images| Cloudinary
    API -->|Convert Text to Coordinates| Mapbox
    API -->|Queries & Updates| MongoDb
    WS_Server -->|Store Chat Logs| MongoDb
```

### 2. IP Geolocation & Dynamic Currency Conversion Pipeline
Below is the sequence diagram illustrating how Wanderlust detects country locales and formats listing prices dynamically on the fly:
```mermaid
sequenceDiagram
    autonumber
    actor User as Visitor / Client Browser
    participant API as Geolocation API (ipapi)
    participant Auth as AuthContext State
    participant Server as Express REST API
    participant DB as MongoDB Atlas

    User->>API: Query Client IP Metadata
    API-->>User: Return country details (Country Code: "US", "IN", etc.)
    User->>Auth: Initialize localeInfo state
    alt International Country (Non-IN)
        Auth->>Auth: Set currency to USD ($), conversionRate to 1/85
    else Domestic Country (IN)
        Auth->>Auth: Set currency to INR (₹), conversionRate to 1.0
    end
    User->>Server: Request Listing Catalog (/listings/:id)
    Server->>DB: Fetch Listing Schema (Base price in INR)
    DB-->>Server: Return listing data
    Server-->>User: Send Listing JSON payload
    User->>User: Execute formatPrice(listing.price)
    User->>User: Multiply base price * conversionRate & format via Intl.NumberFormat
    User-->>User: Render localized nightly rate in $ or ₹
```

---

## 🧠 Deep-Dive Backend Architecture Specifications

### 1. Duplex WebSockets (Socket.io Chat System)
* **Isolated Room Management**: To prevent cross-talk between guest and host, chat frames are sandboxed in isolated room IDs using the schema `${listingId}_${userId}`.
* **Mongoose Chat Logs**: Messages are persisted permanently in MongoDB, allowing guest-to-host chat threads to load immediately on room re-entry.

### 2. Mapbox Spatial Geocoding Pipeline
* **Text-to-Coordinate Translation**: Listing creation sends address strings (e.g. "Miami, US") to the Mapbox Geocoding API. Mapbox returns a GeoJSON Point object containing latitude and longitude coordinates.
* **Mongoose Spatial Schema**: The backend persists coordinates inside the listing schema as `Point` GeoJSON types, allowing the Mapbox GL JS map interface on the frontend to render dynamic 3D marker pins.

### 3. Cloud Media Pipelines (Cloudinary & Multer)
* **Stream Upload Buffer**: Listing creation and editing utilize `Multer` combined with `Multer-Storage-Cloudinary`. File streams are buffered in memory and uploaded directly to Cloudinary via HTTPS, returning the hosted image URL and public ID.

---

## 🚀 Key Features

*   🌐 **IP Geolocation & Localized Currency**: Features automatic country detection (via `ipapi.co`). Instantly converts and formats listing nightly rates, wishlist items, and booking receipts into `$` (USD) or `₹` (INR) dynamically using `Intl.NumberFormat`.
*   💬 **Real-time Live Chat**: A real-time guest-to-host chat widget built using Socket.io. Guests can message hosts directly from a listing page, and both participants can view and reply from their unified **Inbox Dashboard**.
*   🔒 **Secure Authentication**: Complete Signup, Login, and Logout features with cookie-based session persistence, custom route redirection, and session tracking using `passport` and JWT.
*   🏠 **Listings Management (CRUD)**:
    *   Create listing with multi-part forms (titles, descriptions, pricing, locations, categories, and images).
    *   Edit/Update listing details (including uploading new images to Cloudinary).
    *   Delete listings (restricted to authorized owners).
*   🗺️ **Interactive Geocoding & Maps**: Translates text locations into precise geographic coordinates and displays them interactively on maps using **Mapbox GL JS**.
*   ☁️ **Cloud-Based Image Hosting**: Seamless image file uploading using `Multer` combined with `Multer-Storage-Cloudinary` to save listing images directly on Cloudinary.
*   💬 **Reviews & Ratings System**: Users can rate properties (1–5 stars) using Starability CSS and write reviews.
*   🎨 **Premium Responsive Design**: Rebuilt entirely using standard Bootstrap 5, FontAwesome, and custom stylesheets to mirror Airbnb's design language, layout spacing, filters, and GST tax-toggle.

---

## 🛣️ API Reference & Endpoint Directory

### 🏠 Listings API

| Method | Endpoint | Description | Access Control |
| :--- | :--- | :--- | :--- |
| **GET** | `/listings` | Fetches all listings (supports filter by category & search query). | Public |
| **GET** | `/listings/map-token` | Returns the dynamic Mapbox API token from server environment. | Public |
| **GET** | `/listings/:id` | Fetches comprehensive details for a specific listing. | Public |
| **POST** | `/listings` | Creates a new listing in the database. | Registered Users |
| **PUT** | `/listings/:id` | Updates an existing listing's information. | Authorized Owner |
| **DELETE** | `/listings/:id` | Deletes a listing and its references from the database. | Authorized Owner |

### 🔑 Authentication & User API

| Method | Endpoint | Description | Access Control |
| :--- | :--- | :--- | :--- |
| **POST** | `/signup` | Creates a new user profile and logs them in. | Public |
| **POST** | `/login` | Authenticates user login credentials. | Public |
| **GET** | `/logout` | Terminates the user session. | Registered Users |
| **GET** | `/current-user` | Returns the active session user object. | Registered Users |
| **GET** | `/profile` | Fetches user's personal details and their owned listings. | Registered Users |

### 💬 Real-Time Chats & Reviews

| Method | Endpoint | Description | Access Control |
| :--- | :--- | :--- | :--- |
| **GET** | `/chats` | Fetches all active chat threads for the current user. | Registered Users |
| **GET** | `/messages/:listingId/:guestId` | Fetches message history between guest and owner. | Registered Users |
| **POST** | `/listings/:id/reviews` | Adds a new review comment and rating. | Registered Users |
| **DELETE** | `/listings/:id/reviews/:reviewId` | Deletes a specific review. | Review Author / Listing Owner |

---

## ⚙️ Installation & Setup Guide

### 📋 Prerequisites
*   [Node.js](https://nodejs.org/) (Version `>= 20.0.0`)
*   [MongoDB Cloud Atlas](https://www.mongodb.com/cloud/atlas) or local MongoDB Community Server.
*   [Cloudinary](https://cloudinary.com/) Account (for storing uploaded images).
*   [Mapbox](https://www.mapbox.com/) Account (for maps).

---

### Step 1: Clone the Project
```bash
git clone https://github.com/HarshitMangal/Airbnb.git
cd Airbnb
```

### Step 2: Configure Backend Environment Variables
Create a file named `.env` inside the `server/` directory:
```env
CLOUD_NAME=your_cloudinary_name
CLOUD_API_KEY=your_cloudinary_key
CLOUD_API_SECRET=your_cloudinary_secret
MAP_TOKEN=your_mapbox_token
ATLAS_DB_URL=your_mongodb_atlas_connection_string
SECRET=your_express_session_secret
JWT_SECRET=your_jwt_secret
```

### Step 3: Run Database Seed Script
To populate your MongoDB database with preliminary travel listing datasets, run the initialize script from the root directory:
```bash
node server/init/index.js
```

### Step 4: Run the Backend API
Navigate to the server directory and start the Node Express API server:
```bash
cd server
npm install
node app.js
```
The backend API server will run on `http://localhost:7560`.

### Step 5: Start Frontend React Client
In a new terminal window, navigate to the client directory and start the Vite development server:
```bash
cd client
npm install
npm run dev
```
The React development application will run on `http://localhost:5173`. Open it in your browser!

---

## 📂 Project Structure

```text
Airbnb/
├── client/                 # Vite + React Frontend SPA
│   ├── src/
│   │   ├── components/     # UI Components (Navbar, ListingCard, CategoryFilters, etc.)
│   │   ├── context/        # React Authentication State Context
│   │   ├── pages/          # Pages (Explore, Details, Inbox, Wishlist, Profile, etc.)
│   │   ├── index.css       # Standard styling sheets
│   │   └── main.jsx        # App entry point
│   ├── vite.config.js      # Vite proxy configurations
│   └── package.json
│
├── server/                 # Node + Express Backend API
│   ├── init/               # DB seed script & mock listings dataset
│   │   ├── data.js         # Sample listing entries
│   │   └── index.js        # Seed initialization script
│   ├── models/             # Mongoose Database Models (Listing, Review, User, Message)
│   ├── routes/             # REST Route handlers
│   └── app.js              # Express app + Socket.io connection setup
```
