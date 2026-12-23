# Assignment 4 — Book Corner

Same reference site as Assignment 2, [Liberty Books](https://libertybooks.com/).
The public folder builds on Assignment 3 and uses the shared Tailwind stylesheet.

Start MongoDB, then run `cd assignment-4/server`, `npm ci` and `npm start`
from the repository root. Open http://127.0.0.1:3000/.
See [server setup](server/README.md) for database settings.

## Walkthrough

1. Register with a sample email and password. Registration signs you in.
   Log out, then log in again to check the stored account.
2. Open a book and add two copies. Enter fictional delivery details and
   a Pakistani mobile number like 03001234567. Place the order.
3. Inspect the Network tab and the orders collection. The server gets
   prices from MongoDB and the user ID from the session.
4. A signed-out checkout returns 401 and opens login. Your cart stays in the
   tab. Re-enter delivery details after login.

| File | What to explain |
| --- | --- |
| books.js | GET /api/products lists books and GET /api/products/1 gets one book |
| cart.js | The cart array tracks quantities and GET /api/session checks login |
| account.js | POST /api/auth/register and POST /api/auth/login send account details |
| checkout.js | map selects IDs and quantities for POST /api/orders |
| server.js | Middleware checks login, then the order route validates items and computes the total |

## Explaining the layout

Tailwind's flex turns the navigation list into a flex container. flex-col
stacks the links on phones. md:flex-row puts them side by side from tablet
width up. The Menu button toggles the open class. CSS media queries in
styles.css change the book grid from one column to two and then four.

## Explaining the cart

find checks whether the book is already in the cart. filter removes a book
by keeping the other IDs. reduce starts at zero and adds each line total.
The browser saves the array as JSON in sessionStorage between pages.
