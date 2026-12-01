// "Back to surface": the browser's own smooth scroll is too quick over a page this long, so ease it over a few seconds.
export {}; // a module, so its names stay its own

const link = document.querySelector<HTMLAnchorElement>('.surface');
const still = matchMedia('(prefers-reduced-motion: reduce)');

link?.addEventListener('click', (event) => {
	if (still.matches) return; // plain jump to #top
	event.preventDefault();

	const html = document.documentElement;
	const from = scrollY;
	const duration = Math.min(3600, Math.max(800, from * 0.4)); // about 2500 px per second
	const start = performance.now();
	let frame = 0;

	// Any wheel or touch from the visitor takes over.
	const stop = () => {
		cancelAnimationFrame(frame);
		html.style.scrollBehavior = '';
		removeEventListener('wheel', stop);
		removeEventListener('touchstart', stop);
	};
	addEventListener('wheel', stop, { passive: true });
	addEventListener('touchstart', stop, { passive: true });

	html.style.scrollBehavior = 'auto'; // our frames, not the browser's smoothing
	const step = (now: number) => {
		const t = Math.min(1, (now - start) / duration);
		const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; // easeInOutCubic
		scrollTo(0, from * (1 - eased));
		if (t < 1) frame = requestAnimationFrame(step);
		else stop();
	};
	frame = requestAnimationFrame(step);
});
