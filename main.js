var RATES = {
  electroPerSqm: 2800,
  plumbingPerSqm: 2200,
  wetZoneBonus: 25000
};

var currentTotal = 325000;

function formatRub(num) {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
}

function recalculate() {
  var calcType = document.getElementById('calc-type');
  var calcArea = document.getElementById('calc-area');
  var calcWet = document.getElementById('calc-wet');
  var calcTotalEl = document.getElementById('calc-total');
  var hiddenSummary = document.getElementById('calc-hidden-summary');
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

  if (hiddenSummary) {
    var typeText = calcType.options[calcType.selectedIndex].text;
    hiddenSummary.value = typeText + ' | Площадь: ' + area + ' м² | Санузлов: ' + wet + ' | Предварительная смета: ' + formatRub(currentTotal) + ' (Без НДС)';
  }
}

document.addEventListener('input', function (e) {
  if (e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

document.addEventListener('change', function (e) {
  if (e.target.id === 'calc-type' || e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

// Уведомление после успешной отправки формы
if (window.location.search.indexOf('sent=1') !== -1) {
  alert('Спасибо! Ваша заявка отправлена инженеру ALTRON. Мы свяжемся с вами в ближайшее время.');
  window.history.replaceState({}, document.title, window.location.pathname);
}

// Плавный скролл по якорям
document.addEventListener('click', function (e) {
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