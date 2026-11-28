(function () {
  var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzj1cSQyKrhClK960uuKxZVd8CveH_X2ZY5-ZvHDyWhiJTWJ6ByjUJu_EZjaAkzE1TuYA/exec';

  // Стили виджета чата
  var style = document.createElement('style');
  style.textContent = [
    '#altron-chat-btn { position:fixed; right:20px; bottom:24px; z-index:990; background:#f59e0b; color:#0b1120; border:none; border-radius:999px; padding:13px 18px; font-weight:700; font-size:14px; cursor:pointer; box-shadow:0 8px 24px rgba(0,0,0,0.45); display:flex; align-items:center; gap:8px; transition:0.2s; }',
    '#altron-chat-btn:hover { background:#d97706; transform:translateY(-2px); }',
    '#altron-chat-box { display:none; position:fixed; right:20px; bottom:84px; z-index:995; width:350px; max-width:calc(100vw - 32px); background:#151f32; border:1px solid #f59e0b; border-radius:16px; overflow:hidden; box-shadow:0 16px 40px rgba(0,0,0,0.65); flex-direction:column; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }',
    '.ac-head { background:#0b1120; padding:14px 16px; border-bottom:1px solid #2d3b55; display:flex; align-items:center; justify-content:space-between; }',
    '.ac-title { color:#f8fafc; font-weight:700; font-size:14px; }',
    '.ac-sub { color:#22c55e; font-size:12px; display:block; }',
    '.ac-close { background:none; border:none; color:#94a3b8; font-size:24px; cursor:pointer; line-height:1; }',
    '.ac-messages { padding:14px; height:270px; overflow-y:auto; display:flex; flex-direction:column; gap:10px; background:#0b1120; }',
    '.ac-msg { max-width:85%; padding:10px 12px; border-radius:12px; font-size:13.5px; line-height:1.45; }',
    '.ac-bot { background:#1e293b; color:#f8fafc; align-self:flex-start; border-bottom-left-radius:4px; }',
    '.ac-user { background:#f59e0b; color:#0b1120; align-self:flex-end; font-weight:500; border-bottom-right-radius:4px; }',
    '.ac-quick { padding:8px 12px; background:#151f32; border-top:1px solid #2d3b55; display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; }',
    '.ac-quick::-webkit-scrollbar { display:none; }',
    '.ac-qbtn { background:#1e293b; color:#f8fafc; border:1px solid #2d3b55; border-radius:999px; padding:5px 11px; font-size:12px; white-space:nowrap; cursor:pointer; }',
    '.ac-qbtn:hover { border-color:#f59e0b; color:#f59e0b; }',
    '.ac-form { display:flex; border-top:1px solid #2d3b55; background:#151f32; padding:8px; gap:8px; }',
    '.ac-input { flex:1; background:#0b1120; border:1px solid #2d3b55; border-radius:8px; padding:9px 11px; color:#f8fafc; font-size:14px; outline:none; }',
    '.ac-send { background:#f59e0b; color:#0b1120; border:none; border-radius:8px; padding:0 14px; font-weight:700; cursor:pointer; }',
    '@media (max-width:768px) { #altron-chat-btn { bottom:74px; right:14px; padding:11px 15px; font-size:13px; } #altron-chat-box { bottom:126px; right:14px; } .ac-input { font-size:16px; } }'
  ].join('\n');
  document.head.appendChild(style);

  // Разметка виджета
  var wrapper = document.createElement('div');
  wrapper.innerHTML =
    '<button type="button" id="altron-chat-btn">💬 Инженер-бот ALTRON</button>' +
    '<div id="altron-chat-box">' +
      '<div class="ac-head">' +
        '<div><span class="ac-title">Помощник ALTRON</span><span class="ac-sub">● Онлайн • Отвечает сразу</span></div>' +
        '<button type="button" class="ac-close" id="ac-close">×</button>' +
      '</div>' +
      '<div class="ac-messages" id="ac-messages"></div>' +
      '<div class="ac-quick" id="ac-quick">' +
        '<button type="button" class="ac-qbtn" data-q="Сколько стоит работа?">Расценки 2026</button>' +
        '<button type="button" class="ac-qbtn" data-q="Работаете по договору?">Договор и гарантия</button>' +
        '<button type="button" class="ac-qbtn" data-q="Куда выезжаете?">Москва и МО</button>' +
        '<button type="button" class="ac-qbtn" data-q="Хочу вызвать инженера">Вызвать инженера</button>' +
      '</div>' +
      '<form class="ac-form" id="ac-form">' +
        '<input type="text" class="ac-input" id="ac-input" placeholder="Напишите вопрос или телефон..." autocomplete="off">' +
        '<button type="submit" class="ac-send">➤</button>' +
      '</form>' +
    '</div>';
  document.body.appendChild(wrapper);

  var chatBtn = document.getElementById('altron-chat-btn');
  var chatBox = document.getElementById('altron-chat-box');
  var closeBtn = document.getElementById('ac-close');
  var msgBox = document.getElementById('ac-messages');
  var chatForm = document.getElementById('ac-form');
  var chatInput = document.getElementById('ac-input');
  var greeted = false;

  function addMessage(text, sender) {
    var div = document.createElement('div');
    div.className = 'ac-msg ' + (sender === 'user' ? 'ac-user' : 'ac-bot');
    div.innerHTML = text;
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function sendPhoneToMail(text) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.indexOf('http') !== 0) return;
    fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        type: 'Заявка из чат-бота',
        name: 'Клиент из чата',
        phone: text,
        details: 'Сообщение в чате: ' + text
      })
    });
  }

  function botReply(userText) {
    var q = userText.toLowerCase();
    var digits = userText.replace(/\D/g, '');

    setTimeout(function () {
      // Если клиент написал номер телефона (от 7 цифр)
      if (digits.length >= 7) {
        sendPhoneToMail(userText);
        addMessage('✓ Спасибо! Передал ваш контакт инженеру ALTRON — свяжемся с вами в ближайшее время.', 'bot');
        return;
      }

      if (q.indexOf('цен') !== -1 || q.indexOf('стои') !== -1 || q.indexOf('прайс') !== -1 || q.indexOf('расцен') !== -1) {
        addMessage('Базовые ориентиры без НДС:<br>• Электрика: от 2 800 ₽/м²<br>• Сантехника и отопление: от 2 200 ₽/м² + 25 000 ₽ за санузел<br>• Точные 89 позиций смотрите в <a href="price.html" style="color:#f59e0b;">Прайс-листе 2026</a>.', 'bot');
      } else if (q.indexOf('договор') !== -1 || q.indexOf('гарант') !== -1 || q.indexOf('акт') !== -1 || q.indexOf('ип') !== -1) {
        addMessage('Работаем официально по договору с ИП Ливинтир Иван (УСН, без НДС). Сдаём скрытые работы по Акту опрессовки и Акту электромонтажа с фотофиксацией. Гарантия — 24 месяца.', 'bot');
      } else if (q.indexOf('выезд') !== -1 || q.indexOf('москв') !== -1 || q.indexOf('мытищ') !== -1 || q.indexOf('где') !== -1) {
        addMessage('Выезжаем по всей Москве и Московской области (Мытищи, Королёв, Пушкино, Химки, Красногорск и др.). Напишите ваш ЖК или номер телефона — сориентируем по срокам!', 'bot');
      } else if (q.indexOf('инженер') !== -1 || q.indexOf('вызв') !== -1 || q.indexOf('замер') !== -1 || q.indexOf('смет') !== -1) {
        addMessage('Оставьте ваш <b>номер телефона</b> прямо здесь в чате (или напишите в <a href="https://t.me" target="_blank" style="color:#f59e0b;">Telegram</a>) — инженер перезвонит и рассчитает смету.', 'bot');
      } else {
        addMessage('Принял! Чтобы инженер ALTRON точно ответил по вашему объекту, напишите здесь ваш <b>номер телефона</b> или позвоните: <a href="tel:+79197695403" style="color:#f59e0b;">+7 (919) 769-54-03</a>.', 'bot');
      }
    }, 450);
  }

  chatBtn.addEventListener('click', function () {
    var isOpen = chatBox.style.display === 'flex';
    chatBox.style.display = isOpen ? 'none' : 'flex';
    if (!greeted) {
      greeted = true;
      addMessage('Здравствуйте! Я инженер-помощник <b>ALTRON</b>. Подскажу по расценкам, договору и срокам монтажа электрики и сантехники. Какой у вас вопрос или ЖК?', 'bot');
    }
  });

  closeBtn.addEventListener('click', function () {
    chatBox.style.display = 'none';
  });

  document.getElementById('ac-quick').addEventListener('click', function (e) {
    if (e.target.classList.contains('ac-qbtn')) {
      var text = e.target.getAttribute('data-q');
      addMessage(text, 'user');
      botReply(text);
    }
  });

  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = chatInput.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    chatInput.value = '';
    botReply(text);
  });
})();
