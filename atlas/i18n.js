// Only bind the public copy present at startup. Visitor input never goes through the dictionary.
window.atlasLanguage = (() => {
  const words = window.atlasEnglish || {};
  const bindings = [];
  const key = "agep.atlas.language";
  const selector = document.querySelector(".atlas-language");
  const requested = new URL(location.href).searchParams.get("lang");
  let remembered;
  try { remembered = localStorage.getItem(key); } catch {}
  let lang = (["ru", "en"].includes(requested) ? requested : remembered) === "en" &&
    window.atlasEnglish ? "en" : "ru";

  function english(source) {
    const id = source.trim().replace(/\s+/g, " ");
    if (!Object.hasOwn(words, id)) return source;
    if (!words[id]) return "";
    return source.match(/^\s*/)[0] + words[id] + source.match(/\s*$/)[0];
  }
  const t = source => lang === "en" ? english(source) : source;
  function bind(original, write, translated = english(original)) {
    if (original === translated) return;
    const apply = () => write(lang === "en" ? translated : original);
    bindings.push(apply);
    if (lang === "en") apply();
  }

  // Call before adding parent pointers or DOM references to the data.
  function bindData(data) {
    for (const [field, value] of Object.entries(data)) {
      if (typeof value === "string") bind(value, text => { data[field] = text; });
      else if (value && typeof value === "object") bindData(value);
    }
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(parent.tagName)) continue;
    const override = parent.dataset.en;
    bind(node.data, value => { node.data = value; }, override);
  }
  for (const name of ["alt", "title", "aria-label", "data-note", "content"]) {
    for (const el of document.querySelectorAll("[" + name + "]")) {
      bind(el.getAttribute(name), value => el.setAttribute(name, value));
    }
  }
  bind(document.title, value => { document.title = value; });

  function update() {
    document.documentElement.lang = lang;
    for (const button of selector.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.lang === lang));
    }
    for (const track of document.querySelectorAll('video track[srclang="en"]')) {
      const tracks = track.parentElement.textTracks;
      for (const cue of tracks) {
        if (cue.language !== lang) cue.mode = "disabled";
        else if (lang === "en") cue.mode = "showing";
      }
    }
  }

  function choose(next) {
    if (lang === next) return;
    lang = next;
    try { localStorage.setItem(key, next); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(history.state, "", url);
    for (const apply of bindings) apply();
    update();
    document.dispatchEvent(new Event("atlaslanguagechange"));
  }

  // Keep OpenFreeMap's original multilingual style available for the return to Russian.
  const labelFields = new WeakMap();
  function mapLabels(map) {
    if (!labelFields.has(map)) {
      const fields = new Map();
      for (const layer of map.getStyle().layers) {
        const value = layer.layout?.["text-field"];
        if (value && JSON.stringify(value).includes("name:latin")) fields.set(layer.id, value);
      }
      labelFields.set(map, fields);
      if (lang === "ru") return;
    }
    for (const [layer, original] of labelFields.get(map)) {
      map.setLayoutProperty(layer, "text-field", lang === "en"
        ? ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]] : original);
    }
  }

  function showPhoto(dialog, id) {
    const translation = lang === "en" && window.atlasArchiveEnglish?.[id];
    if (translation) {
      const caption = document.createElement("p");
      caption.className = "archive-translation";
      caption.lang = "en";
      caption.textContent = translation;
      dialog.insertBefore(caption, dialog.querySelector(".ann-credit"));
      dialog.addEventListener("close", () => caption.remove(), {once: true});
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  const mapLocale = () => ({
    "Map.Title": t("Карта Атласа AlfaGravity"),
    "NavigationControl.ZoomIn": t("Приблизить"),
    "NavigationControl.ZoomOut": t("Отдалить"),
    "AttributionControl.ToggleAttribution": t("Источники карты")
  });
  function mapControls(container) {
    const strings = mapLocale();
    for (const [cls, id] of Object.entries({
      "canvas":"Map.Title", "ctrl-zoom-in":"NavigationControl.ZoomIn",
      "ctrl-zoom-out":"NavigationControl.ZoomOut", "ctrl-attrib-button":"AttributionControl.ToggleAttribution"
    })) {
      const control = container.querySelector(".maplibregl-" + cls);
      if (!control) continue;
      control.setAttribute("aria-label", strings[id]);
      const icon = control.querySelector(".maplibregl-ctrl-icon");
      if (icon) icon.title = strings[id];
      if (control.hasAttribute("title")) control.title = strings[id];
    }
  }
  update();
  selector.hidden = !window.atlasEnglish;
  for (const button of selector.querySelectorAll("button")) {
    button.addEventListener("click", () => choose(button.lang));
  }
  return {t, bindData, showPhoto, mapLabels, mapLocale, mapControls, get lang() { return lang; }};
})();
