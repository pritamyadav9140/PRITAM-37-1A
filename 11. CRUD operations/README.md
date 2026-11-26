# MongoDB Product CRUD

An Express REST API and browser UI for product records stored in MongoDB. Products have a name,
price, and description; MongoDB provides each record's ID.

## Setup

1. Install Node.js 20+ and MongoDB, or have a MongoDB Atlas connection string.
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` if your database is not the local default.
4. Run `npm start`.
5. Open [http://localhost:3000](http://localhost:3000).

Run `npm test` for route and validation tests. The tests use a small in-memory model double and
do not require a running MongoDB server.

## REST routes

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Read a product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Replace a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/health` | Check API status |

The web page uses these routes for client-side product listing, creation, updates, and deletion.
