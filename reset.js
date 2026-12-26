const resetForm = document.getElementById("resetForm");
const message = document.getElementById("message");

async function checkLink() {
    // Opening a valid link logs the user in, which is what lets them set a new password.
    const { data: { session } } = await db.auth.getSession();

    if (linkParams.has("error_code") || !session) {
        message.textContent = "This reset link has expired or was already used.";
        document.getElementById("retry").hidden = false;
        return;
    }

    message.textContent = "";
    resetForm.hidden = false;
    resetForm.elements.password.focus();
}

resetForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    message.textContent = "";

    const button = resetForm.querySelector("[type=submit]");
    button.disabled = true;

    const { error } = await db.auth.updateUser({ password: resetForm.elements.password.value });

    if (error) {
        button.disabled = false;
        message.textContent = "Could not save the password: " + error.message;
        return;
    }

    // Log out any other device that was using the old password.
    await db.auth.signOut({ scope: "others" });
    window.location.href = "index.html";
});

checkLink();
