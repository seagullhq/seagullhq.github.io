// Cards that have a page of their own: tilt, then zoom into the card's white until it fills the screen, then go there.
export {}; // a module, so its names stay its own

const still = matchMedia("(prefers-reduced-motion: reduce)");
const TILT = 320; // ms before the zoom starts
const TOTAL = 1100; // ms until we leave the page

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

    // Cards on the left tilt the other way from those on the right, as if both turned towards the middle.
    const side = rect.left + rect.width / 2 < innerWidth / 2 ? -1 : 1;

    // Zoom towards an empty, white corner of the card, so the text flies out of the way.
    const [ox, oy] = [rect.width * (side < 0 ? 0.15 : 0.85), rect.height * 0.2];
    // Enough to put the card's edges well past the screen's: the corners are rounded, and zoomed ten times a 24px
    // radius becomes an arc of 240px, which would leave a corner of the page behind it uncovered.
    const scale =
        Math.max(
            innerWidth / 2 / Math.min(ox, rect.width - ox),
            innerHeight / 2 / Math.min(oy, rect.height - oy),
        ) * 1.6;
    // Where the card is moved so that point ends up in the middle of the screen.
    const tx = innerWidth / 2 - (rect.left + rect.width / 2) - scale * (ox - rect.width / 2);
    const ty = innerHeight / 2 - (rect.top + rect.height / 2) - scale * (oy - rect.height / 2);

    const tilt = `perspective(900px) rotateX(9deg) rotateY(${-13 * side}deg) scale(1.04)`;
    const animation = clone.animate(
        [
            { transform: "perspective(900px) rotateX(0) rotateY(0)", easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" },
            { transform: tilt, offset: TILT / TOTAL, easing: "cubic-bezier(0.65, 0, 0.9, 0.45)" },
            { transform: `perspective(900px) translate(${tx}px, ${ty}px) scale(${scale})` },
        ],
        { duration: TOTAL, fill: "forwards" },
    );

    // The text stays readable while the card tilts, then fades as the zoom speeds up: blown up ten times it would only be a blur.
    for (const part of clone.children) {
        part.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 560,
            delay: TILT,
            easing: "cubic-bezier(0.4, 0, 1, 1)",
            fill: "forwards",
        });
    }

    animation.finished.then(() => location.assign(card.href));

    // Coming back (back button, restored from memory): put the card back as it was.
    addEventListener(
        "pageshow",
        (event) => {
            if (!event.persisted) return;
            clone.remove();
            card.style.visibility = "";
            busy = false;
        },
        { once: true },
    );
}

for (const card of document.querySelectorAll<HTMLAnchorElement>("a[data-zoom]")) {
    card.addEventListener("click", (event) => {
        const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
        if (!plain || still.matches || busy) return; // open normally
        event.preventDefault();
        busy = true;
        open(card);
    });
}
