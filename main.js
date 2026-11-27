var WHATSAPP_PHONE = '79197695403';

var RATES = {
  electroPerSqm: 2800,
  plumbingPerSqm: 2200,
  wetZoneBonus: 25000
};

var currentTotal = 325000;

function formatRub(num) {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
}

function openWhatsApp(messageText) {
  var url = 'https://whatsapp.com' + WHATSAPP_PHONE + '&text=' + encodeURIComponent(messageText);
  window.open(url, '_blank');
}

function recalculate() {
  var calcType = document.getElementById('calc-type');
  var calcArea = document.getElementById('calc-area');
  var calcWet = document.getElementById('calc-wet');
  var calcTotalEl = document.getElementById('calc-total');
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

document.addEventListener('input', function (e) {
  if (e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

document.addEventListener('change', function (e) {
  if (e.target.id === 'calc-type' || e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

// Верхняя форма заявки -> WhatsApp
document.addEventListener('submit', function (e) {
  if (e.target.id === 'lead-form') {
    e.preventDefault();
    var nameVal = document.getElementById('lead-name') ? document.getElementById('lead-name').value.trim() : '';
    var phoneVal = document.getElementById('lead-phone') ? document.getElementById('lead-phone').value.trim() : '';
    var addrVal = document.getElementById('lead-address') ? document.getElementById('lead-address').value.trim() : '';
    var workVal = document.getElementById('lead-work') ? document.getElementById('lead-work').value : '';

    var msg = 'Здравствуйте! Заявка с сайта ALTRON:\n' +
      '• Имя: ' + nameVal + '\n' +
      '• Телефон: ' + phoneVal + '\n' +
      '• Объект / ЖК: ' + addrVal + '\n' +
      '• Интересуют работы: ' + workVal;

    openWhatsApp(msg);
  }
});

// Кнопка калькулятора -> WhatsApp + плавный скролл по меню
document.addEventListener('click', function (e) {
  if (e.target.closest('#send-calc-wa')) {
    recalculate();
    var calcType = document.getElementById('calc-type');
    var calcArea = document.getElementById('calc-area');
    var calcWet = document.getElementById('calc-wet');
    var typeText = calcType ? calcType.options[calcType.selectedIndex].text : '';

    var msg = 'Здравствуйте! Предварительный расчет с калькулятора ALTRON:\n' +
      '• Работы: ' + typeText + '\n' +
      '• Площадь: ' + (calcArea ? calcArea.value : 0) + ' м², санузлов: ' + (calcWet ? calcWet.value : 0) + '\n' +
      '• Предварительная смета: ' + formatRub(currentTotal) + ' (Без НДС)';

    openWhatsApp(msg);
  }

  var link = e.target.closest('a[href^="#"]');
  if (link) {
    var targetId = link.getAttribute('href');
    if (targetId && targetId !== '#') {
      var targetSection = document.querySelector(targetId);
      if (targetSection) {
        e.preventDefault();
        var header = document.querySelector('header');
        var headerHeight = header ? header.offsetHeight : 0;
        var topPos = targetSection.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;
        window.scrollTo({ top: topPos, behavior: 'smooth' });
      }
    }
  }
});

recalculate();
