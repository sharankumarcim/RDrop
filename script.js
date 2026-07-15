"use strict";

const header = document.getElementById("header");
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
const backToTop = document.getElementById("backToTop");
const currentYear = document.getElementById("currentYear");
const cursorGlow = document.querySelector(".cursor-glow");

const navLinks = Array.from(
    document.querySelectorAll(".navigation a[href^='#']")
);

const sections = Array.from(
    document.querySelectorAll("main section[id]")
);

/**
 * Update the current copyright year.
 */
if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
}

/**
 * Header background after scrolling.
 */
function updateHeader() {
    if (!header) {
        return;
    }

    header.classList.toggle("scrolled", window.scrollY > 40);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/**
 * Mobile menu.
 */
function closeMobileMenu() {
    if (!menuToggle || !navigation) {
        return;
    }

    menuToggle.classList.remove("active");
    navigation.classList.remove("active");
    document.body.classList.remove("menu-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("active");

        menuToggle.classList.toggle("active", isOpen);
        document.body.classList.toggle("menu-open", isOpen);

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });
}

navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("click", (event) => {
    if (!navigation || !menuToggle) {
        return;
    }

    const target = event.target;

    if (!(target instanceof Node)) {
        return;
    }

    const clickedOutside =
        !navigation.contains(target) &&
        !menuToggle.contains(target);

    if (clickedOutside) {
        closeMobileMenu();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 820) {
        closeMobileMenu();
    }
});

/**
 * Mouse-follow glow.
 */
let glowAnimationFrame = null;

document.addEventListener("mousemove", (event) => {
    const mouseXPercentage =
        (event.clientX / window.innerWidth) * 100;

    const mouseYPercentage =
        (event.clientY / window.innerHeight) * 100;

    document.body.style.setProperty(
        "--mouse-x",
        `${mouseXPercentage}%`
    );

    document.body.style.setProperty(
        "--mouse-y",
        `${mouseYPercentage}%`
    );

    if (!cursorGlow) {
        return;
    }

    if (glowAnimationFrame !== null) {
        cancelAnimationFrame(glowAnimationFrame);
    }

    glowAnimationFrame = requestAnimationFrame(() => {
        cursorGlow.style.opacity = "1";
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
    });
});

document.addEventListener("mouseleave", () => {
    if (cursorGlow) {
        cursorGlow.style.opacity = "0";
    }
});

/**
 * Mouse interaction inside service cards.
 */
const serviceCards = document.querySelectorAll(".service-card");

serviceCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
        const cardElement = event.currentTarget;

        if (!(cardElement instanceof HTMLElement)) {
            return;
        }

        const bounds = cardElement.getBoundingClientRect();

        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;

        cardElement.style.setProperty("--card-x", `${x}px`);
        cardElement.style.setProperty("--card-y", `${y}px`);
    });

    card.addEventListener("mouseleave", (event) => {
        const cardElement = event.currentTarget;

        if (!(cardElement instanceof HTMLElement)) {
            return;
        }

        cardElement.style.setProperty("--card-x", "50%");
        cardElement.style.setProperty("--card-y", "50%");
    });
});

/**
 * Scroll reveal animation.
 */
const revealElements = document.querySelectorAll(".reveal");

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if (prefersReducedMotion) {
    revealElements.forEach((element) => {
        element.classList.add("visible");
    });
} else {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.14,
            rootMargin: "0px 0px -45px 0px"
        }
    );

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });
}

/**
 * Animated statistics.
 */
const counters = document.querySelectorAll("[data-count]");

function animateCounter(counter) {
    const targetValue = Number(counter.dataset.count);

    if (!Number.isFinite(targetValue)) {
        return;
    }

    const duration = 1300;
    const startTime = performance.now();

    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easedProgress =
            1 - Math.pow(1 - progress, 3);

        counter.textContent = String(
            Math.floor(targetValue * easedProgress)
        );

        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            counter.textContent = String(targetValue);
        }
    }

    requestAnimationFrame(updateCounter);
}

const counterObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            animateCounter(entry.target);
            observer.unobserve(entry.target);
        });
    },
    {
        threshold: 0.6
    }
);

counters.forEach((counter) => {
    counterObserver.observe(counter);
});

/**
 * Update active navigation item while scrolling.
 */
function updateActiveNavigation() {
    const scrollPosition = window.scrollY + 180;

    let activeSectionId = "home";

    sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (
            scrollPosition >= sectionTop &&
            scrollPosition < sectionBottom
        ) {
            activeSectionId = section.id;
        }
    });

    navLinks.forEach((link) => {
        const targetId = link.getAttribute("href");

        link.classList.toggle(
            "active",
            targetId === `#${activeSectionId}`
        );
    });
}

window.addEventListener(
    "scroll",
    updateActiveNavigation,
    { passive: true }
);

updateActiveNavigation();

/**
 * Smooth back-to-top action.
 */
if (backToTop) {
    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth"
        });
    });
}

/**
 * Subtle hero card movement based on mouse position.
 */
const hero = document.querySelector(".hero");
const heroVisual = document.querySelector(".hero-visual");

if (
    hero &&
    heroVisual &&
    !prefersReducedMotion &&
    window.matchMedia("(pointer: fine)").matches
) {
    hero.addEventListener("mousemove", (event) => {
        const bounds = hero.getBoundingClientRect();

        const relativeX =
            (event.clientX - bounds.left) / bounds.width - 0.5;

        const relativeY =
            (event.clientY - bounds.top) / bounds.height - 0.5;

        heroVisual.style.transform = `
            perspective(900px)
            rotateY(${relativeX * 5}deg)
            rotateX(${relativeY * -5}deg)
            translate3d(${relativeX * 8}px, ${relativeY * 8}px, 0)
        `;
    });

    hero.addEventListener("mouseleave", () => {
        heroVisual.style.transform =
            "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
}