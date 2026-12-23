# Assignment 3 — Book Corner

Same reference site as Assignment 2, [Liberty Books](https://libertybooks.com/).
The store uses the shared Tailwind stylesheet and Assignment 2's Project Gutenberg covers.

Run `python3 -m http.server 8003 --bind 127.0.0.1` from the repository root.
Open http://127.0.0.1:8003/assignment-3/ so fetch can read products.json.

1. books.js fetches the catalogue. A product link passes its ID in the URL.
2. cart.js stores the cart in an array. sessionStorage keeps it across page changes in the same tab.
3. checkout.js uses filter to remove a book and reduce to add up the total.
   Two copies of Pride and Prejudice at Rs. 850 each should cost Rs. 1,700.
4. Try an invalid email and phone. Correct them using a sample email and a Pakistani
   mobile number like 03001234567 or +923001234567. A valid checkout clears the demo cart.

## Explaining the layout

Tailwind's flex turns the navigation list into a flex container. flex-col
stacks the links on phones. md:flex-row puts them side by side from tablet
width up. The Menu button toggles the open class. CSS media queries in
styles.css change the book grid from one column to two and then four.

## Explaining the cart

find checks whether the book is already in the cart. filter removes a book
by keeping the other IDs. reduce starts at zero and adds each line total.
The browser saves the array as JSON in sessionStorage between pages.
