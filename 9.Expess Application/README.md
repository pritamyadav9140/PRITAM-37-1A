# Express Product CRUD

A small Express application with a browser-based product catalog and a JSON REST API. Products
have a name, numeric price, and description. The included sample data is held in memory and resets
when the server restarts.

## Run locally

1. Install Node.js 20 or newer.
2. From this folder, run `npm install`.
3. Run `npm start`.
4. Open [http://localhost:3000](http://localhost:3000).

Run `npm test` for the API tests. Use `npm run dev` to restart the server automatically while
developing.

## REST routes

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/products` | List all products |
| GET | `/api/products/:id` | Read one product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Replace a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/health` | Check server health |

Create and update requests use JSON with all three product fields:

```json
{
  "name": "Desk Lamp",
  "price": 35.5,
  "description": "A compact lamp for a reading desk."
}
```
