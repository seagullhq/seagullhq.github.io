// "Back to the sea" on a project page: the sea rises over the page, then the home page comes in and the sea rolls away.
import { navigate } from "astro:transitions/client";
import { buildSea, carryOver, rise } from "./sea";

export {}; // a module, so its names stay its own

const still = matchMedia("(prefers-reduced-motion: reduce)");
const RISE = 1800; // ms for the sea to cover the page

document.addEventListener("astro:page-load", () => {
    const back = document.querySelector<HTMLAnchorElement>("a.back");
    if (!back) return;
    const href = back.href;
    back.addEventListener("click", (event) => {
        const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
        if (!plain || still.matches) return; // open normally
        event.preventDefault();
        const sea = buildSea("#2a6a88");
        rise(sea, RISE).finished.then(() => {
            carryOver(sea);
            navigate(href);
        });
    });
});
