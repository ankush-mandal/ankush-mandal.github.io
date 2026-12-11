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

const mediaLayouts = ["media-portrait", "media-square", "media-landscape", "media-ultrawide"];

function updateMediaLayout(media, width, height) {
  const topic = media.closest(".research-topic");
  if (!topic || !width || !height) return;

  const ratio = width / height;
  let layout = "media-landscape";
  if (ratio < 0.82) {
    layout = "media-portrait";
  } else if (ratio < 1.25) {
    layout = "media-square";
  } else if (ratio > 2.05) {
    layout = "media-ultrawide";
  }
  topic.classList.remove(...mediaLayouts);
  topic.classList.add(layout);
}

document.querySelectorAll(".research-topic video").forEach(video => {
  const update = () => updateMediaLayout(video, video.videoWidth, video.videoHeight);
  if (video.readyState >= 1) update();
  else video.addEventListener("loadedmetadata", update, { once: true });
});

document.querySelectorAll(".research-topic img.research-figure").forEach(image => {
  const update = () => updateMediaLayout(image, image.naturalWidth, image.naturalHeight);
  if (image.complete) update();
  else image.addEventListener("load", update, { once: true });
});
