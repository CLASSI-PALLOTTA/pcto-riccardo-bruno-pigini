// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// src/scripts/nav.js
function initNav() {
	const header = document.querySelector("[data-header]");
	if (!header) return;
	const page = document.body.dataset.page;
	document.querySelectorAll("[data-nav-link], [data-footer-link]").forEach((link) => {
		if ((link.dataset.navLink ?? link.dataset.footerLink) === page) link.setAttribute("aria-current", "page");
	});
	const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
	onScroll();
	window.addEventListener("scroll", onScroll, { passive: true });
	const toggle = header.querySelector("[data-nav-toggle]");
	if (!toggle) return;
	const label = toggle.querySelector(".sr-only");
	const setOpen = (open) => {
		header.classList.toggle("is-open", open);
		document.body.classList.toggle("menu-open", open);
		toggle.setAttribute("aria-expanded", String(open));
		if (label) label.textContent = open ? "Chiudi il menu" : "Apri il menu";
	};
	toggle.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));
	header.querySelectorAll("[data-nav-link]").forEach((link) => {
		link.addEventListener("click", () => setOpen(false));
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && header.classList.contains("is-open")) {
			setOpen(false);
			toggle.focus();
		}
	});
	window.matchMedia("(max-width: 900px)").addEventListener("change", (e) => {
		if (!e.matches) setOpen(false);
	});
}
// src/scripts/motion.js
var prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var hasFinePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// src/scripts/reveal.js
/**
* Animazioni d'ingresso allo scorrimento.
* - data-reveal              → l'elemento compare quando entra nello schermo
* - data-reveal="scale"      → variante con leggero zoom
* - data-reveal-delay="120"  → ritardo in millisecondi
* - data-reveal-group        → i figli [data-reveal] compaiono in sequenza
*/
function initReveal() {
	const items = document.querySelectorAll("[data-reveal]");
	if (!items.length) return;
	document.querySelectorAll("[data-reveal-group]").forEach((group) => {
		group.querySelectorAll("[data-reveal]").forEach((el, i) => {
			el.style.setProperty("--reveal-delay", `${i * 90}ms`);
		});
	});
	items.forEach((el) => {
		if (el.dataset.revealDelay) el.style.setProperty("--reveal-delay", `${el.dataset.revealDelay}ms`);
	});
	if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
		items.forEach((el) => el.classList.add("is-visible"));
		return;
	}
	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			}
		});
	}, {
		rootMargin: "0px 0px -8% 0px",
		threshold: .12
	});
	items.forEach((el) => observer.observe(el));
}
// src/scripts/tilt.js
/**
* Inclinazione 3D delle card al passaggio del mouse.
* Uso: <a class="card" data-tilt> (oppure data-tilt="12" per l'intensità in gradi).
* Disattivata su touch e con "riduci movimento".
*/
function initTilt() {
	if (!hasFinePointer() || prefersReducedMotion()) return;
	document.querySelectorAll("[data-tilt]").forEach((el) => {
		const max = Number(el.dataset.tilt) || 5;
		el.addEventListener("pointermove", (e) => {
			const rect = el.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;
			el.style.setProperty("--ry", `${(x - .5) * max}deg`);
			el.style.setProperty("--rx", `${(.5 - y) * max}deg`);
			el.style.setProperty("--mx", `${x * 100}%`);
			el.style.setProperty("--my", `${y * 100}%`);
		});
		el.addEventListener("pointerleave", () => {
			el.style.setProperty("--rx", "0deg");
			el.style.setProperty("--ry", "0deg");
		});
	});
}
// src/scripts/parallax.js
/**
* La scena 3D della hero ruota leggermente seguendo il mouse.
* Movimento ammorbidito con requestAnimationFrame; si ferma quando è a riposo.
*/
function initParallax() {
	const scene = document.querySelector("[data-parallax]");
	if (!scene || !hasFinePointer() || prefersReducedMotion()) return;
	const MAX_X = 14;
	const MAX_Y = 10;
	let target = {
		x: 0,
		y: 0
	};
	let current = {
		x: 0,
		y: 0
	};
	let frame = null;
	const tick = () => {
		current.x += (target.x - current.x) * .08;
		current.y += (target.y - current.y) * .08;
		scene.style.setProperty("--px", `${current.x * MAX_X}deg`);
		scene.style.setProperty("--py", `${-current.y * MAX_Y}deg`);
		frame = Math.abs(target.x - current.x) > .001 || Math.abs(target.y - current.y) > .001 ? requestAnimationFrame(tick) : null;
	};
	window.addEventListener("pointermove", (e) => {
		target.x = (e.clientX / window.innerWidth - .5) * 2;
		target.y = (e.clientY / window.innerHeight - .5) * 2;
		if (!frame) frame = requestAnimationFrame(tick);
	}, { passive: true });
}
// src/scripts/gallery.js
/**
* Galleria di immagini con visualizzazione ingrandita.
* Uso: un contenitore [data-gallery] con link <a href="immagine-grande.jpg"><img alt="…"></a>.
* Senza JavaScript i link aprono semplicemente l'immagine.
* Comandi: frecce sinistra/destra per scorrere, Esc o clic sullo sfondo per chiudere.
*/
function initGallery() {
	const galleries = document.querySelectorAll("[data-gallery]");
	if (!galleries.length || typeof HTMLDialogElement !== "function") return;
	const dialog = document.createElement("dialog");
	dialog.className = "lightbox";
	dialog.setAttribute("aria-label", "Immagine ingrandita");
	dialog.innerHTML = `
    <figure class="lightbox__figure">
      <img class="lightbox__img" alt="" />
      <figcaption class="lightbox__caption"></figcaption>
    </figure>
    <button class="lightbox__btn lightbox__close" type="button" aria-label="Chiudi">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <button class="lightbox__btn lightbox__prev" type="button" aria-label="Immagine precedente">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <button class="lightbox__btn lightbox__next" type="button" aria-label="Immagine successiva">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>`;
	document.body.append(dialog);
	const img = dialog.querySelector(".lightbox__img");
	const caption = dialog.querySelector(".lightbox__caption");
	let items = [];
	let index = 0;
	const show = (i) => {
		index = (i + items.length) % items.length;
		const link = items[index];
		const thumb = link.querySelector("img");
		img.src = link.href;
		img.alt = thumb?.alt ?? "";
		caption.textContent = link.dataset.caption || thumb?.alt || "";
	};
	galleries.forEach((gallery) => {
		const links = [...gallery.querySelectorAll("a[href]")];
		links.forEach((link, i) => {
			link.addEventListener("click", (e) => {
				e.preventDefault();
				items = links;
				dialog.classList.toggle("lightbox--single", links.length < 2);
				show(i);
				dialog.showModal();
			});
		});
	});
	dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());
	dialog.querySelector(".lightbox__prev").addEventListener("click", () => show(index - 1));
	dialog.querySelector(".lightbox__next").addEventListener("click", () => show(index + 1));
	let startX = null;
	let swiped = false;
	dialog.addEventListener("pointerdown", (e) => {
		startX = e.pointerType === "mouse" ? null : e.clientX;
		swiped = false;
	});
	dialog.addEventListener("pointerup", (e) => {
		if (startX === null || items.length < 2) return;
		const dx = e.clientX - startX;
		startX = null;
		if (Math.abs(dx) > 50) {
			swiped = true;
			show(dx < 0 ? index + 1 : index - 1);
		}
	});
	dialog.addEventListener("click", (e) => {
		if (swiped) {
			swiped = false;
			return;
		}
		if (e.target === dialog) dialog.close();
	});
	dialog.addEventListener("keydown", (e) => {
		if (items.length < 2) return;
		if (e.key === "ArrowLeft") show(index - 1);
		if (e.key === "ArrowRight") show(index + 1);
	});
	dialog.addEventListener("close", () => img.removeAttribute("src"));
}
// src/scripts/theme.js
var STORAGE_KEY = "tema";
var THEME_COLORS = {
	light: "#f8f9fb",
	dark: "#0c0e13"
};
var root = document.documentElement;
var current = () => root.dataset.theme === "dark" ? "dark" : "light";
function save(theme) {
	try {
		localStorage.setItem(STORAGE_KEY, theme === "dark" ? "scuro" : "chiaro");
	} catch {}
}
function apply(theme, buttons) {
	root.classList.add("theme-switching");
	if (theme === "dark") root.dataset.theme = "dark";
	else delete root.dataset.theme;
	document.querySelector("meta[name=\"theme-color\"]")?.setAttribute("content", THEME_COLORS[theme]);
	buttons.forEach((button) => {
		button.setAttribute("aria-pressed", String(theme === "dark"));
		button.title = theme === "dark" ? "Passa alla modalità chiara" : "Passa alla modalità scura";
	});
	requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}
function initTheme() {
	const buttons = [...document.querySelectorAll("[data-theme-toggle]")];
	apply(current(), buttons);
	buttons.forEach((button) => button.addEventListener("click", () => {
		const next = current() === "dark" ? "light" : "dark";
		apply(next, buttons);
		save(next);
	}));
	window.addEventListener("storage", (e) => {
		if (e.key === STORAGE_KEY) apply(e.newValue === "scuro" ? "dark" : "light", buttons);
	});
}
// src/main.js
initTheme();
initNav();
initReveal();
initTilt();
initParallax();
initGallery();
document.querySelectorAll("[data-year]").forEach((el) => {
	el.textContent = String((/* @__PURE__ */ new Date()).getFullYear());
});
