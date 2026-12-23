# Local setup

With Node.js 22 or newer and MongoDB running locally, run `npm ci` then
`npm start` in this folder. Visit http://127.0.0.1:3000/.

The default database URL is `mongodb://127.0.0.1:27017/book_corner`.
Set MONGO_URL to use another database, including its name in the URL.
On startup an empty products collection is filled once from books.json.
Products, users and orders live in MongoDB. Passwords are hashed with bcrypt.
Sessions use Express's in-memory store for local coursework and expire
after an hour or on restart. A random secret is generated on startup unless
SESSION_SECRET is set. Keep credentials outside the repository.
