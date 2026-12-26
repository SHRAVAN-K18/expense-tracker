const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");

signupForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    message.textContent = "";

    const button = signupForm.querySelector("button");
    button.disabled = true;

    const { data, error } = await db.auth.signUp({
        email: signupForm.elements.email.value.trim(),
        password: signupForm.elements.password.value,
        options: {
            data: { username: signupForm.elements.username.value.trim() },
            emailRedirectTo: new URL("index.html", window.location.href).href
        }
    });

    button.disabled = false;

    if (error) {
        message.textContent = "❌ " + error.message;
    } else if (data.session) {
        // Email confirmation is off, so the user is already logged in.
        window.location.href = "index.html";
    } else {
        signupForm.reset();
        message.textContent = "✅ Check your email to confirm your account, then log in.";
    }
});
