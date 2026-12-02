// The sea that rolls across the page when moving between pages. It rises from the bottom of the screen, carries over
// the page change (Astro's ClientRouter), and rolls away from the top of the next page.
export {}; // a module, so its names stay its own

const still = matchMedia("(prefers-reduced-motion: reduce)");
const RECEDE = 1400; // ms for the sea to roll away after arriving

// A message in a bottle: glass, a wooden cork, and a note with a few lines of writing. Pale, like the foam.
const bottle = `<svg viewBox="0 0 60 140" fill="none">
<rect x="23" y="0" width="14" height="10" rx="2.5" fill="#b98452"/>
<path d="M25 9H35V30C35 42 52 48 52 68V122Q52 134 40 134H20Q8 134 8 122V68C8 48 25 42 25 30Z" fill="#d3ebf6" fill-opacity="0.3" stroke="#f6fcff" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M15 72V116" stroke="#fefefe" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
<rect x="19" y="66" width="22" height="44" rx="3" fill="#fefefe" transform="rotate(-6 30 88)"/>
<path d="M23 76H37M23 83H34M23 90H37M23 97H30" stroke="#2a6a88" stroke-width="1.6" stroke-linecap="round" opacity="0.55" transform="rotate(-6 30 88)"/>
</svg>`;

let arriving: HTMLElement | null = null; // the sea, while it travels into the next page

/** A band of sea in one colour, below the screen, with a bottle floating near its middle. */
export function buildSea(color: string): HTMLElement {
    const sea = document.createElement("div");
    Object.assign(sea.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100%",
        height: "calc(100vh + 240px)",
        zIndex: "10000",
        pointerEvents: "none",
        transform: "translateY(calc(100vh + 240px))",
    });
    // Where the bottle floats and how it leans: different every time, close to the middle of the screen.
    const x = (43 + Math.random() * 14).toFixed(1);
    const y = (46 + Math.random() * 8).toFixed(1);
    const tilt = ((Math.random() - 0.5) * 60).toFixed(1);
    // Wavy top edge (an SVG, so the crest is really drawn), then solid sea below it.
    sea.innerHTML =
        `<svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="position:absolute;top:0;left:0;width:100%;height:120px;display:block">` +
        `<path d="M0 60Q360 0 720 60T1440 60V120H0Z" fill="${color}"/></svg>` +
        `<div style="position:absolute;top:120px;left:0;right:0;bottom:0;background:${color}"></div>` +
        // While the next page loads: a message in a bottle, rocking on the sea in the middle of the screen.
        `<style>.sea-load{position:absolute;left:var(--x);top:calc(var(--y) * 1vh + 100px);width:min(3.5rem,11vw);translate:-50% -50%;animation:sea-rock 4.2s ease-in-out infinite;transform-origin:50% 90%}` +
        `.sea-load svg{display:block;width:100%;height:auto}` +
        `@keyframes sea-rock{0%{transform:translate(0,0) rotate(calc(var(--tilt) - 7deg))}30%{transform:translate(6px,-7px) rotate(calc(var(--tilt) + 5deg))}62%{transform:translate(-5px,4px) rotate(calc(var(--tilt) - 3deg))}100%{transform:translate(0,0) rotate(calc(var(--tilt) - 7deg))}}</style>` +
        `<div class="sea-load" style="--x:${x}%;--y:${y};--tilt:${tilt}deg">${bottle}</div>`;
    sea.dataset.color = color;
    document.body.append(sea);
    return sea;
}

/** Raises the sea from the bottom. It stops a little past the top, so the whole screen is covered. */
export function rise(sea: HTMLElement, duration: number, delay = 0): Animation {
    return sea.animate([{ transform: "translateY(calc(100vh + 240px))" }, { transform: "translateY(-100px)" }], {
        delay,
        duration,
        easing: "cubic-bezier(0.45, 0, 0.35, 1)",
        fill: "forwards",
    });
}

/** Hands the sea to the next page: it is moved into the new page on the swap, then rolls away there. */
export function carryOver(sea: HTMLElement) {
    arriving = sea;
}

// The sea stays on screen across the page change: it moves into the new page before the swap...
document.addEventListener("astro:before-swap", (event) => {
    if (arriving) event.newDocument.body.append(arriving);
});

// ...and once the new page is in place, it rolls away from the top of the screen.
document.addEventListener("astro:after-swap", () => {
    const sea = arriving;
    arriving = null;
    if (!sea) return;
    if (still.matches) return sea.remove();
    // The sea's lower edge is the one that shows here: a wave under the solid band, like the project pages.
    const solid = sea.querySelector<HTMLElement>("div");
    if (solid) solid.style.bottom = "120px";
    sea.insertAdjacentHTML(
        "beforeend",
        `<svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="position:absolute;bottom:0;left:0;width:100%;height:120px;display:block">` +
            `<path d="M0 0H1440V60Q1080 120 720 60T0 60Z" fill="${sea.dataset.color}"/></svg>`,
    );
    sea
        .animate([{ transform: "translateY(-100px)" }, { transform: "translateY(calc(-100vh - 250px))" }], {
            duration: RECEDE,
            easing: "cubic-bezier(0.45, 0, 0.3, 1)",
            fill: "forwards",
        })
        .finished.then(() => sea.remove());
});
