# Product Data API

An Express server that serves product data as JSON and a browser frontend that renders the catalog
client-side. Each product has an `id`, `name`, `price`, and `rating`. New products are sent to the
API with a POST request.

## Run locally

1. Install Node.js 20 or newer.
2. From this folder, run `npm install`.
3. Run `npm start`.
4. Open [http://localhost:3000](http://localhost:3000).

Run `npm test` for API tests. Use `npm run dev` to restart the server automatically while
developing.

## API routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/products` | Return all products |
| GET | `/api/products/:id` | Return one product |
| POST | `/api/products` | Validate and add a product |
| GET | `/api/health` | Check server health |

Example POST body:

```json
{
  "name": "Reading Light",
  "price": 31.25,
  "rating": 4.7
}
```

The sample catalog is held in memory and resets when the server restarts.
