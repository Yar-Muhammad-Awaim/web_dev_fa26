# Local setup

Run MongoDB locally and use Node.js 22 or newer. From this folder, run `npm ci` and `npm start`. Open http://127.0.0.1:3000/.

- `MONGO_URL` defaults to `mongodb://127.0.0.1:27017/book_corner`. Include a database name if you supply a different URL.
- `PORT` defaults to `3000`.
- `SESSION_SECRET` is optional for local use. The server generates a new secret at startup when the environment variable is absent.

The server inserts missing seed books from `books.json` and fills in descriptions for existing seed records that lack them. The models in `models.js` handle MongoDB access through Mongoose. Passwords use bcrypt hashes. Login sessions use the Express process's session store and expire after one hour or on restart.

Express starts listening after Mongoose connects, initializes the models, and seeds the catalogue. Press Ctrl+C to stop accepting requests and close the database connection after active requests finish.

| Method and path | Purpose |
| --- | --- |
| `GET /api/products` | List the catalogue |
| `GET /api/products/:id` | Get a single book |
| `POST /api/auth/register` | Create an account and start a session |
| `POST /api/auth/login` | Start a session for an existing account |
| `GET /api/session` | Check whether the browser is signed in |
| `POST /api/logout` | End the browser session |
| `POST /api/orders` | Create an order for the signed-in account |
