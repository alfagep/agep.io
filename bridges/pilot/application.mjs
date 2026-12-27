import {cohort, start, validate, allowed} from "./intake.mjs";

const $ = s => document.querySelector(s);
const form = $("#application");
const {path} = form.elements;
const panel = $("#request");
const submit = $(".fields .solid");
const receipt = $(".receipt");
const t = source => window.siteLanguage?.t(source) ?? source;
const preview = location.protocol === "http:" && location.hostname === "127.0.0.1";
const titles = {
  intro: "Первая бесплатная встреча",
  advance: "Заблаговременная оплата",
  continue: "Узнать о свободных местах"
};
const steps = {
  intro: "Я пришлю тебе ссылку на встречу в Zoom. Решить, хочешь ли ты продолжить, сможешь в конце встречи.",
  advance: "Я свяжусь с тобой, уточню стоимость и расскажу, как оплатить участие. На сайте ничего платить не нужно.",
  continue: "Я скажу, есть ли свободное место, и сообщу время встреч. После первой встречи участие стоит 369 USD."
};
let busy = false;
const live = location.origin === "https://agep.io" && form.dataset.intake === "open";
const canApply = live || preview;
let ticket, confirmed = false, waiting = false;
let proof, widget, loading = false;
$("#trial").hidden = $("#trial-status").hidden = $("#start-trial").hidden = !preview;
$("#live-step").hidden = !live;
let timer;
let failure;
let savedPath;

function showError(reason) {
  failure = reason;
  const messages = {
    person: "Укажи своё имя.",
    note: "Проверь текст вопроса.",
    path: "Первая встреча уже началась. Выбери доступный вариант. Твои данные остались в форме.",
    check: "Не удалось пройти проверку. Попробуй ещё раз.",
    failed: "Не удалось подготовить заявку. Проверь соединение и попробуй ещё раз."
  };
  $("#error").textContent = t(messages[reason] || "");
  for (const key of ["person", "note"]) {
    const field = form.elements[key];
    if (reason === key) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "error");
    } else {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
  }
}

function draw() {
  const now = Date.now();
  const before = now < start;
  const lang = document.documentElement.lang;
  const local = $("#local-time");
  if (before) {
    const fmt = new Intl.DateTimeFormat(lang, {
      day:"numeric", month:"long", year:"numeric", hour:"2-digit", minute:"2-digit",
      hourCycle:"h23", timeZoneName:"short"
    });
    local.textContent = t("По твоему времени") + " — " + fmt.format(start);
  }
  local.hidden = !before;
  $(".start-line").hidden = !before;
  for (const option of path) {
    const closed = !allowed(option.value, now);
    option.closest("label").hidden = closed;
    option.disabled = closed || busy;
    if (closed && option.checked) {
      option.checked = false;
      failure = "path";
    }
  }
  panel.hidden = !path.value;
  $("#choose").hidden = !panel.hidden || failure === "path";
  $("#expired").hidden = failure !== "path";
  $("#request-title").textContent = t(titles[path.value] || "");
  $("#next-step").textContent = t(steps[path.value] || "");
  $(".form-head .change").hidden = !before;
  if (savedPath) $("#receipt-path").textContent = t(titles[savedPath]);
  if (savedPath) $("#status-title").textContent = confirmed ? t("Заявка подтверждена") : t("Подтверждение в Telegram");
  if (!canApply) $("#privacy").textContent = t("Приём заявок на этой странице пока закрыт.");
  showError(failure);
  if (live && !panel.hidden && !form.hidden && !loading && widget === undefined && $("#retry-check").hidden) check();
  submit.disabled = busy || panel.hidden || !canApply || (live && !proof);
  clearTimeout(timer);
  if (before) timer = setTimeout(draw, Math.min(start - now, 2147483647));
}

function focusPanel() {
  $("#request-title").focus({preventScroll:true});
  panel.scrollIntoView({block:"start"});
}

form.addEventListener("input", () => {
  ticket = undefined;
  if (failure !== "check") showError("");
});
form.addEventListener("change", event => {
  if (event.target.name === "path") draw();
});
// Move to the fields on explicit activation. Keep arrow keys usable in the radio group.
$(".paths").addEventListener("click", event => {
  if (event.detail && event.target.closest(".path")) {
    requestAnimationFrame(() => { if (!panel.hidden) focusPanel(); });
  }
});
$(".form-head .change").addEventListener("click", () => {
  form.querySelector("[name=path]:checked")?.focus({preventScroll:true});
  $(".paths").scrollIntoView({block:"center"});
});

async function check() {
  if (!live || loading) return;
  loading = true;
  proof = undefined;
  submit.disabled = true;
  $("#retry-check").hidden = true;
  $("#check").hidden = false;
  const failed = () => {
    proof = undefined;
    submit.disabled = true;
    $("#retry-check").hidden = false;
    showError("check");
    return true;
  };
  try {
    if (!window.turnstile) {
      await new Promise((resolve,reject) => {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        const timeout = setTimeout(() => { script.remove(); reject(); }, 15000);
        script.onload = () => { clearTimeout(timeout); resolve(); };
        script.onerror = () => { clearTimeout(timeout); script.remove(); reject(); };
        document.head.append(script);
      });
    }
    if (widget !== undefined) turnstile.remove(widget);
    widget = turnstile.render($("#check"), {
      sitekey:"0x4AAAAAAGtZBM_BVNguwbRp", action:"bridge_pilot",
      language:document.documentElement.lang, theme:"dark",
      size:$("#check").clientWidth < 305 ? "compact" : "flexible",
      "response-field":false, appearance:"interaction-only", retry:"never",
      callback:value => {
        proof = value;
        if (failure === "check") showError("");
        submit.disabled = busy || panel.hidden;
      },
      "error-callback":failed, "timeout-callback":failed, "expired-callback":failed
    });
  } catch { failed(); }
  finally { loading = false; }
}
$("#retry-check").addEventListener("click", check);

function newTicket() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return {id:crypto.randomUUID(), claim:Array.from(bytes, n => n.toString(16).padStart(2,"0")).join("")};
}
async function post(action, data) {
  const service = preview ? "/api/bridges/" : "https://agep-consultations.agep.workers.dev/bridges/";
  const response = await fetch(service + action, {
    method:"POST", headers:{"Content-Type":"application/json"}, credentials:"omit",
    redirect:"error", referrerPolicy:"no-referrer", cache:"no-store",
    body:JSON.stringify(data), signal:AbortSignal.timeout(15000)
  });
  if (!response.ok) throw Object.assign(Error(), {status:response.status});
  return response.json();
}
function displayReceipt(ok) {
  confirmed = ok;
  form.hidden = true;
  receipt.hidden = false;
  $("#pending").hidden = ok;
  $("#confirmed").hidden = !ok || preview;
  $("#receipt-error").textContent = "";
  if (live && !ok) $("#bot").href = "https://t.me/agep_bot?start=br_" + ticket.claim;
  else $("#bot").removeAttribute("href");
  if (ok) form.reset();
  draw();
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy || !canApply || !path.value || (live && !proof)) return;
  const data = Object.fromEntries(new FormData(form));
  data.cohort = cohort;
  data.lang = document.documentElement.lang;
  const issue = validate(data);
  if (issue) {
    showError(issue);
    draw();
    if (issue === "path") $("#expired").focus();
    else form.elements[issue]?.focus();
    return;
  }
  ticket ??= newTicket();
  if (live) data.challenge = proof;
  busy = true;
  for (const el of form.querySelectorAll("button,input,textarea")) el.disabled = true;
  try {
    const result = await post("applications",{...data,...ticket});
    if (typeof result.confirmed !== "boolean") throw Error();
    savedPath = data.path;
    showError("");
    displayReceipt(result.confirmed);
    receipt.focus({preventScroll:true});
    receipt.scrollIntoView({block:"center"});
  } catch (e) {
    if ([404,409,410].includes(e.status)) ticket = undefined;
    showError(e.status === 409 ? "path" : "failed");
  } finally {
    busy = false;
    for (const el of form.querySelectorAll("button,input,textarea")) el.disabled = false;
    if (live) {
      proof = undefined;
      if (widget !== undefined) turnstile.remove(widget);
      widget = undefined;
    }
    draw();
  }
});

async function confirmStep(manual) {
  if (waiting || confirmed || !ticket || receipt.hidden || $("#pending").hidden) return;
  waiting = true;
  $("#receipt-error").textContent = "";
  $("#poll").disabled = $("#start-trial").disabled = $("#again").disabled = true;
  try {
    if (preview) {
      const {showDemo} = await import("/__bridge-demo.mjs");
      await showDemo($("#demo"), post, ticket, t);
      displayReceipt(true);
      receipt.focus({preventScroll:true});
      receipt.scrollIntoView({block:"start"});
    } else if (live) {
      const result = await post("status",ticket);
      if (result.confirmed) displayReceipt(true);
      else if (manual) $("#receipt-error").textContent = t("Подтверждения пока нет. Открой Telegram и нажми «Старт».");
    }
  } catch (e) {
    if (e.status === 410 || e.status === 404) {
      $("#pending").hidden = true;
      $("#bot").removeAttribute("href");
      $("#receipt-error").textContent = t("Срок действия ссылки истёк. Вернись к форме и отправь её ещё раз.");
    } else {
      $("#receipt-error").textContent = t("Не удалось проверить подтверждение. Попробуй ещё раз.");
    }
  } finally {
    waiting = false;
    $("#poll").disabled = $("#start-trial").disabled = $("#again").disabled = false;
  }
}
$("#poll").addEventListener("click", () => confirmStep(true));
$("#start-trial").addEventListener("click", () => confirmStep(true));
$("#again").addEventListener("click", () => {
  savedPath = ticket = undefined;
  confirmed = false;
  form.hidden = false;
  receipt.hidden = true;
  $("#bot").removeAttribute("href");
  $("#demo").replaceChildren();
  $("#demo").hidden = true;
  draw();
  if (path.value) focusPanel();
  else {
    form.querySelector("[name=path]:enabled")?.focus({preventScroll:true});
    $("#join").scrollIntoView();
  }
});
document.addEventListener("sitelanguagechange", () => {
  if (!busy && !form.hidden) ticket = undefined;
  draw();
});
function resume() {
  if (document.hidden) return;
  draw();
  if (live) confirmStep(false);
}
window.addEventListener("pageshow", resume);
document.addEventListener("visibilitychange", resume);
// A post can link directly to a new part of the invitation.
function openLinkedNote() {
  const note = document.getElementById(location.hash.slice(1));
  if (note?.matches("#letter details")) note.open = true;
}
window.addEventListener("hashchange", openLinkedNote);
openLinkedNote();
draw();
