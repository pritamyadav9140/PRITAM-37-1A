# Campus Routes

A small Express application demonstrating server-rendered pages with EJS templates, GET routes,
POST form handlers, validation, and a health endpoint.

## Run locally

1. Install Node.js 20 or newer.
2. From this folder, run `npm install`.
3. Run `npm start`.
4. Open [http://localhost:3000](http://localhost:3000).

Run `npm test` to execute the route and form tests. For automatic restarts during development, use
`npm run dev`.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Home page and example program cards |
| GET | `/about` | About page |
| GET | `/programs` | Program directory |
| GET | `/contact` | Contact form |
| POST | `/contact` | Validates and responds to a contact form submission |
| GET | `/feedback` | Feedback form |
| POST | `/feedback` | Validates and responds to feedback |
| POST | `/newsletter` | Validates and responds to a newsletter signup |
| GET | `/api/health` | JSON health status |

Contact, feedback, and newsletter submissions are validated and rendered as confirmation pages;
this demo does not persist form submissions to a database.
