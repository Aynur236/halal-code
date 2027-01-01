/* Помощник на сайте: 3D-робот и чат с готовыми ответами. Ничего никуда не отправляет.
   Цены, шаги повышения, состав тарифов и ответы из блока «Частые вопросы» читает прямо со страницы,
   поэтому после правки сайта отдельно менять их здесь не нужно. */
(function () {
  'use strict';
  var TG = 'https://t.me/' + ((window.CONFIG && CONFIG.telegram) || 'ainur_MU_contact');
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var txt = function (s) { var e = $(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  /* ответ из «Частых вопросов» ищем по словам самого вопроса, а не по номеру: порядок на странице меняется */
  var faq = function (re) { var b = all('button.q').filter(function (x) { return re.test(x.textContent); })[0], p = b && $('#' + b.getAttribute('aria-controls') + ' p'); return p ? '<p>' + p.innerHTML + '</p>' : ''; };
  var go = function (h, t) { return '<a class="as-go" href="' + h + '">' + t + '</a>'; };

  /* ---------- ответы ---------- */
  function cards() { return all('.tf').map(function (t) { return { n: $('[data-pick]', t).dataset.pick, p: $('[data-p]', t).textContent, up: $('[data-pn]', t).textContent, seat: ($('.tf-seat', t) || {}).textContent || '', li: all('.tf-sum li', t).filter(function (l) { return !l.hidden && !l.closest('[hidden]'); }).map(function (l) { return l.textContent.trim(); }) }; }); }
  function price() { return '<p>Цены сейчас:</p><ul>' + cards().map(function (c) { return '<li><b>' + esc(c.n) + ' — ' + esc(c.p) + '</b><br><small>' + esc(c.up) + '</small></li>'; }).join('') + '</ul><p>' + esc(txt('#ckT')) + '.</p>' + go('#tariffs', 'Открыть тарифы'); }
  function one(i) { return function () { var c = cards()[i]; return '<p><b>' + esc(c.n) + ' — ' + esc(c.p) + '</b>, ' + esc(c.seat) + '. ' + esc(c.up) + '.</p><ul>' + c.li.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' + go('#tariffs', 'Посмотреть всё, что входит'); }; }
  function program() { return '<p>9 живых эфиров и 6 уроков по продажам в записи:</p><ul>' + (window.PROGRAM || []).filter(function (x) { return /^0[1-9]$/.test(x.n); }).map(function (x) { return '<li>' + esc(x.k) + ': ' + esc(x.t) + '</li>'; }).join('') + '</ul>' + go('#program', 'Программа подробно'); }
  var start = (window.CONFIG && CONFIG.start) || '12 января';
  /* q — кнопка-вопрос, k — [шаблон, вес], a — ответ */
  var KB = {
    newbie: { q: 'Справлюсь без опыта?', k: [[/опыт|нович|с нуля|полный ноль|чайник/, 3], [/программист|программиров|кодить|писать код|не умею|не шарю|сложно|справлюсь|получится ли|смогу/, 2]], a: function () { return '<p>Справишься, опыт не нужен. Обучение как раз для тех, кто никогда не писал код: ты объясняешь задачу словами, а код пишет нейросеть.</p><p>Если на старте что-то не получится с установкой, поможем в чате.</p>'; } },
    price: { q: 'Сколько стоит?', k: [[/цен[аыуе]|стоит|стоимост|прайс|почем/, 3], [/тариф|сколько.*(руб|плат|ден)|дорог/, 2]], a: price },
    diff: { q: 'Чем отличаются тарифы?', k: [[/отлич|разниц/, 4], [/как(ой|ие).*(тариф|выбрать|лучше)|что входит/, 4]], a: function () { return faq(/тарифы отличаются/i) + go('#tariffs', 'Сравнить тарифы'); } },
    std: { q: 'Что в Стандарте?', k: [[/стандарт/, 3.5]], a: one(0) },
    vip: { q: 'Что в VIP?', k: [[/(^|[^a-zа-я])(vip|вип)/, 3.5]], a: one(1) },
    mentor: { q: 'Что в Наставничестве?', k: [[/наставнич|личн.*(работ|сопровожд)|индивидуал/, 3.5]], a: one(2) },
    parts: { q: 'Есть рассрочка?', k: [[/рассроч|по частям|частями|кредит|в долг/, 6]], a: function () { return faq(/рассрочка/i) + go(TG, 'Обсудить рассрочку с Айнуром'); } },
    pay: { q: 'Как оплатить?', k: [[/оплат|оплач|картой|перевод|как купить/, 3]], a: function () { return faq(/оплата/i); } },
    refund: { q: 'Есть гарантия?', k: [[/гаранти|верн(ут|ете|ешь)|возврат|вернуть/, 6]], a: function () { return faq(/гарантия/i) + '<p>На Наставничестве ещё одна: выполнил весь план, а заказа за 2 месяца нет, Айнур работает с тобой ещё месяц бесплатно.</p>' + go('offer.html', 'Условия в оферте'); } },
    start: { q: 'Когда старт?', k: [[/когда|старт(?!а?п)|начал|начн|какого числа|дата/, 3], [/сколько.*(недел|дней|длит|идет|по времени)|длит/, 4]], a: function () { return '<p>Старт — ' + esc(start) + ', курс идёт около 3 недель. ' + esc(txt('#ckT')) + '.</p><p>Подготовка раньше: видео с установкой приходит до старта.</p>'; } },
    sched: { q: 'Какое расписание эфиров?', k: [[/расписан|раз в недел|во сколько|по каким дням|в какие дни|какое время|вечером/, 6]], a: function () { return '<p>9 живых эфиров за 3 недели, на каждый нужна пара часов вечером. Точное расписание будет в чате учеников. Если эфир пропустишь, есть запись.</p>'; } },
    need: { q: 'Что нужно для участия?', k: [[/ноут|компьют|с телефона|на телефоне|макбук|windows|виндо/, 4], [/что (мне )?(нужно|надо|понадоб)|требован/, 4]], a: function () { return faq(/для участия/i); } },
    program: { q: 'Что в программе?', k: [[/программ[аеуы]( |$|\?|,|\.)|чему.*(науч|уч)|чему |изуча|какие темы|что будет/, 3], [/эфир|урок/, 1.5]], a: program },
    records: { q: 'Что если пропущу эфир?', k: [[/пропу(щ|ст)|не смогу (быть|прийти)|не успе/, 5], [/запис(и|ь|ям|ях|ей)([^а-я]|$)/, 3]], a: function () { return faq(/пропущу эфир/i); } },
    home: { q: 'Домашки проверяют?', k: [[/домаш|дз([^а-я]|$)|провер(ка|я)/, 4]], a: function () { return '<p>Домашнее задание есть после каждого эфира на всех тарифах. Личная проверка каждой домашки входит в VIP и Наставничество, на Стандарте её нет.</p>' + go('#tariffs', 'Сравнить тарифы'); } },
    earn: { q: 'Можно ли заработать?', k: [[/заработ|доход|окуп|зарабат/, 4], [/клиент|заказ|продава/, 2]], a: function () { return faq(/заработать/i) + go('#wins', 'Первые заказы учеников'); } },
    block: { q: 'Я из России, будут проблемы с блокировками?', k: [[/блокиров|заблок|впн|vpn/, 4], [/росси|рф([^а-я]|$)/, 3]], a: function () { return faq(/блокировк/i); } },
    sister: { q: 'Я сестра, как проходит обучение?', k: [[/сестр|девушк|женщин|камер|хиджаб/, 5]], a: function () { return faq(/сестра/i); } },
    who: { q: 'Кто ведёт курс?', k: [[/кто (вед|препод|учит|автор|такой|будет вести)|преподавател|автор курса/, 5]], a: function () { return '<p>Курс ведёт Айнур Ряжапов, веб-разработчик из Медины. Он спикер по нейросетям у Исмаила Мустабирова и заработал на нейросетях больше 1&nbsp;000&nbsp;000&nbsp;₽. Уроки по продажам записал Микаил Даудов, 14 лет в продажах.</p>' + go('#about', 'Подробнее об Айнуре'); } },
    works: { q: 'Покажи работы учеников', k: [[/работ[ыа]? ученик|сайты ученик|пример|отзыв|кейс|результат/, 4]], a: function () { return '<p>На этой странице есть сайты учеников прошлых потоков и скрины их первых заказов.</p>' + go('#students', 'Сайты учеников') + go('#wins', 'Первые заказы'); } },
    tool: { q: 'С какой нейросетью работаем?', k: [[/как(ая|ой|ую|ие).*(нейросет|ии([^а-я]|$)|программ[ау])|клод|claude|gpt|cursor|курсор/, 5]], a: function () { return '<p>На курсе работаем с нейросетью, которая сама пишет код по твоему описанию. Какая именно и что с подпиской, спроси у Айнура, он расскажет точно.</p>' + go(TG, 'Спросить Айнура'); } },
    doc: { q: 'Будет договор?', k: [[/договор|оферт|официальн|документ/, 4]], a: function () { return '<p>Да. Перед оплатой бот присылает договор, его условия такие же, как в оферте.</p>' + go('offer.html', 'Открыть оферту'); } },
    join: { q: 'Как записаться?', k: [[/записаться|запиши|заявк|хочу (на курс|купить|учиться|вip)|вступить|сколько.*мест|мест(а|о)? /, 4]], a: function () { return '<p>Заполни короткую заявку внизу страницы, и Айнур ответит лично. ' + cards().map(function (c) { return esc(c.n) + ': ' + esc(c.seat); }).join(', ') + '.</p>' + go('#lead', 'Оставить заявку'); } },
    human: { q: 'Написать Айнуру', k: [[/айнур|менеджер|поддержк|связат|контакт|живой человек|с человеком|позвон/, 3]], a: function () { return '<p>Айнур отвечает сам, пиши ему в Telegram.</p>' + go(TG, 'Написать Айнуру'); } },
    self: { q: '', k: [[/ты (кто|бот|робот|нейро|ии|человек|живой)|как тебя зовут/, 6]], a: function () { return '<p>Я робот-помощник на этом сайте. Знаю готовые ответы о курсе: цены, даты, тарифы, программу. Чего не знаю, с тем отправлю к Айнуру.</p>'; } },
    hi: { q: '', k: [[/салам|салям|привет|здравств|добр(ый|ое)/, 1]], a: function (s) { return '<p>' + (/сал[ая]м/.test(s) ? 'Ва алейкум ассалам!' : 'Привет!') + ' Что рассказать о курсе?</p>'; } },
    ty: { q: '', k: [[/спасибо|благодар|джазак|баракалл/, 1.2]], a: function () { return '<p>Рад помочь! Если появится ещё вопрос, я тут.</p>'; } }
  };
  var NEXT = { newbie: ['need', 'program', 'price'], price: ['diff', 'parts', 'refund'], diff: ['vip', 'mentor', 'price'], std: ['vip', 'price', 'join'], vip: ['mentor', 'parts', 'join'], mentor: ['parts', 'refund', 'join'], parts: ['price', 'pay', 'human'], pay: ['doc', 'parts', 'refund'], refund: ['price', 'start', 'join'], start: ['sched', 'need', 'price'], sched: ['records', 'home', 'price'], need: ['newbie', 'block', 'start'], program: ['earn', 'records', 'price'], records: ['home', 'start', 'price'], home: ['diff', 'price', 'program'], earn: ['works', 'program', 'price'], block: ['need', 'start', 'human'], sister: ['program', 'price', 'human'], who: ['works', 'program', 'price'], works: ['earn', 'program', 'price'], tool: ['need', 'newbie', 'human'], doc: ['pay', 'refund', 'human'], join: ['price', 'start', 'human'], human: ['price', 'program', 'start'] };
  var FIRST = ['newbie', 'price', 'program', 'start', 'refund', 'join'];
  function find(raw) {
    var s = ' ' + raw.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim() + ' ';
    var r = Object.keys(KB).map(function (id) { return { id: id, w: KB[id].k.reduce(function (m, k) { return m + (k[0].test(s) ? k[1] : 0); }, 0) }; }).filter(function (x) { return x.w > 0; }).sort(function (a, b) { return b.w - a.w; });
    return { s: s, hits: r.map(function (x) { return x.id; }) };
  }
  window.assistFind = function (q) { return find(q).hits; };   // для проверки в консоли

  /* ---------- вид ---------- */
  var css = document.createElement('style');
  css.textContent = '.as{--bw:190px;--bh:180px;position:fixed;right:14px;bottom:8px;z-index:60;font-family:var(--sans);transition:opacity .3s,visibility .3s}.as.away{opacity:0;visibility:hidden}.as.away *{pointer-events:none!important}' +
    '.as-bot{position:absolute;right:0;bottom:0;width:var(--bw);height:var(--bh);transition:transform .5s cubic-bezier(.22,.9,.3,1);pointer-events:none}.as-bot canvas,.as-bot img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.as-hit{position:absolute;left:22%;right:22%;top:12%;bottom:8%;border:0;padding:0;background:none;border-radius:46%;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}.as-hit:focus-visible{outline:2px solid var(--amber);outline-offset:4px}' +
    '.as-say{position:absolute;right:calc(var(--bw) - 34px);bottom:96px;width:max-content;max-width:210px;display:flex;align-items:center;gap:4px;padding:4px 4px 4px 14px;border-radius:16px 16px 4px 16px;background:var(--ink);color:#0b2419;font-size:14.5px;line-height:1.35;box-shadow:0 10px 30px rgba(0,0,0,.4);animation:asIn .35s both}.as-say button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:8px 0;text-align:left}.as-say .x{min-width:36px;height:36px;padding:0;text-align:center;opacity:.6;font-size:18px}' +
    '.as-box{position:absolute;right:6px;bottom:10px;width:380px;height:min(560px,calc(100vh - 210px));display:flex;flex-direction:column;border:1px solid var(--line2);border-radius:22px;background:#0a1d16;box-shadow:0 30px 80px rgba(0,0,0,.6);transform-origin:100% 100%;transition:opacity .25s,transform .35s cubic-bezier(.22,.9,.3,1),visibility .25s}.as:not(.open) .as-box{opacity:0;visibility:hidden;transform:translateY(16px) scale(.96)}.as.open .as-bot{transform:translate(-204px,calc((min(560px,100vh - 210px) - 26px)*-1))}.as.open .as-hit{pointer-events:none}' +
    '.as-top{display:flex;align-items:center;padding:12px 10px 12px 20px;border-bottom:1px solid var(--line);min-height:62px}.as-top div{margin-left:150px;flex:1}.as-top b{display:block;font-size:16px;line-height:1.25}.as-top span{font-size:13px;color:var(--muted)}.as-x{width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--muted);font-size:26px;line-height:1;cursor:pointer}.as-x:hover{color:var(--ink);background:rgba(241,234,217,.07)}' +
    '.as-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:18px 16px 8px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:var(--panel2) transparent}.as-m{max-width:88%;padding:11px 15px;border-radius:16px 16px 16px 4px;background:var(--panel2);font-size:15px;line-height:1.5;overflow-wrap:anywhere;animation:asIn .3s both}.as-m.me{align-self:flex-end;border-radius:16px 16px 4px 16px;background:var(--amber);color:#1d1503}.as-m p{margin:0 0 8px}.as-m ul{margin:0 0 8px;padding-left:18px}.as-m li{margin-bottom:5px}.as-m small{color:var(--muted);font-size:13px}.as-m>:last-child{margin-bottom:0}.as-m a{color:var(--amber2)}.as-go{display:flex;align-items:center;min-height:40px;font-weight:600;text-underline-offset:4px}.as-dots{color:var(--muted)}' +
    '.as-q{display:flex;flex-wrap:wrap;gap:8px;padding:8px 16px 12px}.as-q button{border:1px solid var(--line2);border-radius:99px;background:none;color:var(--ink);font:500 14px/1.2 var(--sans);padding:10px 14px;min-height:40px;cursor:pointer}.as-q button:hover{border-color:var(--amber);color:var(--amber2)}' +
    '.as-f{display:flex;gap:8px;padding:12px;border-top:1px solid var(--line)}.as-f input{flex:1;min-width:0;height:46px;padding:0 16px;border:1px solid var(--line2);border-radius:99px;background:var(--night);color:var(--ink);font:16px var(--sans)}.as-f input::placeholder{color:var(--dim)}.as-f input:focus{outline:2px solid var(--amber);outline-offset:1px}.as-f button{width:46px;height:46px;flex:none;border:0;border-radius:50%;background:var(--amber);color:#1d1503;display:grid;place-items:center;cursor:pointer}' +
    '@keyframes asIn{from{opacity:0;transform:translateY(8px)}}' +
    '@media(max-width:720px){.as{--bw:128px;--bh:121px;right:2px;bottom:4px}.as-say{bottom:62px;right:calc(var(--bw) - 24px);max-width:190px}.as.open{left:0;right:0;bottom:0}.as-box{right:0;left:auto;bottom:0;width:100vw;height:min(74vh,560px);height:min(74svh,560px);border-radius:22px 22px 0 0;border-width:1px 0 0;padding-bottom:env(safe-area-inset-bottom)}.as.open .as-bot{transform:translate(calc(128px - 100vw + 6px),calc((min(74vh,560px) - 34px)*-1));transform:translate(calc(128px - 100vw + 6px),calc((min(74svh,560px) - 34px)*-1))}.as-top div{margin-left:112px}footer{padding-bottom:130px!important}}' +
    '@media(prefers-reduced-motion:reduce){.as *{animation:none!important;transition:none!important}}';
  document.head.appendChild(css);

  var root = document.createElement('div'); root.className = 'as away';
  root.innerHTML = '<div class="as-box" role="dialog" aria-label="Помощник Halal Code"><div class="as-top"><div><b>Помощник</b><span>Ответит про курс</span></div><button class="as-x" type="button" aria-label="Закрыть чат">×</button></div><div class="as-log" role="log" aria-live="polite"></div><div class="as-q"></div><form class="as-f"><input type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Напиши свой вопрос" aria-label="Вопрос помощнику"><button type="submit" aria-label="Отправить"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div><div class="as-bot"><canvas aria-hidden="true"></canvas><button class="as-hit" type="button" aria-label="Открыть чат с помощником" aria-expanded="false"></button></div>';
  document.body.appendChild(root);
  var log = $('.as-log', root), chips = $('.as-q', root), form = $('.as-f', root), input = $('input', root), hit = $('.as-hit', root), bot = null, open = false, busy = 0, asked = {};

  function msg(html, me) { var m = document.createElement('div'); m.className = 'as-m' + (me ? ' me' : ''); if (me) m.textContent = html; else m.innerHTML = html; all('a', m).forEach(function (a) { if (!/^#/.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noopener'; } }); log.appendChild(m); log.scrollTop = me ? log.scrollHeight : m.offsetTop - log.offsetTop - 12; return m; }
  function offer(ids) { chips.innerHTML = ''; ids.filter(function (i) { return KB[i] && KB[i].q; }).slice(0, 6).forEach(function (i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = KB[i].q; b.onclick = function () { ask(KB[i].q, i); }; chips.appendChild(b); }); }
  function ask(q, id) {
    if (busy) return; busy = 1; msg(q, true); chips.innerHTML = '';
    var f = find(q), hits = id ? [id] : f.hits; if (hits.length > 1) hits = hits.filter(function (h) { return h !== 'hi' && h !== 'ty'; });
    var d = msg('<span class="as-dots">Печатает…</span>'); if (bot) bot.mood('think');
    setTimeout(function () {
      d.remove(); busy = 0; var top = hits[0];
      if (top) { asked[top] = 1; msg(KB[top].a(f.s)); if (bot) { bot.mood('happy'); setTimeout(function () { bot.mood('idle'); }, 1800); } offer(hits.slice(1, 2).concat(NEXT[top] || FIRST).filter(function (x, i, a) { return !asked[x] && a.indexOf(x) === i; })); }
      else { msg('<p>На это у меня нет точного ответа, а придумывать не буду. Лучше спроси Айнура, он ответит лично.</p>' + go(TG + '?text=' + encodeURIComponent(q), 'Отправить вопрос Айнуру')); if (bot) bot.mood('idle'); offer(['price', 'program', 'start']); }
    }, 650);
  }
  function toggle(v) {
    open = v; root.classList.toggle('open', v); hit.setAttribute('aria-expanded', v); hit.tabIndex = v ? -1 : 0; hush(); place();
    if (v) { if (!log.children.length) { msg('<p>Ассаламу алейкум! Я помощник Halal Code. Спроси меня о курсе или выбери вопрос ниже.</p>'); offer(FIRST); } if (bot) bot.wave(); if (matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true }); }
    else if (root.contains(document.activeElement)) hit.focus({ preventScroll: true });
  }
  hit.onclick = function () { toggle(true); }; $('.as-x', root).onclick = function () { toggle(false); };
  form.onsubmit = function (e) { e.preventDefault(); var q = input.value.trim(); if (!q || busy) return; input.value = ''; ask(q); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) toggle(false); });
  log.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && innerWidth <= 720) toggle(false); });

  /* подсказка один раз за визит */
  var say = null;
  function hush() { if (say) { say.remove(); say = null; } }
  function hello() {
    try { if (sessionStorage.asSaid) return; sessionStorage.asSaid = 1; } catch (e) {}
    if (open) return; say = document.createElement('div'); say.className = 'as-say'; say.innerHTML = '<button type="button">Есть вопрос о курсе? Спроси меня</button><button type="button" class="x" aria-label="Скрыть подсказку">×</button>';
    say.firstChild.onclick = function () { toggle(true); }; say.lastChild.onclick = hush; root.appendChild(say); if (bot) bot.wave(); setTimeout(hush, 9000);
  }
  /* не закрываем первый экран, а на телефоне ещё и форму заявки */
  var atForm = false, ready = false;
  function place() { var small = innerWidth <= 720; root.classList.toggle('away', !ready || (!open && (scrollY < innerHeight * (small ? .6 : .3) || (small && atForm)))); if (bot) (root.classList.contains('away') || document.hidden) ? bot.stop() : bot.start(); }
  if ($('#leadForm') && window.IntersectionObserver) new IntersectionObserver(function (e) { atForm = e[0].isIntersecting; place(); }).observe($('#leadForm'));
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); document.addEventListener('visibilitychange', place);

  function flat() { var c = $('canvas', root), i = new Image(); i.src = 'v3/media/sky/fly1.webp'; i.alt = ''; c.replaceWith(i); }
  function boot() {
    import('./robot.js?v=5').then(function (m) { return m.create($('canvas', root)); }).then(function (b) { bot = b; window.assistBot = b; }).catch(flat).then(function () {
      ready = true; place(); var shown = false;
      (function wait() { if (shown) return; if (!root.classList.contains('away')) { shown = true; setTimeout(hello, 3500); } else setTimeout(wait, 800); })();
    });
  }
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(boot, { timeout: 2500 }); }
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
