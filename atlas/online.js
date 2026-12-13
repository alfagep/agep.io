function createOnlineAtlas({ mapElement, modes, photo, enlargedPhoto, reducedMotion, getMap, getPlaceId, onReturn }) {
  const editions = [
    {
      id: "ag10", year: 2017, date: "17 октября — 9 ноября 2017", format: "Skype",
      title: "OmegaGravity",
      question: "Что останется от AlfaGravity, если убрать верёвки?",
      image: "Приглашение на юбилейный курс OmegaGravity за 10 евро", posted: "13 октября 2017",
      text: [
        "13 октября AlfaGravity исполнилось десять лет. Владимир Езерский предложил десяти людям пройти курс за 10 евро каждому. Было ещё одно условие — рассказать историю своего знакомства с AlfaGravity.",
        "Приглашением воспользовались восемь человек. Вместе с ними курс осваивала Тиша Когай-Езерская. Она же помогала Владимиру его проводить.",
        "Первую встречу назначили на 17 октября, на шесть утра. Участникам предстояло услышать собственную речь. Где я делаю паузу? Когда начинаю додумывать за собеседника то, чего он не сказал?",
        "Три дня в Skype и ещё 21 день практики. Утром — задание. Вечером — рассказ о том, что получилось. 9 ноября уже обсуждали результаты экзамена."
      ],
      quote: "«AlfaGravity — ориентация тела в гравитационном поле. OmegaGravity — ориентация внимания в вербальном поле».",
      credit: "Владимир Езерский, 15 ноября 2017 года",
      // Координаты служат для подписей стран на глобусе.
      countries: [
        { name: "Украина", count: 7, center: [30.4, 49.25], side: "right" },
        { name: "Италия", count: 1, center: [12.5, 42.5], side: "left" },
        { name: "Норвегия", count: 1, center: [10, 62], side: "above" }
      ],
      related: ["khmelnytskyi-etagravi", "Хмельницкий · ЭтаГрави, 2016"]
    },
    {
      id: "ag11", year: 2018, date: "С 24 октября 2018", format: "11 вечеров · Skype",
      title: "11 секретов AlfaGravity",
      question: "Чем сложность отличается от сложенности?",
      image: "Афиша «11 лет, 11 часов, 11 ключей, 11 человек»", posted: "22 октября 2018",
      text: [
        "На третий вечер Владимир Езерский предложил разобраться, почему он называет AlfaGravity «сложенной практикой». А начал с простоты.",
        "13 октября AlfaGravity исполнилось одиннадцать лет. В праздничном приглашении — одиннадцать мест на одиннадцать вечеров в Skype. Время выбрали вместе — с десяти до одиннадцати по Киеву. Один вечер — один секрет.",
        "Второй вечер Владимир отвёл сандалиям AlfaGravity. Четвёртый — плавности. А пятый — незнанию. Как среди множества чужих вопросов услышать свой?"
      ],
      quote: "«Уделяя много внимания одному делу, начинаешь различать нюансы, которые не различить при первых встречах».",
      credit: "Владимир Езерский, 17 октября 2018 года",
      countries: [
        { name: "Украина", count: 4, center: [30.4, 49.25], side: "below" },
        { name: "Россия", count: 2, center: [58, 57], side: "right" },
        { name: "Германия", count: 1, center: [10.4, 51.1], side: "left" }
      ]
    },
    {
      id: "ag12", year: 2019, date: "13–24 октября 2019", format: "Skype",
      title: "5-ти мерное общение",
      question: "Где у времени ноги?",
      image: "Полёт в подвесах AlfaGravity из приглашения к двенадцатилетию", posted: "11 октября 2019",
      text: [
        "С таким заданием закончилась первая встреча на курсе Владимира Езерского.",
        "В приглашении в графе «Место» стояло «3-я Планета от Солнца». 13 октября, в двенадцатый день рождения AlfaGravity, в Skype собрались семеро. У каждого было пять минут на рассказ о себе. Кто ты? С чем хочешь выйти из этих двенадцати дней?",
        "На третий день Владимир предложил читать слова в обе стороны. Попробуй со словом «сон». Буквы те же. А что ты теперь видишь?",
        "Через восемь дней после первой встречи Владимир вернулся к вопросу о времени."
      ],
      quote: "«От чего зависит то, сколько у человека времени своего?»",
      credit: "Владимир Езерский, 21 октября 2019 года",
      end: "Всего в курсе участвовали восемь человек. 24 октября они поделились впечатлениями. Через три дня в группе появилось ещё одно задание. На него Владимир отвёл вдвое больше времени, чем длился сам курс, — 24 дня.",
      countries: [
        { name: "Украина", count: 4, center: [33.3, 50.25], side: "right" },
        { name: "Молдова", count: 3, center: [28.5, 46.65], side: "below" },
        { name: "Австрия", count: 1, center: [14.5, 47.5], side: "left" }
      ]
    },
    {
      id: "ag13", year: 2020, date: "С 13 октября 2020", format: "13 дней · Zoom",
      title: "Предельные смыслы AG",
      question: "«Он говорит». А что именно он делает?",
      image: "Афиша «Предельные смыслы #AG» к тринадцатилетию AlfaGravity", posted: "13 сентября 2020",
      archiveFile: "ag13-poster.jpg",
      text: [
        "Попробуй пересказать вчерашний разговор, ни разу не произнеся «он говорит». Он просил? Обещал? Предупреждал? А может, впервые решился признаться?",
        "В первый день курса Владимир Езерский предложил участникам заметить, сколько разных действий в общении мы называем одним словом.",
        "А что происходит после полёта? Ты снимаешь сандалии, встаёшь на пол. Друг спрашивает, как тебе. Ты отвечаешь «здорово». А что именно ты сейчас чувствуешь?",
        "В основу курса легла книга Владимира «Предназначение человека». Утром группа встречалась онлайн. Каждый получал «тотем» — задание на день. Вечером под записью встречи можно было рассказать, что удалось заметить."
      ],
      quote: "«Как мне это развидеть?»",
      credit: "Вопрос четвёртого утра, 16 октября 2020 года",
      end: "Владимир предложил сменить точку обзора. Подняться выше или погрузиться глубже. Что ты видишь теперь?",
      program: [
        "Терра инкогнито", "Ход конём", "Юпитер, ты сердишься!", "Жребий брошен",
        "С открытым забралом", "И опыт, сын ошибок трудных", "Совершенствую совершенное",
        "Используй то, что под рукою, и не ищи себе другое",
        "Мастерство – это когда «что» и «как» приходят одновременно",
        "Выигрыш – выигрыш – выигрыш – выигрыш", "Так проходит слава",
        "Всё невидимое и видимое", "Единство четырёх"
      ],
      countries: [
        { name: "Украина", count: 3, center: [33.3, 50.25], side: "right" },
        { name: "Молдова", count: 2, center: [28.5, 46.65], side: "below" },
        { name: "Норвегия", count: 1, center: [10, 62], side: "above" }
      ],
      partial: true
    },
    {
      id: "ag14", year: 2021,
      title: "Магия искусства движения тела в условиях онлайна",
      question: "Как за 36 дней передать другому то, что сам осваивал 14 лет?",
      invitation: "К 14-летию AlfaGravity Владимир Езерский запланировал курс для 4 участников.",
      format: "Формат: 36-суточный когнитивный апгрейд",
      image: "Полёт из приглашения к четырнадцатилетию AlfaGravity", posted: "6 октября 2021",
      text: [
        "Как во время сна очутиться в вечности и прожить 40 раз, 40 лет своей жизни???",
        "это и не только на 14-летие #AlfaGravity",
        { questions: [
          "Как уйти от КПД Мозга в жалкие 5 процентов?",
          "Как во время сна на паровозе объездить весь мир — не вылезая из сна?"
        ] },
        "Это легко делает ваш алгорифм познания / когнитивная режиссура реальности.",
        "Люди создают роботов, которыми делают людей био-работами",
        { questions: [
          "Автоматы — люди нужны и важны, но вы хотите ими быть?",
          "Быть может вы желаете это своим детям?"
        ] }
      ],
      last: "Практики Езерского очень опасный когнитивный меч."
    }
  ];

  const byId = id => document.getElementById(id);
  const atlas = mapElement.closest(".atlas");
  const toggle = byId("online-mode");
  const scene = byId("anniversaries");
  const orbit = byId("orbit");
  const panel = byId("online-panel");
  const story = byId("online-story");
  const prev = byId("online-prev");
  const next = byId("online-next");
  const close = byId("online-close");
  let current = -1;
  let saved = null;
  const pins = [];
  let size = 0;
  const active = () => saved !== null;
  const hashFor = i => "#" + (editions[i]?.id ?? "online");
  const replaceHash = hash => history.replaceState(history.state, "", location.pathname + location.search + hash);

  function element(tag, value, cls) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  }

  // Положение задаёт номер годовщины. Новая карточка займёт своё место без сдвига остальных.
  const first = 10, last = 19;
  const points = [];
  for (let number = first; number <= last; number++) {
    const id = "ag" + number;
    const i = editions.findIndex(entry => entry.id === id);
    const entry = editions[i];
    const year = entry?.year ?? 2007 + number;
    const point = element("button", "", "anniversary");
    point.type = "button";
    if (entry) {
      points[i] = point;
      point.setAttribute("aria-controls", "online-panel");
      point.addEventListener("click", () => show(i));
    } else {
      point.disabled = true;
      point.title = "Карточка готовится";
    }
    point.setAttribute("aria-label", id.toUpperCase() + " · " + year + " · " + (entry?.title ?? point.title));
    point.append(element("b", id.toUpperCase()), element("span", year));
    const angle = 2 * Math.PI * (number - first) / (last - first + 1) - Math.PI / 2;
    point.style.left = (50 + Math.cos(angle) * 50) + "%";
    point.style.top = (50 + Math.sin(angle) * 50) + "%";
    orbit.append(point);
  }

  const roster = {
    "people": {
      "tisha": {
        "name": "Тиша Когай-Езерская",
        "avatar": "../consultations/tisha/portrait.jpg",
        "links": [
          {
            "anchor": "ag10",
            "year": "2017",
            "title": "AG10 · OmegaGravity"
          },
          {
            "anchor": "ag11",
            "year": "2018",
            "title": "AG11 · 11 секретов AlfaGravity"
          },
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          },
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      },
      "havryliuk": {
        "name": "Вадим Гаврилюк",
        "avatar": "assets/portraits/havryliuk.png",
        "links": [
          {
            "anchor": "odesa-course",
            "year": "2016",
            "title": "Третий курс инструкторов AlfaGravity в Одессе"
          },
          {
            "anchor": "khmelnytskyi-etagravi",
            "year": "2016",
            "title": "Рождение EtaGravi"
          },
          {
            "anchor": "odesa-ristalishche",
            "year": "2016",
            "title": "Четвёртый курс инструкторов AlfaGravity. «Ристалище»"
          },
          {
            "anchor": "khmelnytskyi-iotagravi",
            "year": "2016",
            "title": "Рождение IotaGravi"
          }
        ]
      },
      "homeniuk": {
        "name": "Алёна Гоменюк",
        "avatar": "assets/portraits/homeniuk.png",
        "links": []
      },
      "velko": {
        "name": "Екатерина Велько",
        "avatar": "assets/portraits/velko.png",
        "links": []
      },
      "tovkach": {
        "name": "Виктория Товкач",
        "avatar": "assets/portraits/tovkach.png",
        "links": [
          {
            "anchor": "ag10",
            "year": "2017",
            "title": "AG10 · OmegaGravity"
          },
          {
            "anchor": "ag11",
            "year": "2018",
            "title": "AG11 · 11 секретов AlfaGravity"
          },
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          },
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      },
      "ogiy": {
        "name": "Наталья Огий",
        "avatar": "assets/portraits/ogiy.jpg",
        "links": [
          {
            "anchor": "ag10",
            "year": "2017",
            "title": "AG10 · OmegaGravity"
          },
          {
            "anchor": "ag11",
            "year": "2018",
            "title": "AG11 · 11 секретов AlfaGravity"
          },
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          }
        ]
      },
      "kosenko": {
        "name": "Оля Косенко",
        "avatar": "assets/portraits/kosenko.jpg",
        "links": []
      },
      "bes": {
        "name": "Evgeniia Bes",
        "avatar": "assets/portraits/bes.png",
        "links": []
      },
      "johansen": {
        "name": "Marina Johansen",
        "avatar": "assets/portraits/johansen.png",
        "links": [
          {
            "anchor": "ag10",
            "year": "2017",
            "title": "AG10 · OmegaGravity"
          },
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      },
      "sidlyarevich": {
        "name": "Ирина Сидляревич",
        "avatar": "assets/portraits/sidlyarevich.jpg",
        "links": []
      },
      "izmaylova": {
        "name": "Мария Измайлова",
        "avatar": "assets/portraits/izmaylova.jpg",
        "links": []
      },
      "bardina": {
        "name": "Ольга Бардина",
        "avatar": "assets/portraits/bardina.png",
        "links": [
          {
            "anchor": "moscow-course",
            "year": "2016",
            "title": "Первый курс инструкторов AlfaGravity в Москве"
          },
          {
            "anchor": "ag11",
            "year": "2018",
            "title": "AG11 · 11 секретов AlfaGravity"
          }
        ]
      },
      "hoffmann": {
        "name": "Артур Хоффманн",
        "avatar": "assets/portraits/hoffmann.png",
        "links": []
      },
      "poshtar": {
        "name": "Дмитрий Поштар",
        "avatar": "assets/portraits/poshtar.png",
        "links": [
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          },
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      },
      "stryapko": {
        "name": "Александр Стряпко",
        "avatar": "assets/portraits/stryapko.png",
        "links": [
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          }
        ]
      },
      "weltseele": {
        "name": "Милана Дек",
        "avatar": "assets/portraits/weltseele.png",
        "links": [
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          }
        ]
      },
      "usova": {
        "name": "Наталия Усова",
        "avatar": "assets/portraits/usova.png",
        "links": [
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          }
        ]
      },
      "filippova-poshtar": {
        "name": "Светлана Филиппова-Поштар",
        "avatar": "assets/portraits/filippova-poshtar.png",
        "links": [
          {
            "anchor": "ag12",
            "year": "2019",
            "title": "AG12 · 5-ти мерное общение"
          },
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      },
      "potapova": {
        "name": "Марина Потапова",
        "avatar": "assets/portraits/potapova.png",
        "links": [
          {
            "anchor": "ag13",
            "year": "2020",
            "title": "AG13 · Предельные смыслы AG"
          }
        ]
      }
    },
    "courses": {
      "ag10": {
        "complete": true,
        "members": [
          {
            "id": "tisha",
            "country": "UA"
          },
          {
            "id": "havryliuk",
            "country": "UA"
          },
          {
            "id": "homeniuk",
            "country": "UA"
          },
          {
            "id": "velko",
            "country": "UA"
          },
          {
            "id": "tovkach",
            "country": "UA"
          },
          {
            "id": "ogiy",
            "country": "UA"
          },
          {
            "id": "kosenko",
            "country": "UA"
          },
          {
            "id": "bes",
            "country": "IT"
          },
          {
            "id": "johansen",
            "country": "NO"
          }
        ]
      },
      "ag11": {
        "complete": true,
        "members": [
          {
            "id": "tisha",
            "country": "UA"
          },
          {
            "id": "tovkach",
            "country": "UA"
          },
          {
            "id": "ogiy",
            "country": "UA"
          },
          {
            "id": "sidlyarevich",
            "country": "UA"
          },
          {
            "id": "izmaylova",
            "country": "RU"
          },
          {
            "id": "bardina",
            "country": "RU"
          },
          {
            "id": "hoffmann",
            "country": "DE"
          }
        ]
      },
      "ag12": {
        "complete": true,
        "members": [
          {
            "id": "tisha",
            "country": "UA"
          },
          {
            "id": "poshtar",
            "country": "MD"
          },
          {
            "id": "tovkach",
            "country": "UA"
          },
          {
            "id": "stryapko",
            "country": "MD"
          },
          {
            "id": "weltseele",
            "country": "AT"
          },
          {
            "id": "usova",
            "country": "UA"
          },
          {
            "id": "filippova-poshtar",
            "country": "MD"
          },
          {
            "id": "ogiy",
            "country": "UA"
          }
        ]
      },
      "ag13": {
        "complete": false,
        "members": [
          {
            "id": "tisha",
            "country": "UA"
          },
          {
            "id": "potapova",
            "country": "UA"
          },
          {
            "id": "tovkach",
            "country": "UA"
          },
          {
            "id": "johansen",
            "country": "NO"
          },
          {
            "id": "poshtar",
            "country": "MD"
          },
          {
            "id": "filippova-poshtar",
            "country": "MD"
          }
        ]
      }
    }
  };
  const countryNames = new Intl.DisplayNames('ru', {type:'region'});

  function participant(member, person, currentId) {
    const row = element("li");
    const links = person.links.filter(link => link.anchor !== currentId &&
      (editions.some(item => item.id === link.anchor) || byId(link.anchor)));
    const details = links.length ? element("details") : null;
    const head = element(details ? "summary" : "div", "", "ann-person");
    const initials = person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
    const avatar = element("span", initials, "ann-avatar");
    avatar.setAttribute("aria-hidden", "true");
    if (person.avatar) {
      const img = element("img");
      img.alt = "";
      img.addEventListener("load", () => avatar.replaceChildren(img), {once: true});
      img.src = person.avatar;
    }
    const label = element("span");
    label.append(element("strong", person.name));
    if (member.country) label.append(element("small", countryNames.of(member.country)));
    head.append(avatar, label);
    if (details) {
      head.title = "Другие события";
      const more = element("div", "", "ann-person-links");
      more.append(element("strong", "Другие события"));
      for (const link of links) {
        const target = element("a", link.year + " · " + link.title);
        target.href = "#" + link.anchor;
        more.append(target);
      }
      details.append(head, more);
      row.append(details);
    } else row.append(head);
    return row;
  }

  function showParticipants(entry, destination, shortcut) {
    const group = roster.courses[entry.id];
    if (!group?.members.length || !destination.isConnected) return;
    const block = element("section", "", "ann-members");
    block.tabIndex = -1;
    block.setAttribute("aria-label", "Участники");
    const participantHeading = group.complete ? "Участники · " + group.members.length : "Участники";
    block.append(element("h3", participantHeading));
    if (!group.complete) {
      block.append(element("p", "Список может быть неполным.", "ann-partial"));
    }
    const list = element("ul");
    for (const member of group.members) {
      list.append(participant(member, roster.people[member.id], entry.id));
    }
    block.append(list);
    destination.append(block);
    shortcut.hidden = false;
    shortcut.addEventListener("click", () => {
      block.focus({preventScroll:true});
      block.scrollIntoView({block:"start", behavior:reducedMotion.matches ? "instant" : "smooth"});
    });
  }

  function renderStory(entry) {
    byId("edition").textContent = entry.id.toUpperCase() + "  ·  " + entry.year;
    prev.hidden = next.hidden = editions.length === 1;
    prev.disabled = current === 0;
    next.disabled = current === editions.length - 1;
    const title = element("h2", entry.invitation ? "«" + entry.title + "»." : entry.title);
    title.id = "online-title";
    const question = element("p", entry.question, "ann-question");
    const cover = anniversaryCover(Number(entry.id.slice(2)));
    const actions = element("div", "", "ann-actions");
    const archive = element("button", "Из архива", "ann-archive");
    archive.type = "button";
    archive.title = entry.image + " · " + entry.posted;
    archive.setAttribute("aria-haspopup", "dialog");
    archive.addEventListener("click", () => {
      const embedded = byId(entry.id + "-photo")?.content?.querySelector("img");
      enlargedPhoto.src = embedded?.src ?? ("assets/online/" + (entry.archiveFile ?? entry.id + ".jpg"));
      enlargedPhoto.alt = entry.image;
      const credit = element("p", "Из архива Владимира Езерского · " + entry.posted, "ann-credit");
      photo.append(credit);
      photo.addEventListener("close", () => credit.remove(), {once:true});
      photo.showModal();
    });
    const shortcut = element("button", "Участники ↓", "ann-skip");
    shortcut.type = "button";
    shortcut.hidden = true;
    actions.append(archive, shortcut);
    story.replaceChildren(cover);
    if (entry.invitation) {
      story.append(question, element("p", entry.invitation), element("p", entry.format, "ann-format"), title);
    } else {
      story.append(title, element("p", entry.date + "  ·  " + entry.format, "ann-date"), actions, question);
    }
    for (const block of entry.text) {
      if (typeof block === "string") {
        story.append(element("p", block));
      } else if (block.questions) {
        const list = element("ul", "", "ann-questions");
        for (const item of block.questions) list.append(element("li", item));
        story.append(list);
      }
    }
    if (entry.quote) {
      const quote = element("blockquote", entry.quote);
      quote.append(element("cite", entry.credit));
      story.append(quote);
    }
    if (entry.end) story.append(element("p", entry.end));
    if (entry.program) {
      const program = element("details", "", "ann-program");
      const titles = element("ol");
      for (const topic of entry.program) titles.append(element("li", topic));
      program.append(element("summary", "Программа всех " + entry.program.length + " дней"), titles);
      story.append(program);
    }
    if (entry.last) story.append(element("p", entry.last, "ann-question"));
    if (entry.countries || entry.geography) {
      const geo = element("section", "", "ann-geo");
      if (entry.countries) {
        const total = entry.countries.reduce((sum, country) => sum + country.count, 0);
        const list = element("dl", "", "ann-countries");
        for (const country of entry.countries) {
          list.append(element("dt", country.name), element("dd", country.count));
        }
        const plural = new Intl.PluralRules("ru");
        const people = {one: "участник", few: "участника", many: "участников"};
        const n = entry.countries.length;
        const heading = total + " " + people[plural.select(total)] + " из " + n +
          (plural.select(n) === "one" ? " страны" : " стран");
        geo.append(element("h3", entry.partial ? "В рабочем списке · " + total + " имён из " + n + " стран" : heading), list);
      } else {
        geo.append(element("h3", "География участников"), element("p", entry.geography));
      }
      if (entry.related) {
        const link = element("a", entry.related[1] + " ↗");
        link.href = "#" + entry.related[0];
        geo.append(link);
      }
      story.append(geo);
    }
    showParticipants(entry, story, shortcut);
    const following = editions[current + 1];
    const link = element("a");
    const label = following ? following.id.toUpperCase() + " · " + following.year + " →" : "К началу · 13 октября 2007 →";
    link.href = following ? "#" + following.id : "#first-flight";
    if (entry.invitation) {
      link.textContent = label;
      actions.append(link);
      story.append(actions);
    } else {
      link.className = "ann-follow";
      link.append(element("span", label), element("strong", following ? following.question : "Первый полёт AlfaGravity"));
      story.append(link);
    }
    story.scrollTop = 0;
  }

  function clearPins() {
    for (const pin of pins) pin.remove();
    pins.length = 0;
  }

  function locate() {
    clearPins();
    const entry = editions[current];
    const map = getMap();
    if (!entry || !map) return;
    for (const place of entry.countries ?? (entry.city ? [entry.city] : [])) {
      const mark = element("span", "", "ann-place");
      if (place.side) mark.dataset.side = place.side;
      mark.title = place.country ? place.name + ", " + place.country : place.name + " · " + place.count;
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", mark.title);
      mark.append(element("span", place.name));
      pins.push(new maplibregl.Marker({element: mark, subpixelPositioning: true, opacityWhenCovered: 0})
        .setLngLat(place.center).addTo(map));
    }
  }

  // Один глобус для обоих режимов. На орбите меняется размер Земли, а не координаты событий.
  function fit(animate = false) {
    if (!active()) return;
    const map = getMap();
    if (!map || !saved.camera) return;
    const diameter = Math.max(72, orbit.clientWidth - Math.round(points[0].getBoundingClientRect().width) - 20);
    map.resize();
    if (diameter === size && !animate) return;
    size = diameter;
    const options = {
      center: animate ? [28, 32] : map.getCenter(), bearing: 0, pitch: 0,
      zoom: Math.log2(diameter / 172),
      duration: animate && !reducedMotion.matches ? 740 : 0
    };
    map.stop().easeTo(options, {atlasMove: true});
  }

  function mapReady() {
    const map = getMap();
    if (!active() || !map || saved.camera) return;
    map.stop();
    saved.camera = {center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing()};
    saved.minZoom = map.getMinZoom();
    saved.handlers = [map.scrollZoom, map.boxZoom, map.keyboard, map.doubleClickZoom,
      map.touchZoomRotate, map.touchPitch, map.dragRotate].filter(h => h?.isEnabled());
    for (const h of saved.handlers) h.disable();
    atlas.classList.add("earth-ready");
    map.setProjection({type:"globe"});
    map.setMinZoom(-2);
    fit(true);
    locate();
  }

  function show(i) {
    const entering = !active();
    if (entering) {
      const projection = modes.find(b => b.getAttribute("aria-pressed") === "true").dataset.projection;
      const placeId = getPlaceId();
      saved = {projection, hash: placeId ? "#" + placeId : ""};
      document.querySelectorAll("#event-detail video").forEach(v => v.pause());
      atlas.classList.add("is-online");
      scene.hidden = false;
      toggle.setAttribute("aria-pressed", "true");
      for (const b of modes) {
        b.setAttribute("aria-pressed", "false");
        b.disabled = false;
      }
    }
    const previous = current;
    current = i;
    points.forEach((p, j) => p.setAttribute("aria-pressed", String(j === i)));
    panel.hidden = !editions[i];
    if (editions[i]) {
      const focusStory = story.contains(document.activeElement);
      renderStory(editions[i]);
      if (focusStory || (document.activeElement === next && next.disabled) || (document.activeElement === prev && prev.disabled)) story.focus({preventScroll:true});
    } else {
      points[previous]?.focus({preventScroll:true});
    }
    if (location.hash !== hashFor(i)) replaceHash(hashFor(i));
    if (entering) mapReady();
    else {
      fit();
      locate();
    }
  }

  function exit(projection = saved.projection, restoreHash = true) {
    const map = getMap();
    clearPins();
    scene.hidden = panel.hidden = true;
    atlas.classList.remove("is-online", "earth-ready");
    toggle.setAttribute("aria-pressed", "false");
    for (const b of modes) {
      b.disabled = !map;
      b.setAttribute("aria-pressed", String(b.dataset.projection === projection));
    }
    if (map && saved.camera) {
      map.stop().resize().setProjection({type:projection});
      map.jumpTo(saved.camera, {atlasMove:true});
      map.setMinZoom(saved.minZoom);
      for (const h of saved.handlers) h.enable();
    }
    if (restoreHash) replaceHash(saved.hash);
    saved = null;
    current = -1;
    size = 0;
    onReturn();
  }

  function isOnlineHash(hash) {
    return hash === "#online" || editions.some(entry => "#" + entry.id === hash);
  }
  function route(hash) {
    if (isOnlineHash(hash)) {
      show(editions.findIndex(entry => "#" + entry.id === hash));
      return true;
    }
    if (active()) exit(saved.projection, false);
    return false;
  }

  new ResizeObserver(() => fit()).observe(orbit);
  toggle.addEventListener("click", () => { if (!active()) show(0); });
  close.addEventListener("click", () => show(-1));
  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  return {
    get active() { return active(); },
    back: () => current >= 0 ? show(-1) : exit(),
    route, exit, mapReady
  };
}
