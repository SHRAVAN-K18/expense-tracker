// Light/dark switch. Loaded in <head> so a saved dark theme applies before the page is drawn.
(function() {
    const root = document.documentElement;
    const isDark = () => root.dataset.theme === "dark";

    // Browsers that block storage still get a working switch; it just isn't remembered.
    try {
        if (localStorage.getItem("theme") === "dark") root.dataset.theme = "dark";
    } catch {}

    document.addEventListener("DOMContentLoaded", function() {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "small theme-toggle";
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
            <path class="moon" d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>
            <path class="sun" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>
        </svg>`;

        const label = () => {
            const text = isDark() ? "Switch to light mode" : "Switch to dark mode";
            button.setAttribute("aria-label", text);
            button.title = text;
        };

        button.addEventListener("click", function() {
            root.dataset.theme = isDark() ? "light" : "dark";
            try {
                localStorage.setItem("theme", root.dataset.theme);
            } catch {}
            label();
        });

        label();
        const logout = document.getElementById("logout");
        if (logout) {
            logout.before(button);
        } else {
            button.classList.add("corner");
            document.body.prepend(button);
        }
    });
})();
