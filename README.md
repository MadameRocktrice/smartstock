# SmartStock

> Vorratsverwaltung mit automatischer Einkaufsliste und Echtzeit-Synchronisation.

**Semesterarbeit Web Engineering NDK HF** – IBAW Luzern, 2026
Autorin: Sonja Demarmels

---

## Idee

SmartStock löst ein alltägliches Problem: Den Überblick über Lebensmittel und Verbrauchsgüter im Haushalt behalten. Die Applikation ermöglicht es, Vorräte zu erfassen, Mindestmengen zu definieren und bei Unterschreitung automatisch eine Einkaufsliste zu generieren. Mehrere Haushaltsmitglieder können gleichzeitig arbeiten – Änderungen werden in Echtzeit synchronisiert.

---

## Features

### Produktverwaltung

- Produkte anlegen, bearbeiten, löschen (CRUD)
- Vordefinierte Kategorien zur Gruppierung (Backwaren, Milchprodukte, Tiefkühlprodukte, Getränke, Obst & Gemüse, Haushalt, Sonstiges)
- Vordefinierte Standorte zur Organisation (Küche, Kühlschrank, Tiefkühler, Vorratsschrank)
- Masseinheiten per Autocomplete (Stück, Packung, Flasche, Dose, Glas, Tube, Beutel)
- Optionales Minimum für automatische Einkaufslisten-Logik
- Optionales Ablaufdatum mit visuellen Warnungen (rot/gelb)

### Dashboard

- Statistik-Übersicht: Einkaufen / Knapp / Ablaufend
- Schnellzugriffs-Sektionen: knapper Vorrat, bald ablaufende Produkte
- Zeitabhängige Begrüssung
- Produkt-Suche über Namen, Kategorien und Standorte
- Haushalts-Notiz (floating widget auf jeder Seite)

### Vorräte-Übersicht

- Tabs: Alle / Knapp / Ablaufend
- Sortierung: Name A–Z / Kategorie / Standort / Ablaufdatum
- Ampel-Farbcodierung je Bestand (grün/gelb/rot)
- +/- Buttons mit Optimistic Updates (kein Scroll-Reset)

### Einkaufsliste

- Automatische Einträge bei Unterschreitung des Minimums
- Manuelle Einträge möglich
- Gruppierung nach Kategorie für effizienten Einkauf
- Tabs: Alle / Offen / Erledigt
- Sortierung: Kategorie / Name A–Z

### Haushalt & Zusammenarbeit

- Benutzerregistrierung mit JWT-Authentifizierung
- Haushaltserstellung mit Owner-Rolle
- Einladung von Mitgliedern per E-Mail
- Gemeinsame Sicht auf Vorräte, Einkaufsliste und Notiz
- Echtzeit-Synchronisation über alle Geräte via Socket.io

---

## Tech Stack

### Frontend

- **React 18** mit Vite als Build-Tool
- **Styled Components** für das komplette Design-System
- **React Router DOM** für SPA-Navigation
- **Formik + Yup** für Formulare und Validierung
- **socket.io-client** für Live-Updates
- **Custom SVG Icons** (in `frontend/src/assets/icons/`)
- **Nginx** als Production-Webserver (im Docker-Image)

### Backend

- **Node.js 24** mit Express
- **MongoDB Atlas** (Cloud-Datenbank) mit Mongoose als ORM
- **JWT** für Authentifizierung
- **bcrypt** für Passwort-Hashing
- **Socket.io** für Echtzeit-Events, Room-basiert pro Haushalt

### Deployment

- **Docker** mit Multi-Stage-Builds (Frontend + Backend)
- **compose.yaml** orchestriert Backend, Frontend und MongoDB
- **Render.com** hostet Backend und Frontend als Docker Web Services
- **MongoDB Atlas** als Datenbank-Hosting

### Entwicklung

- **Visual Studio Code** als IDE
- **Git / GitHub** für Versionierung
- **Postman** für API-Tests

---

## Architektur

```mermaid
flowchart TB
    subgraph HH["Haushalt"]
        U1[User 1]
        U2[User 2]
    end

    subgraph BR["Browser"]
        FE["React SPA · Vite · Nginx"]
    end

    subgraph SRV["Server"]
        API["Express REST API · JWT · Middleware"]
        WS["Socket.io Server · Rooms pro Haushalt"]
    end

    subgraph DB["MongoDB Atlas"]
        MONGO[("users · households · products · ...")]
    end

    U1 --> FE
    U2 --> FE
    FE -->|"HTTPS + JWT"| API
    FE <-->|"WebSocket + JWT"| WS
    API --> MONGO
    WS --> MONGO
```

Die Applikation folgt einer Architektur aus 4 Ebenen:

- **Haushalt** – Mehrere Nutzer teilen sich Vorräte und Einkaufsliste
- **Browser** – React-SPA, von Vite gebaut und per Nginx ausgeliefert
- **Server** – Express REST-API für Standard-Requests, Socket.io für Live-Synchronisation
- **Datenbank** – MongoDB Atlas (Cloud), Zugriff über Mongoose

---

## Projektstruktur

```
smartstock/
├── backend/                 # Express API + Socket.io Server
│   ├── middleware/          # auth, getUserHouseholds, validateObjectId
│   ├── models/              # User, Household, Product, ShoppingListItem, Category, Location
│   ├── routes/              # userRoutes, householdRoutes, productRoutes, ...
│   ├── utils/               # errorResponse, pickUpdateFields
│   ├── server.js            # Express + Socket.io Setup
│   ├── seed.js              # Demo-Daten für Dozent
│   └── Dockerfile
├── frontend/                # React SPA (Vite)
│   ├── src/
│   │   ├── api/             # api.jsx (zentrale fetch-Wrapper)
│   │   ├── assets/icons/    # Custom SVG Icons
│   │   ├── components/      # BottomNav, FloatingNote, ProtectedRoute
│   │   ├── hooks/           # useAuth, useProducts, useShoppingList, useHouseholds, useSocket
│   │   ├── pages/           # Dashboard, Products, Add/Edit, ShoppingList, Login, Register, Profile, HouseholdDetail
│   │   ├── theme/           # theme.js (Farben, Typografie, Spacing)
│   │   ├── utils/           # units.js
│   │   ├── App.jsx          # Router + Socket global
│   │   └── main.jsx
│   ├── Dockerfile           # Multi-Stage: node build + nginx serve
│   └── nginx.conf           # SPA-Routing (try_files)
├── compose.yaml             # Backend + Frontend + MongoDB
└── README.md
```

---

## Setup

### Voraussetzungen

- **Node.js 20+** (Entwicklung) oder **Docker** (Container)
- **MongoDB Atlas Account** oder lokales MongoDB
- **Git**

### 1. Repository klonen

```bash
git clone https://github.com/MadameRocktrice/smartstock.git
cd smartstock
```

### 2. Backend konfigurieren

```bash
cd backend
cp .env.example .env
```

In `backend/.env` eintragen:

```env
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smartstock
JWT_SECRET=<jwt-secret-password>
```

Dependencies installieren:

```bash
npm install
```

### 3. Frontend konfigurieren

```bash
cd ../frontend
cp .env.example .env
```

In `frontend/.env` eintragen:

```env
VITE_API_URL=http://localhost:5001/api
```

Dependencies installieren:

```bash
npm install
```

### 4. Starten

**Variante A: Lokal**

```bash
# Terminal 1 (Backend):
cd backend
npm run dev    # startet Backend auf Port 5001

# Terminal 2 (Frontend):
cd frontend
npm run dev    # startet Frontend auf Port 5173
```

**Variante B: Mit Docker Compose**

```bash
# Im Projekt-Root
docker compose up --build
```

Services:

- Frontend: http://localhost:8080
- Backend: http://localhost:5001
- MongoDB: lokal im Container (persistent im Volume `mongo-data`)

### 5. Demo-Daten einspielen (optional)

```bash
cd backend
node seed.js
```

Das Script legt 2 Demo-User, 1 Haushalt, 7 Kategorien, 4 Standorte und 18 Beispielprodukte an.

**Demo-Logins:**

- `demo1@smartstock.ch` / `Demo1234`
- `demo2@smartstock.ch` / `Demo1234`

Beide sind im Haushalt "Demo-Haushalt", damit die Live-Synchronisation getestet werden kann.

---

## Deployment (Render.com)

### Backend

1. **Web Service** auf Render, Environment "Docker"
2. Root Directory: `backend/`
3. Environment Variables setzen:
   - `PORT` (automatisch von Render)
   - `MONGO_URI` (MongoDB Atlas Verbindungsstring)
   - `JWT_SECRET` (geheim)
4. MongoDB Atlas: Network Access auf `0.0.0.0/0` öffnen

### Frontend

1. **Web Service** auf Render, Environment "Docker"
2. Root Directory: `frontend/`
3. Environment Variable setzen:
   - `VITE_API_URL=https://<backend-url>.onrender.com/api`

Hinweis: `VITE_*`-Variablen werden zur Build-Zeit eingesetzt. Im `Dockerfile` ist entsprechend `ARG VITE_API_URL` und `ENV VITE_API_URL=$VITE_API_URL` definiert.

---

## REST-API (Überblick)

Alle Routen (ausser `/users/register` und `/users/login`) verlangen ein JWT im `Authorization`-Header: `Bearer <token>`.

### Authentifizierung

- `POST /api/users/register` → Neuen User anlegen (+ automatischer Standard-Haushalt)
- `POST /api/users/login` → Login, gibt JWT zurück

### Produkte

- `GET /api/products` → Alle Produkte des aktiven Haushalts
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Einkaufsliste

- `GET /api/shoppinglist`
- `POST /api/shoppinglist`
- `PUT /api/shoppinglist/:id` → z.B. `{ isBought: true }`
- `DELETE /api/shoppinglist/:id`

### Kategorien, Standorte, Haushalte

Analog zu Produkten: CRUD unter `/api/categories`, `/api/locations`, `/api/households`.

### Haushalts-Einladung

- `POST /api/households/:id/invite` → `{ email: "..." }`

---

## Socket.io

Jeder authentifizierte Client tritt beim Verbinden automatisch einem Haushalt bei: `household_<haushalt-id>`. Alle Änderungen in diesem Haushalt werden an alle Mitglieder emittiert.

| Event                   | Trigger                                          |
| ----------------------- | ------------------------------------------------ |
| `product:created`       | Neues Produkt angelegt                           |
| `product:updated`       | Produkt geändert (inkl. Mengenänderung über +/-) |
| `product:deleted`       | Produkt gelöscht                                 |
| `shoppingItem:created`  | Neuer Einkaufslisten-Eintrag                     |
| `shoppingItem:updated`  | z.B. abgehakt                                    |
| `shoppingItem:deleted`  | Eintrag entfernt                                 |
| `household:noteUpdated` | Haushalts-Notiz geändert                         |

Die Frontend-Hooks (`useProducts`, `useShoppingList`) aktualisieren den State "silent" bei empfangenen Events – kein Loading-Flicker, kein Scroll-Reset.

---

## Design-System

### Farbpalette

- **Primary** `#008471` – Hauptfarbe, Buttons, Akzente
- **Secondary** `#AAA600` – Warnungen (knapp)
- **Signal** `#C45F3F` – Fehler, kritische Warnungen
- **Background** `#FAF6F0` – App-Hintergrund, warmer Grundton
- **CardBackground** `#FFFFFF` – Karten, Pills, Inputs
- **TextPrimary** `#3C3C3C` – Haupttextfarbe
- **TextSecondary** `#ABA9A2` – Gedämpfte Labels, Platzhalter

### Typografie

- **Fraunces** – Headings, Logo
- **Inter** – Fliesstext und UI

---

## Sicherheit

- **Passwörter** werden mit `bcrypt` gehashed (User-Model pre-save hook)
- **JWT** mit Expiry von 7 Tagen
- **Authorization-Checks** in jeder geschützten Route via `auth`-Middleware
- **Haushalts-Isolation**: `getUserHouseholds`-Middleware stellt sicher, dass User nur Daten ihres Haushalts sehen/ändern können
- **Validierung** von Produkt-IDs via `validateObjectId`-Middleware
- **Yup**-Validierung im Frontend verhindert ungültige Requests
- **HTTPS** via Render.com-Deployment

---

## Bekannte Einschränkungen

- **Keine variablen Masseinheiten** (Gramm, Milliliter) – alles zählt in diskreten Einheiten (Stück, Packung, ...) für Einfachheit

---

## Projekt-Metadaten

- **Projektstart:** 31. Januar 2026
- **Projektende:** 5. Dezember 2026
- **Aufwand:** ca. 80 Stunden
- **Schule:** IBAW Luzern, NDK HF Web Engineering
- **Repository:** https://github.com/MadameRocktrice/smartstock

---

## Lizenz

Dieses Projekt entsteht im Rahmen einer Semesterarbeit. Kein kommerzieller Einsatz vorgesehen.
