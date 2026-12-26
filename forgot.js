const forgotForm = document.getElementById("forgotForm");
const message = document.getElementById("message");

forgotForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    message.textContent = "";

    const button = forgotForm.querySelector("[type=submit]");
    button.disabled = true;

    const { error } = await db.auth.resetPasswordForEmail(forgotForm.elements.email.value.trim(), {
        redirectTo: new URL("reset.html", window.location.href).href
    });

    button.disabled = false;

    // Don't reveal whether the email has an account.
    message.textContent = error
        ? "Could not send the email: " + error.message
        : "If that email has an account, a reset link is on its way. Check your spam folder too.";
});
