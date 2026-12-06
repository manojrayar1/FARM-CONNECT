# FarmConnect — integrated frontend, API backend and MongoDB database

This project keeps the frontend, Express API and MongoDB database files separate while wiring them together.

## Project structure

```text
FarmConnect_Integrated/
├── frontend/
│   └── index.html
├── routes/
│   ├── requests.js
│   ├── crops.js
│   ├── owners.js
│   └── chat.js
├── database/
│   ├── connection.js
│   ├── seed.js
│   ├── models/
│   │   ├── Crop.js
│   │   ├── Owner.js
│   │   └── MachineryRequest.js
│   └── data/
│       ├── crops.js
│       └── owners.js
├── server.js
├── package.json
├── .env.example
└── .gitignore
```

## How the files connect

- `frontend/index.html` sends requests to same-origin URLs beginning with `/api/`.
- `server.js` starts Express, serves the frontend, connects MongoDB using `database/connection.js`, and mounts the API route files.
- `routes/*.js` receive frontend API requests and use the Mongoose models under `database/models/`.
- `database/models/*.js` define the MongoDB document structures.
- `database/data/*.js` contains initial crop and sample owner data; `database/seed.js` inserts that data into Atlas.

## Frontend API to backend route map

| Frontend request | Express route | Database action |
|---|---|---|
| `POST /api/requests` | `routes/requests.js` | Saves a machinery request in `machineryrequests` |
| `GET /api/crops` | `routes/crops.js` | Reads crop names from `crops` |
| `GET /api/crops/search?q=...` | `routes/crops.js` | Searches crop names and aliases in `crops` |
| `GET /api/owners` | `routes/owners.js` | Reads active listings from `owners` |
| `POST /api/chat` | `routes/chat.js` | Sends chat to xAI/Grok; chat is not stored in MongoDB |

## Setup (Windows / VS Code)

Requirements: Node.js 18 or newer (Node.js 20 LTS recommended), and a MongoDB Atlas account/cluster.

1. Extract this ZIP and open the `FarmConnect_Integrated` folder in VS Code.
2. Copy `.env.example` to a new file named `.env` in the project root (the same folder as `server.js`).
3. In MongoDB Atlas, create a database user, allow your current IP address under Network Access, and copy the Node.js connection string. Put it after `MONGODB_URI=` in `.env`, replacing the username, password and cluster placeholders. Add the database name `farmconnect` before any query options if it is not already present.
4. Open the VS Code terminal in the project root and run:

```bash
npm install
npm run seed
npm run dev
```

5. Open `http://localhost:5000` in your browser. Check `http://localhost:5000/api/health`; it should report `database: "connected"`.

Do not double-click `index.html` or open it with a `file://` URL. Use the Express server so `/api/...` requests reach the backend.

## Test the API endpoints

- `GET http://localhost:5000/api/health`
- `GET http://localhost:5000/api/crops`
- `GET http://localhost:5000/api/crops/search?q=rice`
- `GET http://localhost:5000/api/owners`
- Submit the machinery request form in the website to test `POST /api/requests`.

For the AI assistant only, add your xAI API key to `XAI_API_KEY` in `.env`, then restart the server. Other API features do not require this key.

## Important safety/data notes

- `npm run seed` deletes and recreates the `crops` and `owners` collections. Run it only for initial setup or when you intentionally want to replace those collections. It does not delete machinery requests.
- Owner entries are demo/sample listings from the supplied frontend. Verify consent, names, phone numbers and rates before publishing.
- Your HTML references image files that were not included in the uploaded HTML. Copy the original image assets into `frontend/` with the exact filenames used in the HTML, otherwise those images may not appear.
- Never share your `.env` file, Atlas password, or xAI API key. Do not put secrets in frontend code.
- This is a development starter. Before public launch, add authentication and authorization for owner/admin operations, privacy controls for farmer contact details, backups, monitoring and production security settings.
