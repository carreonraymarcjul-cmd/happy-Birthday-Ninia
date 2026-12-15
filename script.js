
// OPEN THE BIRTHDAY MESSAGE
function openMessage() {

    document.getElementById("welcome")
        .classList.add("hidden");

    document.getElementById("birthday")
        .classList.remove("hidden");

    createHearts();

    window.scrollTo(0, 0);
}


// SHOW THE FINAL SURPRISE
function celebrate() {

    const finalMessage =
        document.getElementById("finalMessage");

    finalMessage.classList.remove("hidden");

    createHearts();

    // Create extra hearts for celebration
    for (let i = 0; i < 30; i++) {
        setTimeout(createHearts, i * 100);
    }
}


// CREATE FLOATING HEARTS
function createHearts() {

    const container =
        document.getElementById("hearts");

    const symbols = ["💗", "💕", "💖", "🎀", "🌸"];

    for (let i = 0; i < 8; i++) {

        const heart = document.createElement("span");

        heart.classList.add("heart");

        heart.innerHTML =
            symbols[Math.floor(Math.random() * symbols.length)];

        heart.style.left = Math.random() * 100 + "%";

        heart.style.fontSize =
            (15 + Math.random() * 20) + "px";

        heart.style.animationDuration =
            (3 + Math.random() * 3) + "s";

        container.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 6500);
    }
}
