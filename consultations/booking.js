const translate = window.siteLanguage?.t ?? (text => text);
const book = document.querySelector("#book");
const consultant = book.dataset.consultant;
document.body.insertAdjacentHTML("beforeend", `
<dialog id="booking" aria-labelledby="booking-title">
  <header>
    <h2 id="booking-title" tabindex="-1" autofocus></h2>
    <button type="button" id="close-booking" aria-label="Закрыть форму">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="m2 2 14 14M2 16 16 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </button>
  </header>
  <form method="dialog">
    <label>Твоё имя
      <input name="person" type="text" autocomplete="name" placeholder="Имя" maxlength="100" required />
    </label>
    <label>Страна и город проживания
      <input name="place" type="text" placeholder="Страна, город" maxlength="120" required />
    </label>
    <fieldset>
      <legend>Удобный способ связи</legend>
      <div class="channels">
        <label><input type="radio" name="channel" value="Telegram" checked />Telegram</label>
        <label><input type="radio" name="channel" value="WhatsApp" />WhatsApp</label>
        <label><input type="radio" name="channel" value="Email" />Email</label>
      </div>
      <input name="contact" aria-label="Твой контакт" placeholder="Твой контакт" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="254" required />
    </fieldset>
    <label>Что тебе хотелось бы узнать на консультации?
      <textarea name="interest" rows="3" placeholder="Расскажи немного о своём интересе к AlfaGravity" maxlength="1200" required></textarea>
    </label>
    <fieldset>
      <legend>Язык общения</legend>
      <label><input type="radio" name="language" value="Русский" checked />Русский</label>
      <label><input type="radio" name="language" value="Другой язык (со своим переводчиком)" />Другой язык (со своим переводчиком)</label>
    </fieldset>
    <div class="delivery">
      <p id="send-note">Тиша получит твою заявку в Telegram и свяжется с тобой выбранным способом.</p>
      <div id="verification"></div>
      <p id="send-status" role="status"></p>
      <button type="button" id="retry-check" hidden>Повторить проверку</button>
      <button id="send" type="submit" aria-describedby="send-note send-status" disabled>Отправить заявку</button>
      <p>После получения заявки мы свяжемся с тобой для согласования даты, времени и оплаты консультации.</p>
    </div>
  </form>
  <div id="received" role="status" tabindex="-1" hidden>
    <p>Заявка отправлена Тише.</p>
    <p>Она свяжется с тобой, чтобы согласовать дату, время и оплату консультации.</p>
    <button type="button" id="done">Закрыть</button>
  </div>
</dialog>`);
const dialog = document.querySelector("#booking");
const title = dialog.querySelector("#booking-title");
title.textContent = consultant === "vladimir" ? "Запись к Владимиру" : "Запись к Тише";
window.siteLanguage?.bindCopy(dialog);
const form = dialog.querySelector("form");
const { person, place, channel, contact, interest, language } = form.elements;
const send = dialog.querySelector("#send");
const statusText = dialog.querySelector("#send-status");
const retryCheck = dialog.querySelector("#retry-check");
const received = dialog.querySelector("#received");
const verification = dialog.querySelector("#verification");
const production = location.origin === "https://agep.io";
const endpoint = "https://agep-consultations.agep.workers.dev/consultations";

const channels = {
  Telegram: ["text", "Твой контакт в Telegram", "off"],
  WhatsApp: ["tel", "Номер WhatsApp с кодом страны", "tel"],
  Email: ["email", "Твой email", "email"]
};

function contactError() {
  const value = contact.value.trim();
  const phone = /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""));
  if (channel.value === "WhatsApp" && !phone) {
    return translate("Укажи номер WhatsApp с кодом страны.");
  }
  if (channel.value === "Telegram" && !phone &&
      !/^(?:@|(?:https?:\/\/)?t\.me\/)?[a-z][a-z0-9_]{0,31}\/?$/i.test(value)) {
    return translate("Укажи имя в Telegram, ссылку t.me или номер телефона.");
  }
  if (channel.value === "Email" && (contact.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))) {
    return translate("Укажи адрес электронной почты.");
  }
  return "";
}

let challenge = "";
let widget;
let checkTimer;
let busy = false;
let attempt = 0;
let api;
const fields = [person, place, contact, interest];
function update() {
  const [type, placeholder, autocomplete] = channels[channel.value];
  if (contact.type !== type) contact.type = type;
  contact.placeholder = translate(placeholder);
  contact.autocomplete = autocomplete;
  send.disabled = busy || (production && !challenge) || fields.some(field => !field.value.trim());
}

function teardown() {
  ++attempt;
  clearTimeout(checkTimer);
  challenge = "";
  if (widget !== undefined) window.turnstile.remove(widget);
  widget = undefined;
  verification.replaceChildren();
  retryCheck.hidden = true;
}

function loadApi() {
  if (window.turnstile) return Promise.resolve();
  if (api) return api;
  api = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => window.turnstile ? resolve() : reject();
    script.onerror = reject;
    document.head.append(script);
  });
  return api;
}

async function verify() {
  teardown();
  update();
  const current = attempt;
  if (!production) {
    statusText.textContent = translate("Предпросмотр. Отправка отключена.");
    send.textContent = translate("Проверить заполнение");
    return;
  }
  send.textContent = translate("Отправить заявку");
  function failed() {
    if (attempt !== current || busy) return;
    clearTimeout(checkTimer);
    challenge = "";
    api = undefined;
    statusText.textContent = translate("Проверка не завершена. Попробуй ещё раз.");
    retryCheck.hidden = false;
    update();
  }
  checkTimer = setTimeout(failed, 30000);
  try {
    await loadApi();
    if (current !== attempt) return;
    widget = window.turnstile.render(verification, {
      sitekey: "0x4AAAAAAGtZBM_BVNguwbRp",
      action: "consultation",
      language: document.documentElement.lang, theme: "dark", appearance: "interaction-only",
      size: verification.clientWidth < 305 ? "compact" : "flexible",
      "response-field": false,
      retry: "never",
      "before-interactive-callback"() {
        if (attempt === current) clearTimeout(checkTimer);
      },
      callback(value) {
        if (attempt !== current) return;
        clearTimeout(checkTimer);
        if (!retryCheck.hidden) statusText.textContent = "";
        retryCheck.hidden = true;
        challenge = value;
        update();
      },
      "expired-callback"() {
        if (attempt === current && !busy) verify();
      },
      "timeout-callback": failed,
      "error-callback"() { failed(); return true; }
    });
  } catch { failed(); }
}

book.hidden = false;
book.addEventListener("click", () => {
  // A draft can be reopened after changing the site language.
  contact.setCustomValidity("");
  update();
  dialog.showModal();
  dialog.scrollTop = 0;
  if (!busy && received.hidden) verify();
});
for (const id of ["done", "close-booking"]) {
  document.getElementById(id).addEventListener("click", () => dialog.close());
}
dialog.addEventListener("close", () => {
  teardown();
  if (!received.hidden) {
    received.hidden = true;
    form.hidden = false;
  }
  if (!busy) statusText.textContent = "";
});
retryCheck.addEventListener("click", () => {
  statusText.textContent = "";
  verify();
});
form.addEventListener("input", () => {
  contact.setCustomValidity("");
  if (!busy && retryCheck.hidden && production) statusText.textContent = "";
  update();
});
// Use the form’s localised message even when the browser rejects the email first.
contact.addEventListener("invalid", () => {
  const message = contactError();
  if (message) contact.setCustomValidity(message);
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy || send.disabled) return;
  contact.setCustomValidity(contactError());
  if (!contact.reportValidity()) return;
  if (!production) {
    statusText.textContent = translate("Форма заполнена. В предпросмотре данные остаются на этом устройстве.");
    return;
  }
  const payload = {
    consultant, person: person.value.trim(), place: place.value.trim(),
    channel: channel.value, contact: contact.value.trim(), interest: interest.value.trim(),
    language: language.value, challenge
  };
  busy = true;
  send.textContent = translate("Отправляем…");
  statusText.textContent = "";
  const controls = form.querySelectorAll("input, textarea");
  controls.forEach(control => { control.disabled = true; });
  update();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), credentials: "omit", redirect: "error",
      signal: controller.signal
    });
    if (!response.ok || (await response.json()).ok !== true) {
      if (response.status === 429) statusText.textContent = translate("Слишком много попыток. Подожди минуту.");
      else if (response.status === 400) statusText.textContent = translate("Проверь заполнение полей и контакт.");
      else if (response.status === 403) statusText.textContent = translate("Не удалось пройти проверку. Попробуй ещё раз.");
      else throw new Error();
      return;
    }
    teardown();
    form.reset();
    form.hidden = true;
    received.hidden = false;
    if (dialog.open) {
      dialog.scrollTop = 0;
      received.focus();
    }
  } catch {
    statusText.textContent = translate("Не удалось подтвердить отправку. Текст остался в форме. Проверь соединение.");
  } finally {
    clearTimeout(timer);
    busy = false;
    controls.forEach(control => { control.disabled = false; });
    send.textContent = translate("Отправить заявку");
    if (dialog.open && received.hidden) verify();
  }
});
