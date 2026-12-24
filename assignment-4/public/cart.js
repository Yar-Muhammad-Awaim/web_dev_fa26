const message = document.querySelector("#message");
const cartKey = "cart4";
const priceFormatter = new Intl.NumberFormat("en-PK");

function formatPrice(amount) {
  return `Rs. ${priceFormatter.format(amount)}`;
}

// Restore the cart across page changes in the same tab.
function restoreCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let cart = restoreCart();

function updateCart() {
  sessionStorage.setItem(cartKey, JSON.stringify(cart));
  document.querySelector("#count").textContent = cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
}

function addBook(book, quantity) {
  const item = cart.find((entry) => entry.id === book.id);
  const updatedQuantity = (item?.quantity ?? 0) + quantity;
  if (!Number.isInteger(quantity) || quantity < 1 || updatedQuantity > 99) {
    message.textContent = "Choose between 1 and 99 copies per book.";
    return;
  }
  const line = { id: book.id, title: book.title, price: book.price, quantity: updatedQuantity };
  if (item) Object.assign(item, line);
  else cart.push(line);
  updateCart();
  message.textContent = `Added ${quantity} × ${book.title} to your cart.`;
}

const menuButton = document.querySelector("#menu-button");
const menu = document.querySelector("#main-menu");
menuButton.addEventListener("click", () => {
  menuButton.setAttribute("aria-expanded", menu.classList.toggle("open"));
});

updateCart();

async function showAccount() {
  const link = document.querySelector("#account");
  try {
    const response = await fetch("/api/session");
    if (!response.ok) throw new Error("Session unavailable");
    const session = await response.json();
    const prompt = document.querySelector("#checkout-account");
    if (prompt) prompt.hidden = session.loggedIn;
    if (!session.loggedIn) return;

    link.textContent = "Log out";
    link.href = "index.html";
    link.addEventListener("click", async (event) => {
      event.preventDefault();
      try {
        const logout = await fetch("/api/logout", { method: "POST" });
        if (!logout.ok) throw new Error("Logout unavailable");
        location.reload();
      } catch {
        message.textContent = "Could not log out. Please try again.";
      }
    });
  } catch {
    message.textContent = "Could not check your account. Please reload the page.";
  }
}

showAccount();
