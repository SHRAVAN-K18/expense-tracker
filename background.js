// Small outline symbols that drift down behind the page. Purely decorative.
(function() {
    const symbols = [
        '<path d="M12 3v18M16.5 7.5C16 6 14.300 5.300 12 5.300c-2.600 0-4.500 1.200-4.500 3.200 0 4.500 9.300 2.300 9.300 7 0 2-2 3.200-4.800 3.200-2.600 0-4.400-.9-4.900-2.700"/>', // dollar
        '<path d="M7 4h10M7 8.500h10M7 4h3.500a4.500 4.500 0 0 1 0 9H7l7.500 7.500"/>', // rupee
        '<path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M17 21v-7M17 14c-2.500 0-3-2-3-5s1-6 3-6z"/>', // fork and knife
        '<path d="M5 4h14v13H5zM5 11h14M7 17v3M17 17v3M8 14h.01M16 14h.01"/>', // bus
        '<path d="M5 8h14l1 13H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>', // shopping bag
        '<path d="M6 3v18l2-1.500 2 1.500 2-1.500 2 1.500 2-1.500 2 1.500V3zM9 8h6M9 12h6"/>', // bill
        '<path d="M12 20C5 15 3.500 12 3.500 9A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 20.500 9c0 3-1.500 6-8.500 11z"/>', // heart
        '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10"/>' // ticket
    ];

    const layer = document.createElement("div");
    layer.className = "drift";
    layer.setAttribute("aria-hidden", "true");

    const count = Math.max(12, Math.min(32, Math.round(window.innerWidth / 45)));
    const random = (min, max) => min + Math.random() * (max - min);

    for (let i = 0; i < count; i++) {
        const item = document.createElement("span");
        const duration = random(28, 50);
        const size = random(16, 26);

        item.innerHTML = `<svg viewBox="0 0 24 24">${symbols[i % symbols.length]}</svg>`;
        // One symbol per column, so they never bunch up on one side.
        item.style.left = (i + random(0.1, 0.9)) / count * 100 + "%";
        item.style.width = item.style.height = size + "px";
        item.style.animationDuration = duration + "s";
        // A negative delay starts each one part-way down, so the page is never empty.
        item.style.animationDelay = -random(0, duration) + "s";
        item.style.setProperty("--tilt", random(-25, 25) + "deg");
        layer.append(item);
    }

    document.body.prepend(layer);
})();
