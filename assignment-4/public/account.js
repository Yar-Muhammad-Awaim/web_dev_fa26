const form = document.querySelector("#auth");
const error = document.querySelector("#error");
form.onsubmit = async (event) => {
  event.preventDefault();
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
  }
};
