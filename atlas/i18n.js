// The Atlas owns the map, course data and film captions. Page text and preferences are shared.
window.atlasLanguage = window.createSiteLanguage && window.atlasEnglish && (() => {
  const siteLanguage = window.createSiteLanguage(window.atlasEnglish, document.querySelector(".atlas-language"));
  const {t, bind} = siteLanguage;

  // Call before adding parent pointers or DOM references to the data.
  function bindData(data) {
    for (const [field, value] of Object.entries(data)) {
      if (typeof value === "string") bind(value, text => { data[field] = text; });
      else if (value && typeof value === "object") bindData(value);
    }
  }

  function updateCaptions() {
    for (const track of document.querySelectorAll('video track[srclang="en"]')) {
      const tracks = track.parentElement.textTracks;
      for (const cue of tracks) {
        if (cue.language !== siteLanguage.lang) cue.mode = "disabled";
        else if (siteLanguage.lang === "en") cue.mode = "showing";
      }
    }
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
      if (siteLanguage.lang === "ru") return;
    }
    for (const [layer, original] of labelFields.get(map)) {
      map.setLayoutProperty(layer, "text-field", siteLanguage.lang === "en"
        ? ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]] : original);
    }
  }

  function showPhoto(dialog, id) {
    const translation = siteLanguage.lang === "en" && window.atlasArchiveEnglish?.[id];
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
  updateCaptions();
  document.addEventListener("sitelanguagechange", () => {
    updateCaptions();
    document.dispatchEvent(new Event("atlaslanguagechange"));
  });
  return {t, bindData, showPhoto, mapLabels, mapLocale, mapControls, get lang() { return siteLanguage.lang; }};
})();
