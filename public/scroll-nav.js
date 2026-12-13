const nav = document.querySelector('nav[aria-label="Primary"]');
const floors = [...nav.querySelectorAll('a[href*="#"]')].map((link) => ({
  link,
  section: document.getElementById(link.getAttribute("href").split("#")[1]),
}));
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
document.documentElement.classList.add("elevator-enabled");
let pending = false;
let current;

function updateFloors() {
  pending = false;
  const height = window.innerHeight;
  const aspect = window.innerWidth / height;
  const zoom = Math.max(3, 3.8 * aspect, 3 / aspect);

  // The next landing takes over one viewport early, inside the shared cabin.
  const tops = floors.map(({ section }) => section.getBoundingClientRect().top / height);
  let active = 0;
  tops.forEach((top, index) => {
    if (top <= (motion.matches ? 1 : 0.45)) active = index;
  });

  floors.forEach(({ link, section }, index) => {
    if (active !== current) {
      if (index === active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    if (!motion.matches) return;
    const arriving = index === active && index > 0 ? Math.max(0, tops[index]) : 0;
    const departing = Math.max(0, 2 - (tops[index + 1] ?? 2));
    const travel = Math.min(1, Math.max(arriving, departing));
    const open = Math.min(1, travel * 2);
    const enter = Math.max(0, travel * 2 - 1);
    section.style.setProperty("--zoom", zoom);
    section.style.setProperty("--offset", -arriving * height + "px");
    section.style.setProperty("--travel", travel);
    section.style.setProperty("--open", open * open * (3 - 2 * open));
    section.style.setProperty("--enter", enter * enter);
  });
  current = active;
}

function scheduleUpdate() {
  if (pending) return;
  pending = true;
  window.requestAnimationFrame(updateFloors);
}

updateFloors();
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("pageshow", scheduleUpdate);
motion.addEventListener("change", scheduleUpdate);
