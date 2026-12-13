/* Scene graph of the course "Как победить прокрастинацию" */
(function (w) {
  'use strict';
  var S = {}, ORDER = [];
  var I = function (n) { return 'assets/img/' + n + '.webp'; };
  function add(id, o) { o.id = id; S[id] = o; ORDER.push(id); return o; }
  function L(inner, cls) { return '<div class="L ' + (cls || '') + '">' + inner + '</div>'; }
  function img(n, c, st) { return '<img class="img ' + (c || '') + '" src="' + I(n) + '" alt="" ' + (st ? 'style="' + st + '"' : '') + '>'; }
  function chip(t) { return '<div class="chip">' + t + '</div>'; }
  var NAR = 'Рассказчик', HIK = 'Гикки', ART = 'Артур', MON = 'Крастинос';
  var WHO = {}; WHO[NAR] = 'nar'; WHO[HIK] = ''; WHO[ART] = 'art'; WHO[MON] = 'mon'; WHO['???'] = 'unk';

  /* helper: dialog scene */
  function D(id, who, text, next, o) {
    o = o || {};
    o.t = 'dlg'; o.who = who; o.whoc = WHO[who]; o.text = text; o.next = next;
    return add(id, o);
  }
  function C(id, opts, o) { o = o || {}; o.t = 'choice'; o.opts = opts; return add(id, o); }
  function H(id, html, next, o) { o = o || {}; o.t = 'html'; o.html = html; o.next = next; return add(id, o); }
  var hk = function (p) { return { img: p, side: 'r' }; };

  /* ---------------- ПРОЛОГ ---------------- */
  add('p0', { t: 'cover', tr: true });
  add('p1', { t: 'splash', logo: 'logo_club', next: 'p2', auto: 2200, tr: true, ch: 0 });
  add('p2', { t: 'splash', logo: 'logo_samokat', next: 'p3', auto: 2200, tr: true, ch: 0 });
  add('p3', { t: 'splash', word: 'ПРЕДСТАВЛЯЮТ', next: 'p5', auto: 2200, tr: true, ch: 0 });
  D('p5', NAR, 'Эта история пойдёт о специалисте из отдела обучения по имени Артур. Он страдал от прокрастинации, хотя сам этого не понимал', 'p6', { bgc: '#000', card: true, ch: 0 });
  D('p6', ART, 'Блин! Я уже 3 недели не могу выполнить эту несчастную задачу. Отговорок уже просто не осталось, а дедлайн через пару дней! \nА-А-А! Чё делать, чё делать…', 'p7', { bg: 'bg_desk', char: hk('artur_shock'), ch: 0 });
  add('p7', { t: 'html', bg: 'bg_desk_popup', html: '', next: 'p8', auto: 1100, tr: true, ch: 0 });
  D('p8', NAR, 'А ещё наш герой был крайне невнимательным, потому что соглашался со всеми предложениями из всплывающих окон', 'p9',
    { bg: 'bg_desk_popup', tut: ['Обучение', 'Чтобы взаимодействовать с объектами и передвигаться далее, используй мышь. Наведи курсор на объект и нажми ЛКМ'], ch: 0 });
  add('p9', { t: 'popup', bg: 'bg_desk_popup', next: 'p10', ch: 0,
    tut: ['Обучение', 'Чтобы взаимодействовать с объектами и передвигаться далее, используй мышь. Наведи курсор на объект и нажми ЛКМ'] });
  add('p10', { t: 'video', src: 'assets/video/intro.mp4', poster: 'assets/video/poster.jpg', next: 'c1_a', unlock: ['ch1'], tr: true, ch: 0 });
  add('menu', { t: 'menu', tr: true });
  add('chapters', { t: 'chapters', tr: true });
  add('bye', { t: 'bye', tr: true });

  /* ---------------- ГЛАВА 1 ---------------- */
  D('c1_a', '???', 'О! Привет! В первый раз тут? Никогда тебя не видел до этого…', 'c1_q1', { bg: 'room', char: hk('hikki_happy'), ch: 1 });
  C('c1_q1', [['Кто ты и куда я попал?', 'c1_1'], ['Ты что, говорящий кот?!', 'c1_2'], ['Что это за место?', 'c1_3']], { bg: 'room', ch: 1 });
  D('c1_1', HIK, 'Это тайная комната прокрастинации, вход в неё доступен лишь истинным гуру прокрастинации и сэнсэйям потерянных дедлайнов. А я Гикки, это мой бункер, так сказать, хе-хе', 'c1_q2', { bg: 'room', char: hk('hikki_happy'), ch: 1 });
  D('c1_2', HIK, 'Ага, а ещё у этого кота есть имя. Меня зовут Гикки. А это тайная комната прокрастинации. Добро пожаловать…', 'c1_q2', { bg: 'room', char: hk('hikki_worried'), ch: 1 });
  D('c1_3', HIK, 'Это тайная комната прокрастинации. Вход в неё доступен, если ты достигаешь высокого уровня прокрастинации. Меня зовут Гикки и я тут живу :)', 'c1_q2', { bg: 'room', char: hk('hikki_smile'), ch: 1 });
  C('c1_q2', [['Я себя ненавижу! Надо было закончить этот проект сразу, а не постоянно откладывать!', 'c1_4'], ['Как мне теперь выбраться отсюда?!', 'c1_5'], ['Я останусь тут навсегда?', 'c1_6']], { bg: 'room', ch: 1 });
  D('c1_4', HIK, 'Welcome to the family, son! Не надо стесняться, все прокрастинируют! А те, кто говорят, что не делают этого, делают ещё больше! Давай лучше я помогу тебе разобраться, что это вообще такое и даже дам пару советов, как перестать прокрастинировать. Хотя, как видишь, мне это не очень помогает', 'c1_sit', { bg: 'room', char: hk('hikki_happy'), ch: 1 });
  D('c1_5', HIK, 'Нууу… Чтобы выбраться из этой комнаты, тебе нужно перестать прокрастинировать. Я помогу тебе чем смогу, расскажу, что это и как с этим бороться. А дальше ты уже сам, мне и тут хорошо :)', 'c1_sit', { bg: 'room', char: hk('hikki_laugh'), ch: 1 });
  D('c1_6', HIK, 'Тебе виднее. Если сможешь побороть себя и перестанешь прокрастинировать, то сможешь отсюда удрать. Я расскажу тебе, всё, что знаю о прокрастинации, но сможешь ли ты выбраться, будет зависеть только от тебя', 'c1_sit', { bg: 'room', char: hk('hikki_smile'), ch: 1 });
  add('c1_sit', { t: 'html', bg: 'bg_room', html: '<div class="L col" style="justify-content:flex-end;padding-bottom:70px"></div>', btn: 'Сесть', mid: true, next: 'l1_1', ch: 1 });

  /* ---------------- УРОК 1: ЧТО ТАКОЕ ПРОКРАСТИНАЦИЯ ---------------- */
  H('l1_1', L('<div class="t pop">' + chip('Что такое прокрастинация') + '<div class="bubble tr"><h2 class="sm" style="margin-bottom:14px"><em>ПРОКРАСТИНАЦИЯ</em></h2><div class="p">ЭТО КОГДА ТЫ ДО ПОСЛЕДНЕГО ОТКЛАДЫВАЕШЬ ВАЖНЫЕ ДЕЛА, ДАЖЕ САМЫЕ ВАЖНЫЕ</div></div></div>' + img('hikki_pixel', 'pop d1', 'max-height:500px')), 'l1_2', { ch: 2 });
  H('l1_2', L('<div class="big pop" style="max-width:900px">ИЗ-ЗА ЭТОГО ТВОЯ ЖИЗНЬ <em>РУШИТСЯ</em> И ВСЁ ИДЁТ НЕ ПО ПЛАНУ</div>', 'col'), 'l1_3', { auto: 3200, ch: 2 });
  H('l1_3', L('<div class="p pop" style="font-size:30px">ИЗ-ЗА ЭТОГО ТВОЯ ЖИЗНЬ РУШИТСЯ И ВСЁ ИДЁТ НЕ ПО ПЛАНУ</div><div class="bubble pop d1" style="background:var(--pink);color:#fff;font-size:30px">ПОЛУЧАЕТСЯ, ТЫ ЛЕНТЯЙ И МЕСТО ТВОЁ НА СВАЛКЕ?</div><div class="yn pop d2"><button class="btn ghost big" data-go="l1_4">Да</button><button class="btn ghost big" data-go="l1_4">Нет</button></div>', 'col'), null, { ch: 2 });
  H('l1_4', L(img('hikki_pixel', 'pop', 'max-height:460px') + '<div class="t" style="text-align:center"><img class="rainbow pop" src="' + I('rainbow') + '" alt=""><div class="bubble pop d1" style="background:var(--pink);color:#fff;font-size:56px;border-radius:999px;padding:22px 40px">КОНЕЧНО ЖЕ НЕТ!</div></div>'), 'l1_5', { btn: 'Почему?', ch: 2 });
  H('l1_5', '<div class="peekglow"></div><img class="peek" src="' + I('silhouette') + '" alt="">' +
    '<div class="bg kb fgl" style="background-image:url(' + I('forest_fg') + ')"></div>' +
    '<div class="L peekL"><div class="bubble tr pop" style="position:absolute;left:560px;top:150px;width:330px;font-size:26px;text-transform:none;font-weight:800">Но почему так происходит?</div>' +
    '<div class="p n pop d1" style="position:absolute;left:90px;top:300px;width:620px;color:#fff;font-weight:600;font-size:30px;line-height:1.45;text-transform:none">Прокрастинация часто приносит с собой мучительное чувство тревоги, и чем дольше ты откладываешь дела, тем сильнее эта тревога тебя сжимает в своих тисках</div></div>', 'l1_6', { bg: 'bg_forest', ch: 2 });
  H('l1_6', L('<div class="big pop" style="font-size:52px;max-width:980px">ПРЕДСТАВЬ, ЧТО В ТВОЕЙ ГОЛОВЕ ЖИВУТ <em>2 ЧЕЛОВЕКА</em>, КОТОРЫЕ ПРИНИМАЮТ РЕШЕНИЯ, КАК В МУЛЬТФИЛЬМЕ <em>«ГОЛОВОЛОМКА»</em></div>', 'col'), 'l1_7', { auto: 4200, ch: 2 });
  var GHEAD = '<h2 class="sm" style="position:absolute;top:52px;left:0;right:0;text-align:center">«ГОЛОВОЛОМКА»</h2>';
  var CHILL = '<div class="c pop"><img src="' + I('capy') + '" alt="" style="filter:drop-shadow(0 0 22px rgba(80,230,120,.75))"><span class="g">ЧИЛОВЫЙ ПАРЕНЬ</span></div>';
  var INTERN = '<div class="c pop d1"><img src="' + I('shiba') + '" alt=""><span style="color:var(--pink)">СТАЖЁР</span></div>';
  var CHILL_PICK = '<button class="c pickc pop" data-go="l1_8"><img src="' + I('capy') + '" alt="" style="filter:drop-shadow(0 0 22px rgba(80,230,120,.75))"><span class="g">ЧИЛОВЫЙ ПАРЕНЬ</span></button>';
  var INTERN_PICK = '<button class="c pickc pop d1" data-act="na"><img src="' + I('shiba') + '" alt=""><span style="color:var(--pink)">СТАЖЁР</span></button>';
  H('l1_7', GHEAD + L('<div class="cols" style="padding-top:40px;max-width:760px">' + CHILL_PICK + INTERN_PICK + '</div>') + '<div class="mechhint"><div class="hint">ВЫБЕРИ ПЕРСОНАЖА</div></div>', 'l1_8', { ch: 2 });
  H('l1_8', GHEAD + L('<div class="cols" style="align-items:center;max-width:1000px;padding-top:30px">' + CHILL + '<div class="bubble tl pop d1" style="flex:1.4">ОН ДУМАЕТ ТОЛЬКО О СОБСТВЕННОМ КОМФОРТЕ И ДАЖЕ В КРИТИЧЕСКИХ СИТУАЦИЯХ НЕ ПОДПУСКАЕТ СТАЖЁРА К РАБОТЕ</div></div>'), 'l1_9', { ch: 2 });
  H('l1_9', GHEAD + L('<div class="cols" style="align-items:center;max-width:1000px;padding-top:30px"><div class="bubble tr pop" style="flex:1.4">НО КОГДА НАСТУПАЕТ КРАЙНИЙ СРОК, ЭТОТ БЕЗОТВЕТСТВЕННЫЙ ТИП ПРОСТО ИСЧЕЗАЕТ, БРОСАЯ НОВИЧКА ОДНОГО РАЗБИРАТЬСЯ С ПОСЛЕДСТВИЯМИ</div>' + INTERN + '</div>'), 'l1_10', { ch: 2 });
  H('l1_10', L('<div class="bubble pop" style="background:var(--pink);color:#fff;font-size:50px;border-radius:999px;padding:28px 56px">А ТЕПЕРЬ ДАВАЙ НА НАУЧНОМ</div>', 'col'), 'l1_11', { auto: 2200, ch: 2 });
  H('l1_11', L('<div class="bubble pop" style="background:var(--pink);color:#fff;font-size:34px;border-radius:999px;padding:16px 40px">А ТЕПЕРЬ ДАВАЙ НА НАУЧНОМ</div><div class="p pop d1" style="max-width:980px;font-size:34px;line-height:1.4"><span class="g">ЧИЛОВЫЙ ПАРЕНЬ</span> И <em>СТАЖЁР</em> – ЭТО АЛЛЕГОРИЯ НА 2 ОТДЕЛА ГОЛОВНОГО МОЗГА, <span class="g">ЛИМБИЧЕСКАЯ СИСТЕМА</span> И <em>ПРЕФРОНТАЛЬНАЯ КОРА</em></div>', 'col'), 'l1_12', { btn: 'Что это значит?', ch: 2 });
  H('l1_12', GHEAD.replace('«ГОЛОВОЛОМКА»', 'А ТЕПЕРЬ ДАВАЙ НА НАУЧНОМ') + L('<div class="cols" style="align-items:stretch;gap:34px;padding-top:30px">' +
    '<div class="card pop" style="flex:1;display:flex;gap:18px;align-items:flex-start"><img src="' + I('capy') + '" alt="" style="height:190px"><div><h3 class="g" style="font:900 24px/1.1 var(--f-head);text-transform:uppercase">ЛИМБИЧЕСКАЯ СИСТЕМА</h3><div class="chip y" style="margin:8px 0;font-size:15px;padding:5px 9px">СУЩЕСТВУЕТ 60 МЛН ЛЕТ</div><p class="p n" style="font-size:16px;font-weight:700;text-transform:uppercase;line-height:1.4">УЧАСТОК МОЗГА, ОТВЕЧАЮЩИЙ ЗА ЭМОЦИИ И ЧУВСТВА, ОНА ПОМОГАЕТ ОТЛИЧИТЬ УДОВОЛЬСТВИЯ И ОПАСНОСТИ, И ЯВЛЯЕТСЯ ВАЖНЫМ ИНСТРУМЕНТОМ ДЛЯ ВЫЖИВАНИЯ</p></div></div>' +
    '<div class="card pop d1" style="flex:1;display:flex;gap:18px;align-items:flex-start"><img src="' + I('shiba') + '" alt="" style="height:150px"><div><h3 style="font:900 24px/1.1 var(--f-head);text-transform:uppercase;color:var(--pink)">ПРЕФРОНТАЛЬНАЯ КОРА</h3><div class="chip y" style="margin:8px 0;font-size:15px;padding:5px 9px">СУЩЕСТВУЕТ 300 ТЫС ЛЕТ</div><p class="p n" style="font-size:16px;font-weight:700;text-transform:uppercase;line-height:1.4">ОТВЕЧАЕТ ЗА ПЛАНИРОВАНИЕ, ПРИНЯТИЕ РЕШЕНИЙ, КОНТРОЛЬ И РЕАГИРОВАНИЕ. СЧИТАЕТСЯ, ЧТО ОНА ПОЛНОСТЬЮ ФОРМИРУЕТСЯ ТОЛЬКО К 20-25 ГОДАМ. ОНА МОЛОДАЯ И НЕ ВСЕГДА СПРАВЛЯЕТСЯ С НАГРУЗКОЙ, В РЕЗУЛЬТАТЕ ЧЕГО МЫ И ПРОКРАСТИНИРУЕМ</p></div></div></div>'), 'c2_a', { ch: 2 });

  /* ---------------- ГЛАВА 2 ---------------- */
  D('c2_a', HIK, 'Теперь ты понял, что такое прокрастинация?', 'c2_q1', { bg: 'room', char: hk('hikki_happy'), ch: 3 });
  C('c2_q1', [['Да, теперь всё ясно', 'c2_b'], ['Да. Никогда не думал, что это так работает', 'c2_b'], ['Вроде бы становится понятнее', 'c2_b']], { bg: 'room', ch: 3 });
  D('c2_b', HIK, 'Ну отлично, теперь ты хотя бы понимаешь, кто твой враг…Разве что ты только не видел его в лицо…', 'c2_q2', { bg: 'room', char: hk('hikki_laugh'), ch: 3 });
  C('c2_q2', [['О чём ты говоришь?', 'c2_1'], ['Кого не видел?', 'c2_3'], ['Что это значит?', 'c2_2']], { bg: 'room', ch: 3 });
  D('c2_1', HIK, 'Я же тебе говорил. Я снимаю эту комнату. Её владелец – Крастинос, дух прокрастинации. Хотя он больше похож на монстра. Он не любит, когда его так называют :(', 'c2_c', { bg: 'room', char: hk('hikki_laugh'), ch: 3 });
  D('c2_2', HIK, 'А значит это то, что в любой момент может прийти арендодатель этой комнаты… Его имя Крастинос, дух прокрастинации. Я тут на птичьих правах, вроде никто не против :) ', 'c2_c', { bg: 'room', char: hk('hikki_laugh'), ch: 3 });
  D('c2_3', HIK, 'Это Крастинос, дух прокрастинации. Он владеет этой комнатой, но заходит сюда довольно редко. Чаще всего он обитает в мире людей. Жуткий тип! Когда он приходит, у меня мурашки по коже…', 'c2_c', { bg: 'room', char: hk('hikki_laugh'), ch: 3 });
  D('c2_c', HIK, 'А теперь, давай я расскажу тебе, почему мы прокрастинируем', 'l2_1', { bg: 'room', char: hk('hikki_laugh'), ch: 3 });

  /* ---------------- УРОК 2: ПОЧЕМУ МЫ ПРОКРАСТИНИРУЕМ ---------------- */
  var HBUB = function (txt, cls) { return L('<div class="bubble tr pop ' + (cls || '') + '" style="flex:1.6">' + txt + '</div>' + img('hikki_pixel', 'pop d1', 'max-height:500px')); };
  H('l2_1', HBUB('КОГДА ТЫ ПОПАДАЕШЬ В ЛОВУШКУ ПРОКРАСТИНАЦИИ, ТЫ НЕ МОЖЕШЬ ДЕЛАТЬ ВАЖНЫЕ ДЕЛА. КАК ЭТО РАБОТАЕТ?'), 'l2_2', { ch: 4 });
  H('l2_2', L('<div class="big pop" style="font-size:50px;max-width:980px">ПРЕДСТАВЬ, ПЕРЕД ТОБОЙ <em>ГИГАНТСКАЯ ЗАДАЧА</em> И У ТЕБЯ НЕТ НИКАКОГО ЖЕЛАНИЯ ЕЁ ДЕЛАТЬ</div>', 'col'), 'l2_3', { auto: 3800, ch: 4 });
  H('l2_3', L('<div class="c pop" style="display:flex;flex-direction:column;align-items:center;gap:14px"><img src="' + I('blob') + '" alt="" style="width:420px;image-rendering:pixelated"><span class="chip" style="font-size:28px;margin:0">ЗАДАЧА</span></div><div class="c pop d1" style="display:flex;flex-direction:column;align-items:center;gap:14px"><img src="' + I('artur_sprite') + '" alt="" style="height:300px;image-rendering:pixelated"><span class="chip" style="font-size:28px;margin:0;background:var(--pink);color:#fff">ТЫ</span></div>', 'cc'), 'l2_4', { auto: 3000, ch: 4 });
  var SCARED = '<img class="pop" src="' + I('emoji_scared') + '" alt="" style="position:absolute;left:70px;top:60px;width:140px"><img class="pop d1" src="' + I('emoji_sleep') + '" alt="" style="position:absolute;right:70px;bottom:110px;width:140px">';
  H('l2_4', SCARED + L('<div class="p n pop" style="max-width:820px;text-align:center;font-size:38px;font-weight:800">Тебе скучно, страшно, ты пытаешься сбежать от этих эмоций и поэтому:</div>', 'col'), 'l2_5', { btn: 'Что?', ch: 4 });
  var C3 = [['phone', 'Ты листаешь тик токи'], ['netflix', 'Смотришь сериалы'], ['cleaning', 'Внезапно решаешь убраться']];
  function cols3(n, dim) {
    var h = '<div class="p n" style="position:absolute;top:44px;left:0;right:0;text-align:center;font-size:25px;font-weight:800;padding:0 120px">Тебе скучно, страшно, ты пытаешься сбежать от этих эмоций и поэтому:</div><div class="L" style="padding-top:110px"><div class="cols" style="' + (dim ? 'opacity:.25;filter:blur(1px)' : '') + '">';
    for (var i = 0; i < 3; i++) {
      if (i) h += '<div class="sep"></div>';
      h += (i < n) ? '<div class="c pop"><img class="stk" src="' + I(C3[i][0]) + '" alt=""><span>' + C3[i][1] + '</span></div>' : '<div class="c"></div>';
    }
    return h + '</div></div>';
  }
  H('l2_5', cols3(1), 'l2_6', { auto: 2200, ch: 4 });
  H('l2_6', cols3(2), 'l2_7', { auto: 2200, ch: 4 });
  H('l2_7', cols3(3), 'l2_8', { btn: 'Короче…', ch: 4 });
  H('l2_8', cols3(3, true) + '<div class="L" style="gap:10px">' + img('hikki_pixel', 'pop', 'max-height:560px') + '<div class="bubble pop d1" style="background:#fff;font-size:52px;border-radius:40px;padding:26px 46px">В ОБЩЕМ,<br><em>ПРОКРАСТИНИРУЕШЬ</em></div></div>', 'l2_9', { auto: 3000, ch: 4 });
  H('l2_9', '<h2 class="sm" style="position:absolute;top:40px;left:0;right:0;text-align:center"><em>ВНУТРЕННИЙ ГОЛОС</em> ШЕПЧЕТ:</h2>' + L('<div style="position:relative;flex:1;display:flex;justify-content:center"><img src="' + I('heads') + '" alt="" style="height:380px" class="pop stk"><div class="bubble bl pop d1" style="position:absolute;left:60px;top:-30px;width:330px;font-size:19px;padding:18px 22px;text-transform:none;font-family:var(--f-body);font-weight:700">Дедлайн уже близко, а ты, бездельник, так ничего и не сделал!</div></div>' + img('artur_shout', 'pop d1', 'max-height:500px')), 'l2_10', { ch: 4 });
  H('l2_10', L('<div class="p pop" style="max-width:1000px;text-align:center;font-size:34px">НАКАТЫВАЕТ НОВАЯ ВОЛНА <em>НЕГАТИВНЫХ ЭМОЦИЙ</em>, СТРАХ УСИЛИВАЕТСЯ И ТЕПЕРЬ ТЫ ВООБЩЕ НЕ ХОЧЕШЬ НИЧЕГО ДЕЛАТЬ</div><img class="pop d1 stk" src="' + I('smileys') + '" alt="" style="width:760px;max-width:90%">', 'col'), 'l2_11', { ch: 4 });
  H('l2_11', L(img('rip', 'pop stk', 'max-height:340px') + '<div class="t"><div class="p pop d1" style="font-size:40px">ТОЛЬКО ПРОВАЛИТЬСЯ ПОД ЗЕМЛЮ <em>ОТ ЧУВСТВА ВИНЫ</em></div></div>'), 'l2_12', { btn: 'Это точно…', ch: 4 });
  H('l2_12', HBUB('И ТАК ПО КРУГУ, ПОКА НЕ НАСТУПИТ ДЕДЛАЙН, КОТОРЫЙ НАПОМНИТ, ЧТО БЕЖАТЬ УЖЕ НЕКУДА'), 'l2_13', { ch: 4 });
  H('l2_13', L('<div class="card pop" style="padding:30px 46px"><div class="p n" style="font-size:30px;font-weight:800">НА САМОМ ДЕЛЕ,</div><div class="big" style="font-size:48px;margin-top:8px">ПРОКРАСТИНАЦИЯ – ЭТО <em>ЛИШЬ СИМПТОМ</em></div></div><div class="p pop d1" style="font-size:28px">ЕСЛИ ОНА ПОЯВЛЯЕТСЯ, ЗНАЧИТ С <em>ТОБОЙ</em> ЧТО-ТО НЕ ТАК</div>', 'col'), 'l2_14', { btn: 'Это как?…', ch: 4 });
  H('l2_14', L('<div class="big pop" style="font-size:52px;max-width:900px"><em>ЗРИ В КОРЕНЬ</em>, ПОЧЕМУ ЗАДАЧА КАЖЕТСЯ ТЕБЕ НЕПОСИЛЬНОЙ?</div>', 'col'), 'l2_15', { btn: 'Например?', ch: 4 });
  var Q3 = [['meme_face', 'Может она <em>не соответствует</em> твоим ценностям?'], ['this_is_fine', 'Или ты эмоционально <em>выгорел</em> и тебе нужен отдых?'], ['old_men', 'А может, ты <em>боишься</em> допускать ошибки, потому что родители лупили ремнём за плохие оценки в детстве?']];
  function cols3b(n) {
    var h = '<div class="L" style="padding-top:60px"><div class="cols" style="align-items:flex-end;max-width:1100px">';
    for (var i = 0; i < 3; i++) {
      if (i) h += '<div class="sep"></div>';
      h += (i < n) ? '<div class="c cc pop" style="font-size:22px;font-weight:700"><img class="' + (Q3[i][0] === 'old_men' ? 'bigpic' : 'stk') + '" src="' + I(Q3[i][0]) + '" alt="" style="height:' + (Q3[i][0] === 'old_men' ? 310 : 220) + 'px"><span>' + Q3[i][1] + '</span></div>' : '<div class="c"></div>';
    }
    return h + '</div></div>';
  }
  H('l2_15', cols3b(1), 'l2_16', { auto: 2400, ch: 4 });
  H('l2_16', cols3b(2), 'l2_17', { auto: 2400, ch: 4 });
  H('l2_17', cols3b(3), 'l2_18', { btn: 'Понятно', ch: 4 });
  H('l2_18', HBUB('РАСПОЗНАЙ ИСТИННУЮ ПРИЧИНУ ПРОКРАСТИНАЦИИ И ТОГДА ТЫ СМОЖЕШЬ РАЗОБРАТЬСЯ В СЕБЕ, ЧТО ИЗБАВИТ ТЕБЯ ОТ НЕГАТИВНЫХ МЫСЛЕЙ, ПОЖИРАЮЩИХ ИЗНУТРИ'), 'l2_19', { ch: 4 });
  H('l2_19', L('<div class="bubble tr n pop" style="flex:1.5;font-size:24px;text-transform:none;font-family:var(--f-body);font-weight:700;line-height:1.45">А ведь правда! У меня есть товарищ, который готов работать в 2 смены и смотреть 10 часов на то, как режут воду ножницами, только не готовиться к сессии. А дело в том, что он терпеть не может специальность, на которую он учится!</div>' + img('artur_laugh', 'pop d1', 'max-height:520px')), 'c3_a', { ch: 4 });

  /* ---------------- ГЛАВА 3 ---------------- */
  D('c3_a', HIK, 'Отлично! Теперь ты знаешь, почему к людям приходит Крастинос. Надеюсь, что это поможет тебе победить его ', 'c3_st', { bg: 'room', char: hk('hikki_worried'), ch: 5 });
  add('c3_st', { t: 'dlg', who: HIK, whoc: '', text: 'Отлично! Теперь ты знаешь, почему к людям приходит Крастинос. Надеюсь, что это поможет тебе победить его ', bg: 'room', char: hk('hikki_worried'), instant: true, shake: true, snd: 'steps', next: 'c3_m1', auto: 2400, tr: true, noBack: true, ch: 5 });
  D('c3_m1', '???', 'ГИККИ! КОГО ТЫ СЮДА ПРИТАЩИЛ?!', 'c3_b', { bg: 'room', ghost: 'monster_dark', char: hk('hikki_worried'), shake: true, ch: 5 });
  D('c3_b', HIK, 'О чёрт… Это Крастинос! ', 'c3_m2', { bg: 'room', ghost: 'monster_dark', char: hk('hikki_worried'), ch: 5 });
  D('c3_m2', MON, 'ЧТО?! ЧТО ЗДЕСЬ ДЕЛАЕТ ЧЕЛОВЕК?!', 'c3_m3', { bg: 'room', char: { img: 'monster', side: 'r', pix: true }, ch: 5 });
  D('c3_m3', MON, 'ХА-ХА-ХА-ХА! ТЕБЕ НИ ЗА ЧТО НЕ ОСТАНОВИТЬ МЕНЯ И ТЫ БУДЕШЬ ВЕЧНО ОТКЛАДЫВАТЬ СВОИ ДЕЛА.ТЫ НИКОГДА НЕ ВЫПОЛНИШЬ СВОЮ ЗАДАЧУ, ЖАЛКИЙ ЧЕЛОВЕЧИШКА! ', 'c3_fz', { bg: 'room', char: { img: 'monster', side: 'r', pix: true }, ch: 5 });
  add('c3_fz', { t: 'dlg', nodlg: true, bg: 'room', ghost: 'monster_dark', freeze: true, snd: 'freeze', next: 'c3_d', auto: 1800, tr: true, noBack: true, ch: 5 });
  D('c3_d', HIK, 'Ха! Видимо, за долгое время прокрастинации в этой комнате я чему-то научился. Я остановил время, чтобы рассказать тебе про слабости Крастиноса. Давай поторопимся, сколько будет длиться эта заморозка – я не знаю', 'l3_1', { bg: 'room', ghost: 'monster_dark', freeze: true, char: hk('hikki_happy'), ch: 5 });

  /* ---------------- УРОК 3: КАК ПОБЕДИТЬ ПРОКРАСТИНАЦИЮ ---------------- */
  function RND(id, n, next) { return H(id, L('<div class="round pop">РАУНД <em>' + n + '</em></div>', 'col'), next, { auto: 1700, ch: 6 }); }
  function SPLIT(id, n, title, text, im, next, imc) {
    return H(id, L('<div class="t">' + chip('РАУНД ' + n) + '<h1 class="pop" style="margin-bottom:22px">' + title + '</h1><div class="p pop d1" style="font-size:27px;line-height:1.4">' + text + '</div></div>' + img(im, 'pop d2 ' + (imc || ''))), next, { ch: 6 });
  }
  RND('l3_1', 1, 'l3_2');
  SPLIT('l3_2', 1, 'НИЧЕГО <em>НЕ</em> ДЕЛАЙ', 'ХОЧЕШЬ НИЧЕГО НЕ ДЕЛАТЬ? ДА ПОЖАЛУЙСТА! ЗАКРОЙ НОУТБУК, ОТЛОЖИ ТЕЛЕФОН, СЯДЬ НА СТУЛ И НИЧЕГО НЕ ДЕЛАЙ. ТО ЕСТЬ СОВСЕМ НИЧЕГО', 'fox', 'l3_3');
  H('l3_3', L(img('cat', 'pop stk', 'max-width:430px') + '<div class="t"><div class="p pop d1" style="font-size:36px;line-height:1.35">ДОВОЛЬНО СКОРО ТЕБЕ СТАНЕТ <em>СКУЧНО</em> ОТ БЕЗДЕЛЬЯ И ДАЖЕ ТА САМАЯ ЗАДАЧА СТАНЕТ ИНТЕРЕСНОЙ</div></div>'), 'l3_4', { ch: 6 });
  RND('l3_4', 2, 'l3_5');
  SPLIT('l3_5', 2, 'РЕЖЬ <em>ЗАДАЧУ</em>!', 'РАЗДЕЛИ БОЛЬШУЮ ЗАДАЧУ НА МНОГО МАЛЕНЬКИХ. ПОДЕЛИ ЕЁ НА 100 МАЛЕНЬКИХ И РАДУЙСЯ ТОМУ, КАК ЛЕГКО ИХ ДЕЛАТЬ', 'kitten', 'l3_6', 'fr');
  RND('l3_6', 3, 'l3_7');
  SPLIT('l3_7', 3, 'НАЧНИ С <em>НЕПРИЯТНОГО</em>', 'НАЧНИ РАБОТУ С САМОЙ НЕПРИЯТНОЙ ЗАДАЧИ. ЕСЛИ УБИТЬ ПРИЧИНУ ТРЕВОГИ, ТО ОСТАЛЬНАЯ РАБОТА СТАНЕТ НАМНОГО ПРИЯТНЕЕ', 'nose', 'l3_8', 'fr');
  RND('l3_8', 4, 'l3_9');
  H('l3_9', L('<div class="t" style="flex:none;width:100%;text-align:center">' + chip('РАУНД 4') + '<h1 class="pop"><em>УБЕЙ</em> ПЕРФЕКЦИОНИСТА</h1><div class="p pop d1" style="font-size:24px;margin-top:14px">СДЕЛАЙ КРИВО, НО СДЕЛАЙ ХОТЬ ЧТО-ТО. ЛУЧШЕ ВОВРЕМЯ, НО НА ТРОЕЧКУ, ЧЕМ ИДЕАЛЬНО И КОГДА УЖЕ НЕ НАДО </div></div><img class="pop d2 illus" src="' + I('perfect_kill') + '" alt="" style="height:340px;image-rendering:pixelated">', 'col'), 'l3_10', { ch: 6 });
  RND('l3_10', 5, 'l3_11');
  SPLIT('l3_11', 5, 'СДЕЛАЙ ЗА <em>МИНУТУ</em>', 'ОБМАНИ СВОЙ МОЗГ. ГЛУБОКО ВДОХНИ И НАЧНИ ДЕЛАТЬ ТО, ЧТО ПЛАНИРОВАЛ В ТЕЧЕНИЕ ОДНОЙ МИНУТЫ. ОДНА МИНУТА НЕПРИЯТНОГО ЗАНЯТИЯ, НО СКОРЕЕ ВСЕГО, ТЫ УЖЕ НЕ СМОЖЕШЬ ОСТАНОВИТЬСЯ. ', 'brain', 'l3_12');
  RND('l3_12', 6, 'l3_13');
  SPLIT('l3_13', 6, 'ПОЖАЛЕЙ <em>БУДУЩЕГО</em> СЕБЯ', 'ДУМАЕШЬ, ЧТО МОЖНО СЕГОДНЯ ОТДОХНУТЬ, А ПОТОМ ВСЁ ВЫПОЛНИТЬ ЗА ДЕНЬ?', 'think', 'l3_14');
  H('l3_14', L(img('hikki_sad', 'pop', 'max-height:560px') + '<div class="bubble tl pop d1" style="font-size:44px;flex:1.1">ТОГДА У МЕНЯ <em>ПЛОХИЕ НОВОСТИ</em></div>'), 'l3_15', { ch: 6 });
  H('l3_15', L('<img class="img fr pop" src="' + I('tubbies') + '" alt="" style="max-width:380px"><div class="t"><div class="p pop d1" style="font-size:32px;line-height:1.4">ТЫ НЕ ПРОСНЁШЬСЯ <em>ВУНДЕРКИНДОМ</em>. ПОЭТОМУ, ЧТОБЫ НЕ ПРЕВРАТИТЬ СВОЙ ЗАВТРАШНИЙ ДЕНЬ В ПЫТКУ, НАЧНИ ВЫПОЛНЯТЬ ЗАДАЧУ УЖЕ СЕГОДНЯ</div></div>'), 'c4_a', { ch: 6 });

  /* ---------------- ГЛАВА 4: БИТВА ---------------- */
  D('c4_a', HIK, 'Всё. Я больше не могу задерживать его. Надеюсь, что полученные знания помогут тебе в этой битве!', 'c4_b', { bg: 'room', ghost: 'monster_dark', freeze: true, char: hk('hikki_worried'), sound: 'freeze', ch: 7 });
  D('c4_b', MON, 'Что произошло?! Как ты?... НЕ ВАЖНО! ТЕБЕ КОНЕЦ!', 'vs', { bg: 'room', char: { img: 'monster', side: 'r', pix: true }, ch: 7 });
  add('vs', { t: 'vs', next: 'fight', auto: 3000, tr: true, noBack: true, ch: 7 });
  add('fight', { t: 'fightintro', next: 'q1', auto: 2200, tr: true, noBack: true, snd: 'fight', ch: 7 });
  var Q = [
    ['Что такое прокрастинация?', ['Когда ты делаешь все дела заранее', 'Когда ты составляешь подробный план на месяц', 'Когда ты до последнего откладываешь важные дела, даже самые важные', 'Когда ты выполняешь задачи строго по графику'], 2],
    ['Какое утверждение о возрасте формирования префронтальной коры верно?', ['Она формируется к 12-15 годам', 'Она полностью развивается к 20-25 годам', 'Она формируется уже к 5 годам', 'Когда ты выполняешь задачи строго по графику'], 1],
    ['Как лучше всего справиться с огромной задачей?', ['Ждать вдохновения', 'Разбить её на 100 мелких шагов', 'Сделать всё в последний момент', 'Начать с середины'], 1],
    ['Какой принцип противостоит перфекционизму?', ['«Идеал или ничего!»', '«Лучше на троечку, но вовремя»', '«Главное — процесс, а не результат»', '«Сделаю потом, но круто»'], 1],
    ['Что означает «пожалей будущего себя»?', ['Начать сегодня, чтобы завтра не страдать', 'Разрешить себе ничего не делать', 'Винить себя за прокрастинацию', 'Переложить работу на других'], 0]
  ];
  Q.forEach(function (q, i) {
    add('q' + (i + 1), { t: 'quiz', n: i + 1, q: q[0], opts: q[1], correct: q[2], next: i < 4 ? 'q' + (i + 2) : 'win', noBack: true, ch: 7 });
  });
  add('win', { t: 'win', next: 'c4_c', auto: 3600, tr: true, noBack: true, snd: 'win', ch: 7 });
  D('c4_c', MON, 'Не могу поверить! Как у тебя получилось? Никто до этого не смог меня победить! Ведь люди всегда прокрастинировали и будут прокрастинировать, но ТЫ, ты аномалия!  Уходи отсюда и больше никогда не возвращайся!  ', 'c4_d', { bg: 'room', char: { img: 'monster', side: 'r', pix: true }, ch: 7, noBack: true });
  D('c4_d', HIK, 'Ну вот и всё, видимо, пора прощаться. Ты смог победить Крастиноса, а значит ты сможешь доделать свой проект в сроки. Я, наверное, даже буду скучать, поэтому заскакивай, как будет время. Пока!', 'c4_e', { bg: 'room', char: hk('hikki_lol'), ch: 7 });
  add('c4_e', { t: 'html', bg: 'bg_room', html: '<div class="L"></div>', btn: 'Уйти', mid: true, next: 'fin', ch: 7 });
  add('fin', { t: 'final', ch: 8, noBack: true });

  /* mechanics & loot */
  S.l3_2.mech = 'idle'; S.l3_5.mech = 'slice'; S.l3_11.mech = 'minute';
  S.l3_3.loot = 1; S.l3_5.loot = 2; S.l3_7.loot = 3; S.l3_9.loot = 4; S.l3_11.loot = 5; S.l3_13.loot = 6;
  var LOOT = ['НИЧЕГО НЕ ДЕЛАЙ', 'РЕЖЬ ЗАДАЧУ!', 'НАЧНИ С НЕПРИЯТНОГО', 'УБЕЙ ПЕРФЕКЦИОНИСТА', 'СДЕЛАЙ ЗА МИНУТУ', 'ПОЖАЛЕЙ БУДУЩЕГО СЕБЯ'];

  w.Course = { loot: LOOT, scenes: S, order: ORDER, I: I, quizLen: Q.length,
    chapters: [
      { id: 'prologue', title: 'Пролог', start: 'p1', th: 'bg_desk' },
      { id: 'ch1', title: 'Глава 1', start: 'c1_a', th: 'bg_room', badge: '1 глава' },
      { id: 'l1', title: 'Что такое прокрастинация', start: 'l1_1', th: 'thumb_lesson1' },
      { id: 'ch2', title: 'Глава 2', start: 'c2_a', th: 'bg_room', badge: '2 глава' },
      { id: 'l2', title: 'Почему мы прокрастинируем', start: 'l2_1', th: 'thumb_lesson2' },
      { id: 'ch3', title: 'Глава 3', start: 'c3_a', th: 'bg_room', badge: '3 глава' },
      { id: 'l3', title: 'Как победить прокрастинацию', start: 'l3_1', th: 'thumb_lesson3' },
      { id: 'ch4', title: 'Глава 4', start: 'c4_a', th: 'arena', badge: '4 глава' }
    ] };
})(window);
