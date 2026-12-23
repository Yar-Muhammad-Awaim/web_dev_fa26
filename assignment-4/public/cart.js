const message = document.querySelector("#message");
// Restore the cart when the reader changes pages in this tab.
let cart = JSON.parse(sessionStorage.getItem("cart4") || "[]");
function updateCart() {
  sessionStorage.setItem("cart4", JSON.stringify(cart));
  document.querySelector("#count").textContent = cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
}
updateCart();

function addBook(book, quantity) {
  const item = cart.find((item) => item.id === book.id);
  if (item && item.quantity + quantity > 99) {
    message.textContent = "Limit of 99 copies per book.";
    return;
  }
  if (item) {
    item.quantity += quantity;
  } else {
    cart.push({ id: book.id, title: book.title, price: book.price, quantity: quantity });
  }
  updateCart();
  message.textContent = book.title + " added to your cart.";
}
async function showAccount() {
  const link = document.querySelector("#account");
  const response = await fetch("/api/session");
  const session = await response.json();
  if (session.loggedIn) {
    link.textContent = "Log out";
    link.onclick = async (event) => {
      event.preventDefault();
      await fetch("/api/logout", { method: "POST" });
      location.href = "index.html";
    };
  }
}
showAccount();

const menuButton = document.querySelector("#menu-button");
const menu = document.querySelector("#main-menu");
menuButton.onclick = function () {
  menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", menu.classList.contains("open"));
};
