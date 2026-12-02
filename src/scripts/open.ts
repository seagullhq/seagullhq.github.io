// Cards that have a page of their own: the card lifts, then sinks into the water and the sea rises over the page.
// The page then changes without a reload (Astro's ClientRouter); the sea carries on over the new page (see sea.ts).
import { navigate } from "astro:transitions/client";
import { buildSea, carryOver, rise } from "./sea";

export {}; // a module, so its names stay its own

const still = matchMedia("(prefers-reduced-motion: reduce)");
const TOTAL = 2200; // ms until we leave the page

let busy = false;

function open(card: HTMLAnchorElement) {
    const rect = card.getBoundingClientRect();
    const clone = card.cloneNode(true) as HTMLAnchorElement;

    // A copy of the card, fixed on top of everything, in exactly the same place.
    clone.removeAttribute("href");
    clone.removeAttribute("data-zoom");
    clone.setAttribute("aria-hidden", "true");
    clone.classList.add("card-zoom");
    Object.assign(clone.style, {
        position: "fixed",
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        margin: "0",
        zIndex: "9999",
        pointerEvents: "none",
    });
    document.body.append(clone);
    card.style.visibility = "hidden";

    // The colour of the level below the card (the one it sinks into), so the sea matches what is under it.
    let below = card.closest<HTMLElement>(".level")?.nextElementSibling ?? null;
    while (below && !below.classList.contains("level")) below = below.nextElementSibling;
    const own = card.closest<HTMLElement>(".level") ?? card;
    const color = getComputedStyle(below ?? own).getPropertyValue("--c").trim() || "#2a6a88";
    const sea = buildSea(color);

    // Lift a little, then sink, turning as it goes under.
    // Start from the card's own resting angle (--rot from the layout), so there's no jump.
    const rest = parseFloat(card.style.getPropertyValue("--rot")) || 0;
    clone.style.rotate = "none";
    const sink = innerHeight * 0.8;
    const animation = clone.animate(
        [
            { transform: `rotate(${rest}deg)`, opacity: 1, filter: "blur(0)" },
            { transform: `translateY(-14px) rotate(${rest - 1.5}deg)`, opacity: 1, filter: "blur(0)", offset: 0.22 },
            { transform: `translateY(${sink}px) rotate(${rest + 7}deg)`, opacity: 0, filter: "blur(6px)" },
        ],
        { duration: TOTAL, easing: "cubic-bezier(0.5, 0, 0.7, 1)", fill: "forwards" },
    );
    // It starts only after the card has sunk on its own for a while, so the card's own motion can be seen.
    rise(sea, TOTAL * 0.6, TOTAL * 0.3);

    animation.finished.then(() => {
        sessionStorage.setItem("home-scroll", String(scrollY)); // where the home page should come back to
        carryOver(sea);
        navigate(card.href);
    });
}

// Every page swap brings new cards, so the listeners are attached again each time.
document.addEventListener("astro:page-load", () => {
    busy = false;
    for (const card of document.querySelectorAll<HTMLAnchorElement>("a[data-zoom]")) {
        card.addEventListener("click", (event) => {
            const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
            if (!plain || still.matches || busy) return; // open normally
            event.preventDefault();
            busy = true;
            open(card);
        });
    }
});

// Coming back to the home page (from a card, or from "Back to the sea"): scroll to where the cards were left.
document.addEventListener("astro:after-swap", () => {
    if (location.pathname !== "/") return; // only the home page; the project page keeps the value for the way back
    const y = sessionStorage.getItem("home-scroll");
    if (y === null) return;
    sessionStorage.removeItem("home-scroll");
    scrollTo(0, Number(y));
});
