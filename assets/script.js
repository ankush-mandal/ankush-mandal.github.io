const root = document.documentElement;
root.classList.add("has-js");

const themeButton = document.querySelector("[data-theme-toggle]");
let storedTheme;
try {
  storedTheme = localStorage.getItem("theme");
} catch {
  // The theme controls still work when this browser blocks storage.
}

function displayTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  if (themeButton) {
    themeButton.textContent = dark ? "☀" : "◐";
    themeButton.setAttribute("aria-pressed", String(dark));
  }
}

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
displayTheme(storedTheme === "light" || storedTheme === "dark" ? storedTheme : systemTheme);

themeButton?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  displayTheme(nextTheme);
  try {
    localStorage.setItem("theme", nextTheme);
  } catch {
    // The chosen theme remains active for this page.
  }
});

const menuButton = document.querySelector("[data-menu-toggle]");
const navigation = document.getElementById("main-navigation");

if (menuButton && navigation) {
  function setMenuOpen(open) {
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  menuButton.addEventListener("click", () => {
    setMenuOpen(!navigation.classList.contains("open"));
  });
  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });
  window.matchMedia("(max-width: 1030px)").addEventListener?.("change", () => {
    setMenuOpen(false);
  });
}

document.querySelectorAll("[data-year]").forEach(element => {
  element.textContent = new Date().getFullYear();
});

// Size a single figure from its aspect ratio; the text takes the remaining width.
// Figures inside a .video-pair only need their ratio, for --media-height.
function updateMediaLayout(figure, width, height) {
  if (!width || !height) return;

  const ratio = width / height;
  figure.style.setProperty("--media-ratio", ratio.toFixed(4));

  const topic = figure.parentElement;
  if (!topic.classList.contains("research-topic")) return;
  topic.style.setProperty("--media-ratio", ratio.toFixed(4));
  // The square root gives figures of different shapes a similar area.
  topic.style.setProperty("--media-scale", Math.sqrt(ratio).toFixed(3));
  topic.classList.toggle("media-ultrawide", ratio > 2.05);
}

document.querySelectorAll(".research-topic .media").forEach(figure => {
  const media = figure.querySelector("video, img");
  if (!media) return;

  // The width and height attributes give the shape before anything downloads.
  const width = Number(media.getAttribute("width"));
  const height = Number(media.getAttribute("height"));
  if (width && height) {
    updateMediaLayout(figure, width, height);
  } else if (media instanceof HTMLVideoElement) {
    const update = () => updateMediaLayout(figure, media.videoWidth, media.videoHeight);
    if (media.readyState >= 1) update();
    else media.addEventListener("loadedmetadata", update, { once: true });
  } else {
    const update = () => updateMediaLayout(figure, media.naturalWidth, media.naturalHeight);
    if (media.complete) update();
    else media.addEventListener("load", update, { once: true });
  }
});
