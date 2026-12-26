// Eye button inside the password field on the login and sign-up pages.
(function() {
    const input = document.getElementById("password");
    const button = document.getElementById("toggle-password");

    button.addEventListener("click", function() {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.classList.toggle("showing", show); // draws a line through the eye
        button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
})();
