// Public contributions. The moderator interface is served separately by the Worker.
function createAtlasCommunity({ events, online, getContext }) {
  const byId = id => document.getElementById(id);
  const dialog = byId("community"), body = byId("cm-body"), foot = byId("cm-foot");
  const heading = byId("community-title"), back = byId("cm-back"), launch = byId("contribute");
  const catalog = new Map();
  for (const [id, {card, place, title, date, image}] of events) {
    const location = card.querySelector(".place")?.textContent.trim().replace(/\s+/g, " ");
    catalog.set(id, {id, title, image, meta: [...new Set([date, place.parent.name, place.name])].join(" · "),
      keywords: [location, place.label, card.dataset.note, card.textContent].join(" ")});
  }
  for (const entry of online.catalog) catalog.set(entry.id, entry);
  const isNew = data => data.kind === "new";
  const compact = text => text.length > 78 ? text.slice(0,75) + "…" : text;
  const titleFor = data => data.title?.trim() || compact(data.text.trim().split("\n")[0]);
  const locationFor = data => [data.when, data.online ? "Онлайн" : data.where].filter(Boolean).join(" · ");
  const displayName = data => isNew(data) ? titleFor(data) : catalog.get(data.target)?.title || "Карточка недоступна";
  const normalize = value => value.toLowerCase().replaceAll("ё","е").replaceAll(/[^а-яa-z0-9ієґї]+/g," ").trim();
  let draft, picker, dirty = false, saving = false;
  const cleanup = [];

  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function btn(text, handler, cls) {
    const b = el("button", text, cls);
    b.type = "button";
    b.onclick = handler;
    return b;
  }
  const group = (...nodes) => {
    const box = el("div", "", "cm-group");
    box.append(...nodes);
    return box;
  };
  const row = (...nodes) => {
    const box = el("div", "", "cm-row");
    box.append(...nodes);
    return box;
  };
  const note = text => el("p", text, "cm-small");
  const caption = text => el("div", text, "cm-caption");
  const primary = (text, handler) => btn(text, handler, "cm-primary");
  const link = (text, handler) => btn(text, handler, "cm-link");
  function icon(name) {
    const lines = {
      add: "M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z M9 9h6 M12 6v6",
      write: "M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M17 3a2.8 2.8 0 0 1 4 4L11 17l-5 1 1-5Z M15 5l4 4",
      lock: "M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z M7 10V7a5 5 0 0 1 10 0v3 M12 14v3"
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("fill","none");
    svg.setAttribute("stroke","currentColor");
    svg.setAttribute("stroke-width","1.6");
    svg.setAttribute("stroke-linecap","round");
    svg.setAttribute("stroke-linejoin","round");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d", lines[name]);
    svg.append(path);
    return svg;
  }
  function clearPage() {
    cleanup.splice(0).forEach(dispose => dispose());
    picker?.remove();
    picker = null;
    body.replaceChildren();
    foot.replaceChildren();
  }
  function page(title, previous) {
    clearPage();
    heading.textContent = title;
    back.hidden = !previous;
    back.onclick = previous || null;
    if (!dialog.open) {
      byId("event-detail").querySelectorAll("video").forEach(v => v.pause());
      dialog.showModal();
    }
    body.scrollTop = 0;
    heading.focus({preventScroll:true});
  }
  function error(text, control) {
    body.querySelector(".cm-error")?.remove();
    const warn = el("p", text, "cm-error");
    warn.setAttribute("role","alert");
    if (control) {
      control.closest("label")?.after(warn);
      control.focus();
    } else body.append(warn);
    warn.scrollIntoView({block:"nearest"});
  }
  function finish() {
    dirty = false;
    draft = null;
    dialog.close();
    clearPage();
  }
  function close() {
    if (saving) return;
    if (!dirty || window.confirm("Закрыть форму? Несохранённые изменения исчезнут.")) finish();
  }
  byId("cm-close").onclick = close;
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });

  function choice(iconName, label, hint, handler) {
    const words = el("span");
    words.append(el("strong",label), el("small",hint));
    const b = btn("",handler);
    b.append(icon(iconName), words);
    return b;
  }
  function home() {
    page("Дополнить Атлас");
    body.append(el("p","Что ты хочешь добавить к истории AlfaGravity?","cm-lead"));
    const choices = el("div","","cm-choice");
    choices.append(
      choice("add","Предложить новую карточку","Расскажи о встрече, человеке или месте, которого ещё нет в Атласе.", () => start(null, home)),
      choice("write","Дополнить или уточнить карточку","Поделись воспоминанием, добавь фотографию или уточни детали события.", selectTarget)
    );
    body.append(choices);
    const info=el("div","","cm-footnote");
    info.append(icon("lock"),"Для подтверждения понадобится Telegram. Предложение увидит Владимир Езерский. В Атлас оно попадёт только после проверки.");
    foot.append(info);
  }
  function selectTarget() {
    search("Выбери карточку", id => start(id, selectTarget), home);
  }
  function search(title, onChoose, previous, exclude = "") {
    page(title, previous);
    const query = el("input");
    query.type = "search";
    query.placeholder = "Место, событие, имя или год";
    query.setAttribute("aria-label","Поиск по карточкам");
    const list = el("div");
    const results = note("");
    results.setAttribute("aria-live","polite");
    const entries = [...catalog.values()].filter(c => c.id !== exclude);
    if (online.active) entries.sort((a,b) => Number(b.id.startsWith("ag"))-Number(a.id.startsWith("ag")));
    function filter() {
      const keys = normalize(query.value).split(" ");
      list.replaceChildren();
      for (const c of entries) {
        const words = normalize([c.title,c.meta,c.keywords].join(" "));
        if (!keys.every(key => words.includes(key))) continue;
        const text = el("span",c.title);
        text.append(el("small",c.meta));
        const b = btn("", () => onChoose(c.id), "cm-row cm-next");
        if (c.image) {
          const image = el("img","","cm-thumb");
          image.src = c.image;
          image.loading = "lazy";
          image.alt = "";
          b.append(image);
        }
        b.append(text);
        list.append(b);
      }
      results.textContent = list.childElementCount ? "Карточек найдено · " + list.childElementCount :
        "Совпадений нет. Попробуй другое название или год.";
    }
    query.oninput = filter;
    body.append(group(query,results,list));
    filter();
    if (window.matchMedia("(pointer:fine)").matches) query.focus();
  }
  function subject(id, change) {
    const item = catalog.get(id);
    const text = el("div");
    text.append(caption(item?.meta),el("strong",item?.title || "Карточка недоступна"));
    const box = row(text);
    box.classList.add("cm-target");
    if (change) box.append(link("Изменить", change));
    return box;
  }

  function input(data,key,label,placeholder="",rows=0) {
    const box = el("label", label);
    const field = el(rows ? "textarea" : "input");
    field.name = key;
    field.placeholder = placeholder;
    field.value = data[key] || "";
    field.maxLength = rows ? 5000 : 200;
    if (rows) field.rows = rows;
    field.oninput = () => {
      data[key] = field.value;
      if (data === draft) dirty = true;
      body.querySelector(".cm-error")?.remove();
    };
    box.append(field);
    return box;
  }
  function check(data, key, label, onChange) {
    const box = el("label","","cm-check");
    const field = el("input");
    field.type = "checkbox";
    field.name = key;
    field.checked = Boolean(data[key]);
    field.onchange = () => {
      data[key] = field.checked;
      if (key === "consent" && field.checked && box.nextElementSibling?.matches(".cm-error")) box.nextElementSibling.remove();
      dirty = true;
      onChange?.();
    };
    box.append(field,label);
    return box;
  }
  function options(choices, current, onPick, name) {
    const wrap = el("div","","cm-options");
    wrap.setAttribute("role","group");
    wrap.setAttribute("aria-label",name);
    for (const [value, text] of Object.entries(choices)) {
      const b = btn(text,() => { if (value !== current) onPick(value); });
      b.setAttribute("aria-pressed",String(value === current));
      wrap.append(b);
    }
    return wrap;
  }
  function media(file, resources, thumb = false) {
    const video = file.type.startsWith("video/");
    const node = el(video ? "video" : "img", "", thumb ? "cm-thumb" : "cm-media");
    const url = URL.createObjectURL(file);
    resources.push(() => URL.revokeObjectURL(url));
    node.src = url;
    if (video) {
      node.controls = !thumb;
      node.playsInline = true;
      node.preload = "metadata";
    } else node.alt = file.name;
    return node;
  }
  function attachments() {
    const box = el("div");
    const file = el("input");
    file.type = "file";
    file.multiple = true;
    file.hidden = true;
    file.accept = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime";
    const list = el("div","","cm-files");
    const add = btn("＋  Добавить фото или видео", () => file.click(), "cm-file");
    function render() {
      list.replaceChildren();
      draft.files.forEach((f,i) => {
        const remove = btn("×", () => {draft.files.splice(i,1); dirty = true; render();}, "cm-icon");
        remove.setAttribute("aria-label","Убрать " + f.name);
        list.append(row(media(f, cleanup,true),el("span",f.name),remove));
      });
    }
    file.onchange = () => {
      const files = [...draft.files, ...file.files];
      file.value = "";
      if (files.length>10 || files.some(f=>!f.size || f.name.length>255)) return error("Выбери до 10 непустых файлов с короткими названиями.");
      if (files.some(f => !file.accept.split(",").includes(f.type))) return error("Выбери фото JPG, PNG, WebP, GIF или видео MP4, WebM, MOV.");
      if (files.reduce((n,f) => n + f.size,0) > 50*1024*1024) return error("Выбери файлы общим размером до 50 МБ.");
      draft.files = files;
      dirty = true;
      body.querySelector(".cm-error")?.remove();
      render();
    };
    box.append(file,add,list,el("small","До 10 файлов и 50 МБ в сумме. Ссылку можно оставить в рассказе."));
    render();
    return box;
  }

  let returnTo;
  function start(target, previous) {
    returnTo = previous;
    const context = getContext();
    draft = {
      kind:target ? "story" : "new", target, text:"", author:"", files:[],
      online:context.online, where:context.place, when:context.year || ""
    };
    dirty = false;
    compose();
  }
  function leaveForm() {
    if (dirty && !window.confirm("Вернуться без сохранения предложения?")) return;
    dirty = false;
    draft = null;
    returnTo();
  }
  function compose() {
    const d = draft;
    page(isNew(d) ? "Новая карточка" : "Дополнить историю", leaveForm);
    const fields = group();
    body.append(fields);
    if (isNew(d)) {
      fields.append(
        input(d, "text", "Что произошло?", "Расскажи своими словами. Можно начать с одного предложения.", 4),
        input(d, "when", "Когда?", "Например, лето 2013 года"),
        options({place:"Место на карте", online:"Онлайн"}, d.online ? "online" : "place", mode => {
          d.online = mode === "online";
          dirty = true;
          compose();
        }, "Где произошло событие?")
      );
      if (!d.online) {
        const place = input(d, "where", "Где?", "Страна, город, место или адрес");
        const pin = link(d.coords ? "Изменить точку" : "Указать точку на карте", locate);
        const location = el("div");
        location.append(place);
        if (d.coords) location.append(el("small",coordinates(d.coords)),row(pin,link("Убрать точку", () => {
          d.coords = null;
          dirty = true;
          compose();
        })));
        else location.append(pin);
        fields.append(location);
      }
      const more = el("details");
      more.open = !!(d.people || d.before || d.after || d.title || d.related);
      more.append(el("summary","Участники и связи с другими событиями"), group(
        input(d,"people","Кто участвовал?", "Имена людей"),
        input(d,"before","Что этому предшествовало?", "Как всё началось?",3),
        input(d,"after","Чему это дало начало?", "Что произошло потом?",3),
        relatedPicker(d),
        input(d,"title","Название карточки", "Если хочешь предложить своё название")
      ));
      fields.append(more);
    } else {
      fields.append(subject(d.target,() => search("Выбери карточку", id => {
        d.target = id;
        if (id === d.related) d.related = null;
        compose();
      },compose)));
      fields.append(options({story:"Воспоминание", fix:"Уточнение", link:"Связь"}, d.kind, kind => {
        d.kind = kind;
        compose();
      }, "Вид дополнения"));
      if (d.kind === "link") fields.append(relatedPicker(d));
      const prompt = {
        story:["Что ты помнишь?", d.target.startsWith("ag") ? "Что тебе запомнилось на курсе? Что изменилось после него?" : "Возможно, ты был здесь или узнал кого-то на фотографии…"],
        fix:["Что нужно уточнить?", "Напиши, что именно стоит изменить и откуда ты об этом знаешь."],
        link:["Что связывает эти события?", "Кто участвовал в обеих историях? Как одна встреча привела к другой?"]
      }[d.kind];
      fields.append(input(d,"text",...prompt,5));
    }
    fields.append(attachments());
    if (!isNew(d)) {
      fields.append(link("Создать связанную карточку →", () => {
        d.related = d.target;
        d.target = null;
        d.kind = "new";
        d.online = false;
        d.where = "";
        d.when = "";
        compose();
      }));
    }
    foot.append(note("Шаг 1 из 3"),primary("Далее →", () => {
      if (!d.text.trim()) return error("Добавь хотя бы одну фразу об этой истории.", body.querySelector('[name=text]'));
      if (d.kind === "link" && !d.related) return error("Выбери вторую карточку, чтобы показать связь.");
      author();
    }));
  }
  function relatedPicker(d) {
    const pick = () => search("Связать с карточкой", id => {
      d.related = id;
      dirty = true;
      compose();
    },compose,d.target);
    if (!d.related) return link("＋  Связать с карточкой Атласа",pick);
    return group(subject(d.related,pick),link("Убрать связь",() => { d.related = null; dirty = true; compose(); }));
  }
  function coordinates([lng,lat]) {
    return lat.toFixed(5) + ", " + lng.toFixed(5);
  }
  function locate() {
    page("Точка на карте",compose);
    const box = el("div");
    box.id = "cm-map";
    const help = note("Передвигай карту под меткой или нажми на нужное место.");
    const context = getContext();
    const value = {point:draft.coords ? coordinates(draft.coords) : ""};
    const field = input(value,"point","Широта и долгота","47.65766, 35.10693");
    const control = field.querySelector("input");
    const parse = () => {
      const pair = value.point.trim().split(/[,;\s]+/).map(v => v ? Number(v) : NaN);
      return pair.length === 2 && Math.abs(pair[0]) <= 90 && Math.abs(pair[1]) <= 180 ? [pair[1],pair[0]] : null;
    };
    body.append(group(help,box,field));
    foot.append(primary("Сохранить точку", () => {
      const point = parse();
      if (!point) return error("Введи широту и долготу через запятую или передвинь карту.",control);
      draft.coords = point;
      dirty = true;
      compose();
    }));
    function fallback() {
      box.hidden = true;
      help.textContent = "Карта недоступна. Можно ввести координаты вручную или вернуться и указать место словами.";
    }
    if (!window.maplibregl) return fallback();
    try {
      picker = new maplibregl.Map({
        container:box, style:"https://tiles.openfreemap.org/styles/fiord",
        center:draft.coords || context.center, zoom:draft.coords ? 15 : context.zoom,
        dragRotate:false, pitchWithRotate:false, maxZoom:18
      });
      const map = picker;
      box.append(el("span","","cm-pin"));
      map.addControl(new maplibregl.NavigationControl({showCompass:false}),"top-right");
      map.on("click", e => map.jumpTo({center:e.lngLat}));
      map.on("moveend", () => { value.point = control.value = coordinates(map.getCenter().wrap().toArray()); });
      control.addEventListener("change", () => {
        const point = parse();
        if (point && Math.abs(point[1]) < 85) map.jumpTo({center:point, zoom:15});
      });
      map.on("error", e => { if (!e.sourceId && !map.isStyleLoaded()) fallback(); });
    } catch { fallback(); }
  }
  function author() {
    const d = draft;
    page("Автор предложения", compose);
    const name = input(d,"author","Как тебя подписать?", "Имя или псевдоним");
    const overview = el("details");
    overview.append(el("summary","Посмотреть предложение"), content(d,cleanup));
    const instance=el("div");
    const step=note("Шаг 2 из 3");
    body.append(group(
      isNew(d) ? el("strong",compact(titleFor(d)),"cm-target") : subject(d.target),
      name, overview,
      check(d,"consent","Разрешаю опубликовать рассказ, подпись и вложения в Атласе после проверки. У меня есть право поделиться этими материалами."),
      note("Подтверди отправку через бота «Связной AlfaGravity» (@agep_bot). Там же можно будет обсудить предложение с Владимиром. Переписка сохранится в закрытой Мастерской. Твой контакт и переписка не публикуются.")
    ));
    body.append(instance);
    const remote=createWorkshopSubmission({instance,cleanup,announce:text=>{step.textContent=text;}});
    step.setAttribute("role","status");
    foot.append(step,primary("К подтверждению →", async () => {
      if(saving)return;
      if (!d.author.trim()) return error("Укажи имя или псевдоним для подписи.",body.querySelector("[name=author]"));
      if (!d.consent) return error("Подтверди согласие на публикацию после проверки.",body.querySelector("[name=consent]"));
      const clean = {...d, text:d.text.trim(), author:d.author.trim()};
      if (clean.online || !isNew(clean)) { clean.coords = null; clean.where = ""; }
      if (!isNew(clean)) { clean.when = ""; clean.online = false; }
      if (!isNew(clean) && clean.kind !== "link") clean.related = null;
      if (!remote.ready()) {
        instance.scrollIntoView({block:"nearest"});
        return error("Дождись завершения проверки или повтори её.");
      }
      saving=true;
      body.querySelector(".cm-error")?.remove();
      dialog.setAttribute("aria-busy","true");
      body.inert=true;
      back.disabled=true;
      const sendButton=foot.querySelector("button");
      sendButton.disabled=true;
      try {
        const ticket=await remote.send({...clean,key:d});
        dirty=false;
        telegramStep(ticket,clean);
      } catch(e) {
        const reason={
          "400":"Проверь введённые данные и названия файлов.",
          "403":"Обнови проверку и повтори отправку.",
          "409":"Вложения ещё не загружены полностью. Повтори отправку.",
          "410":"Срок подтверждения истёк. Попробуй ещё раз, чтобы получить новую ссылку.",
          "413":"Общий размер вложений превышает 50 МБ.",
          "415":"Не удалось прочитать файл. Проверь формат вложений.",
          "422":"Связанная карточка недоступна. Выбери другую.",
          "429":"Слишком много попыток. Попробуй через минуту.",
          "507":"В Мастерской пока нет места для новых вложений. Можно оставить ссылку в тексте."
        }[e.message];
        step.textContent="Шаг 2 из 3";
        error(reason || "Не удалось подтвердить отправку. Текст остался в форме. Попробуй ещё раз.");
      } finally {
        saving=false; back.disabled=false; body.inert=false; sendButton.disabled=false;
        dialog.removeAttribute("aria-busy");
      }
    }));
  }
  function telegramStep(ticket,data) {
    const number="Предложение № "+ticket.id.slice(0,8).toUpperCase();
    function accepted() {
      draft=null;
      page("Предложение принято");
      body.append(group(el("p","Спасибо, "+data.author+"!","cm-success"),
        el("p","Предложение передано Владимиру на проверку. Продолжить разговор можно в @agep_bot.","cm-lead"),
        caption(number)));
      foot.append(primary("К Атласу",finish));
    }
    if(ticket.confirmed)return accepted();
    page("Подтверждение в Telegram");
    const open=el("a","Открыть @agep_bot ↗","cm-primary cm-telegram");
    open.href=ticket.url;
    open.target="_blank";
    open.rel="noopener noreferrer";
    const state=note("Ждём подтверждения…");
    state.setAttribute("role","status");
    const copy=link("Скопировать личную ссылку",async()=>{
      try {
        await navigator.clipboard.writeText(ticket.url);
        copy.textContent="Ссылка скопирована";
      }catch{copy.textContent="Скопируй ссылку с кнопки ниже";}
    });
    const instructions=group(caption(number),el("strong",compact(displayName(data)),"cm-target"),
      el("p","Открой «Связного AlfaGravity» и нажми «Старт».","cm-lead"),
      el("p","Бот передаст предложение Владимиру и пришлёт тебе подтверждение. Возвращаться на сайт не нужно."),
      note("Ссылка личная. Не делись ею. Через сутки неподтверждённый черновик и вложения удалятся."),
      state,copy);
    instructions.classList.add("cm-confirm");
    body.append(instructions);
    foot.append(note("Шаг 3 из 3"),open);
    let active=true,timer,checking=false,delay=3000;
    async function poll(){
      clearTimeout(timer);
      if(!active||document.hidden||checking)return;
      checking=true;
      try {
        const result=await ticket.check();
        if(!active)return;
        if(result.confirmed)return accepted();
        state.textContent="Ждём подтверждения…";
      } catch(e){
        if(!active)return;
        if(e.message==="410"||e.message==="404"){
          page("Срок ссылки истёк");
          body.append(el("p","Проверь предложение и получи новую ссылку для подтверждения.","cm-lead"));
          foot.append(primary("Вернуться к предложению",author));
          return;
        }
        state.textContent="Не удалось проверить статус. Подтверждение придёт в Telegram.";
      } finally {checking=false;}
      if(active&&!document.hidden){
        timer=setTimeout(poll,delay);
        delay=Math.min(60000,Math.round(delay*1.5));
      }
    }
    document.addEventListener("visibilitychange",poll);
    window.addEventListener("focus",poll);
    timer=setTimeout(poll,delay);
    cleanup.push(()=>{
      active=false;clearTimeout(timer);
      document.removeEventListener("visibilitychange",poll);
      window.removeEventListener("focus",poll);
    });
  }
  function content(data, resources) {
    const article = group();
    if (isNew(data)) {
      if (data.title?.trim()) article.append(el("h3",data.title,"cm-article-title"));
      if (locationFor(data)) article.append(caption(locationFor(data)));
      if (data.coords && !data.online) article.append(note(coordinates(data.coords)));
    }
    article.append(el("p",data.text,"cm-copy"));
    for (const [key,title] of [["people","Участники"],["before","Что этому предшествовало"],["after","Чему это дало начало"]]) {
      if (data[key]?.trim()) {
        const block = el("div");
        block.append(caption(title),el("p",data[key],"cm-copy"));
        article.append(block);
      }
    }
    for (const f of data.files) article.append(media(f, resources));
    if (data.author) article.append(el("div",data.author,"cm-by"));
    return article;
  }

  function decorate(node,id) {
    const add=btn("Дополнить эту историю",()=>start(id,finish),"contribute cm-add");
    add.setAttribute("aria-haspopup","dialog");
    add.setAttribute("aria-controls","community");
    node.replaceChildren(add);
  }
  launch.onclick=home;
  launch.hidden=false;
  return {decorate};
}
