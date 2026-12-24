# Assignment 3 — Book Corner

Same reference site as Assignment 2, [Liberty Books](https://libertybooks.com/). The storefront uses the shared Tailwind stylesheet and the same Project Gutenberg covers.

From the repository root, run `python3 -m http.server 8003 --bind 127.0.0.1` and open http://127.0.0.1:8003/assignment-3/.

- Open the catalogue to search by title or author, filter by category, or sort the eight books loaded from `products.json`.
- Open a book to read its description and choose a quantity. The header count tracks total copies as you move between pages in the same tab.
- Change quantities or remove a book in the cart. Two copies of *Pride and Prejudice* at Rs. 850 each give a subtotal of Rs. 1,700.
- Try an invalid email and mobile number to see field-specific errors. Use a sample email and a number such as `03001234567` or `+923001234567` to complete the demo checkout.

`books.js` handles Fetch and catalogue rendering. `cart.js` manages the in-memory cart and session storage. `checkout.js` renders cart rows, computes totals, and validates delivery fields.
