window.addEventListener('load', function () {
  var WHATSAPP_PHONE = '79197695403';

  // Базовые ставки для калькулятора (руб.)
  var RATES = {
    electroPerSqm: 2800,
    plumbingPerSqm: 2200,
    wetZoneBonus: 25000
  };

  var calcType = document.getElementById('calc-type');
  var calcArea = document.getElementById('calc-area');
  var calcWet = document.getElementById('calc-wet');
  var calcTotalEl = document.getElementById('calc-total');
  var sendCalcBtn = document.getElementById('send-calc-wa');
  var leadForm = document.getElementById('lead-form');

  var currentTotal = 325000;

  function formatRub(num) {
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function recalculate() {
    if (!calcType || !calcArea || !calcWet || !calcTotalEl) return;

    var area = parseFloat(calcArea.value) || 0;
    var wet = parseFloat(calcWet.value) || 0;
    var type = calcType.value;

    var sum = 0;
    if (type === 'electro') {
      sum = area * RATES.electroPerSqm;
    } else if (type === 'plumbing') {
      sum = area * RATES.plumbingPerSqm + wet * RATES.wetZoneBonus;
    } else {
      sum = area * (RATES.electroPerSqm + RATES.plumbingPerSqm) + wet * RATES.wetZoneBonus;
    }

    currentTotal = Math.round(sum / 500) * 500;
    calcTotalEl.textContent = formatRub(currentTotal);
  }

  if (calcType) calcType.onchange = recalculate;
  if (calcArea) {
    calcArea.oninput = recalculate;
    calcArea.onchange = recalculate;
    calcArea.onkeyup = recalculate;
  }
  if (calcWet) {
    calcWet.oninput = recalculate;
    calcWet.onchange = recalculate;
    calcWet.onkeyup = recalculate;
  }

  recalculate();

  // Отправка расчета калькулятора в WhatsApp
  if (sendCalcBtn) {
    sendCalcBtn.onclick = function () {
      var typeText = calcType ? calcType.options[calcType.selectedIndex].text : '';
      var msg = 'Здравствуйте! Предварительный расчет с калькулятора ALTRON:\n' +
        '• Работы: ' + typeText + '\n' +
        '• Площадь: ' + (calcArea ? calcArea.value : 0) + ' м², санузлов: ' + (calcWet ? calcWet.value : 0) + '\n' +
        '• Предварительная смета: ' + formatRub(currentTotal) + ' (Без НДС)';
      window.open('https://wa.me' + WHATSAPP_PHONE + '?text=' + encodeURIComponent(msg), '_blank');
    };
  }

  // Отправка заявки с первого экрана в WhatsApp
  if (leadForm) {
    leadForm.onsubmit = function (e) {
      e.preventDefault();
      var name = document.getElementById('lead-name').value.trim();
      var address = document.getElementById('lead-address').value.trim();
      var work = document.getElementById('lead-work').value;

      var msg = 'Здравствуйте! Заявка на аудит и смету (ALTRON):\n' +
        '• Имя: ' + name + '\n' +
        '• Объект / ЖК: ' + address + '\n' +
        '• Интересуют работы: ' + work;
      window.open('https://wa.me' + WHATSAPP_PHONE + '?text=' + encodeURIComponent(msg), '_blank');
    };
  }

  // Копирование реквизитов ИП в буфер обмена
  var copyBtn = document.getElementById('copy-req-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var reqText = [
        'ИП Ливинтир Иван',
        'ИНН: 501823416465 | ОГРНИП: 326774600503141',
        'Юр. адрес: 108849, г. Москва, Внуково р-н, ул. Самуила Маршака, д. 1, кв. 4',
        'Р/с: 40802810800009862837 в АО «ТБанк»',
        'БИК: 044525974 | К/с: 30101810145250000974',
        'Тел.: +7 (919) 769-54-03 | E-mail: ALTRON.MSK@yandex.ru'
      ].join('\n');

      if (navigator.clipboard) {
        navigator.clipboard.writeText(reqText).then(function () {
          var status = document.getElementById('copy-status');
          if (status) {
            status.style.display = 'inline';
            setTimeout(function () { status.style.display = 'none'; }, 3000);
          }
        });
      } else {
        alert(reqText);
      }
    });
  }
});

// Содержимое всплывающих окон для карточек документов
var DOCS_CONTENT = {
  contract: {
    title: 'Договор подряда ИП Ливинтир Иван — Основные условия',
    html: '<ul style="padding-left:18px; display:grid; gap:8px;">' +
      '<li><strong>Предмет (п. 1.1):</strong> электромонтажные работы, сантехника и монтаж отопления или полный комплекс под ключ.</li>' +
      '<li><strong>Налоговый режим (п. 3.1):</strong> УСН (Без НДС). Материалы и оборудование оплачиваются отдельно (п. 3.4).</li>' +
      '<li><strong>Точность сметы (п. 3.2):</strong> допустимое отклонение фактического объема и итоговой стоимости в пределах <strong>±10%</strong> без оформления допсоглашения.</li>' +
      '<li><strong>Юридическая сила переписки (п. 3.5):</strong> согласование допработ в WhatsApp, Telegram или по e-mail имеет юридическую силу.</li>' +
      '<li><strong>Гарантия (п. 6.1):</strong> официальная гарантия на выполненные монтажные работы с даты подписания закрывающих Актов.</li>' +
      '</ul>'
  },
  smeta: {
    title: 'Приложение № 1 — Локальный сметный расчет',
    html: '<p style="margin-bottom:10px;">Неотъемлемая часть Договора подряда, где до старта работ фиксируются:</p>' +
      '<ul style="padding-left:18px; display:grid; gap:8px;">' +
      '<li><strong>Раздел 1. Электромонтажные работы:</strong> прокладка трасс, штробление, сборка электрощита, установка механизмов.</li>' +
      '<li><strong>Раздел 2. Сантехника и отопление:</strong> сборка узла ввода, коллекторные группы, лучевая разводка труб, монтаж инсталляций и радиаторов.</li>' +
      '<li><strong>Финансовый расчет:</strong> итоговая предварительная стоимость работ по смете (Без НДС).</li>' +
      '</ul>'
  },
  act2: {
    title: 'Приложение № 2 — Акт гидростатических испытаний (опрессовки)',
    html: '<p style="margin-bottom:10px;">Оформляется при сдаче систем ХВС, ГВС и коллекторного отопления:</p>' +
      '<ul style="padding-left:18px; display:grid; gap:8px;">' +
      '<li><strong>Протокол давления:</strong> фиксация рабочего и испытательного давления (бар), времени выдержки и отсутствия падения давления.</li>' +
      '<li><strong>Проверка узла ввода:</strong> контроль промывных фильтров, редукторов давления, компенсаторов гидроударов и надвижных гильз.</li>' +
      '<li><strong>Фото-/видеофиксация:</strong> съемка скрытых трубопроводов и показаний манометра до закрытия коммуникаций.</li>' +
      '</ul>'
  },
  act3: {
    title: 'Приложение № 3 — Акт проверки и сдачи-приемки электромонтажа',
    html: '<p style="margin-bottom:10px;">Оформляется при сдаче внутриквартирной электрической сети:</p>' +
      '<ul style="padding-left:18px; display:grid; gap:8px;">' +
      '<li><strong>Проверка щита:</strong> сборка, затяжка клемм, исполнительная маркировка автоматов, тест УЗО и дифавтоматов кнопкой «Тест».</li>' +
      '<li><strong>Прозвонка линий:</strong> проверка розеточных групп, освещения, выделенных силовых линий (варочная панель, духовка, кондиционеры).</li>' +
      '<li><strong>Безопасность:</strong> проверка целостности кабеля, отсутствия утечек тока, контура PE и системы ДСУП + фотофиксация трасс до заделки штроб.</li>' +
      '</ul>'
  }
};

function openDocModal(docKey) {
  var modal = document.getElementById('doc-modal');
  var titleEl = document.getElementById('modal-title');
  var bodyEl = document.getElementById('modal-body');
  if (!modal || !DOCS_CONTENT[docKey]) return;

  titleEl.textContent = DOCS_CONTENT[docKey].title;
  bodyEl.innerHTML = DOCS_CONTENT[docKey].html;
  modal.style.display = 'flex';
}

function closeDocModal() {
  var modal = document.getElementById('doc-modal');
  if (modal) modal.style.display = 'none';
}

window.addEventListener('click', function (e) {
  var modal = document.getElementById('doc-modal');
  if (e.target === modal) closeDocModal();
});
