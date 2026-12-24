# Assignment 4 — Book Corner

Same reference site as Assignment 2, [Liberty Books](https://libertybooks.com/). The storefront builds on Assignment 3 and gets its catalogue from the Express API.

Start MongoDB. From `assignment-4/server`, run `npm ci` and `npm start`, then open http://127.0.0.1:3000/. See the [server setup](server/README.md) for database settings.

1. Register with a sample email and password, then log out and log back in.
2. Add books, change quantities and enter fictional delivery details. A mobile number such as `03001234567` passes validation.
3. Submit the order and copy the order reference from the confirmation. In the browser Network tab, the order request returns HTTP 201. MongoDB stores the order with the signed-in account ID and prices taken from the database.
4. Try ordering signed out. The API returns HTTP 401, and the cart provides a login link and retains the selected books.

The frontend scripts are grouped by purpose in `public/`. The Express routes and startup code live in `server/server.js`.
