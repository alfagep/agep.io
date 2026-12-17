// Use the Atlas preference for the whole site, including existing visitors.
window.createSiteLanguage = (words, selector) => {
  if (!words || !selector) return;

  const key = "agep.atlas.language";
  function preferredLanguage() {
    const requested = new URL(location.href).searchParams.get("lang");
    if (requested === "en" || requested === "ru") return requested;
    try { if (localStorage.getItem(key) === "en") return "en"; } catch {}
    return "ru";
  }
  let lang = preferredLanguage();
  const bindings = [];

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

  // Capture only the public copy when first built. Never bind values or visitor input.
  function bindCopy(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(parent.tagName) || selector.contains(parent)) continue;
      bind(node.data, value => { node.data = value; }, parent.dataset.en);
    }
    for (const name of ["alt", "title", "aria-label", "data-note", "placeholder", "content"]) {
      for (const el of root.querySelectorAll("[" + name + "]")) {
        if (el !== selector && selector.contains(el)) continue;
        bind(el.getAttribute(name), value => el.setAttribute(name, value));
      }
    }
  }

  // Only the tagged links lead to bilingual pages. Leave external links and fragments intact.
  const links = Array.from(document.querySelectorAll("a[data-site-link]"));
  function render() {
    document.documentElement.lang = lang;
    for (const button of selector.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.lang === lang));
    }
    for (const link of links) {
      const target = new URL(link.href);
      target.searchParams.set("lang", lang);
      link.href = target.href;
    }
  }

  function choose(next) {
    try { localStorage.setItem(key, next); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(history.state, "", url);
    setLanguage(next);
  }

  function setLanguage(next) {
    if (lang === next) return;
    lang = next;
    for (const apply of bindings) apply();
    render();
    document.dispatchEvent(new Event("sitelanguagechange"));
  }

  bindCopy(document);
  render();
  selector.hidden = false;
  window.addEventListener("popstate", () => setLanguage(preferredLanguage()));
  for (const button of selector.querySelectorAll("button")) {
    button.addEventListener("click", () => choose(button.lang));
  }
  return {t, bind, bindCopy, get lang() { return lang; }};
};

// Only activate the Atlas switch once its map and card translations are ready.
if (window.siteEnglish) {
  window.siteLanguage = window.createSiteLanguage(window.siteEnglish, document.querySelector(".site-language"));
}
