const loginForm = document.getElementById("loginForm");
const errorMsg = document.getElementById("error-msg");

loginForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    errorMsg.textContent = "";

    const button = loginForm.querySelector("button");
    button.disabled = true;

    const { error } = await db.auth.signInWithPassword({
        email: loginForm.elements.email.value.trim(),
        password: loginForm.elements.password.value
    });

    button.disabled = false;

    if (error) {
        errorMsg.textContent = "❌ " + error.message;
    } else {
        window.location.href = "index.html";
    }
});
