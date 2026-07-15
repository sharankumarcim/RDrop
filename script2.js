console.log("RDrop Website Loaded Successfully")console.log("Welcome to RDrop");

// Service cards hover effect
const cards = document.querySelectorAll(".card");

cards.forEach(card => {
    card.addEventListener("mouseenter", () => {
        card.style.boxShadow = "0 0 20px #00d9ff";
    });

    card.addEventListener("mouseleave", () => {
        card.style.boxShadow = "none";
    });
});