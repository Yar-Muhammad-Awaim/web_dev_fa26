const form = document.querySelector("#auth");
const error = document.querySelector("#error");
const button = form.querySelector("button");
form.addEventListener("input", () => { error.textContent = ""; });
form.onsubmit = async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  error.textContent = "";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      }),
    });
    const result = await response.json();
    if (!response.ok) error.textContent = result.error;
    else if (cart.length > 0) location.href = "cart.html";
    else location.href = "index.html";
  } catch {
    error.textContent = "Cannot connect to the server.";
  } finally {
    button.disabled = false;
  }
};
