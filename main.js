var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzj1cSQyKrhClK960uuKxZVd8CveH_X2ZY5-ZvHDyWhiJTWJ6ByjUJu_EZjaAkzE1TuYA/exec';

function getCalcData() {
  var typeEl = document.getElementById('calc-type');
  var areaEl = document.getElementById('calc-area');
  var wetEl = document.getElementById('calc-wet');
  var totalEl = document.getElementById('calc-total');

  var type = typeEl ? typeEl.value : 'complex';
  var area = areaEl ? (parseFloat(areaEl.value) || 0) : 60;
  var wet = wetEl ? (parseFloat(wetEl.value) || 0) : 1;

  var sum = 0;
  if (type === 'electro') {
    sum = area * 2800;
  } else if (type === 'plumbing') {
    sum = area * 2200 + wet * 25000;
  } else {
    sum = area * 5000 + wet * 25000;
  }

  var total = Math.round(sum / 500) * 500;
  var formatted = String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';

  if (totalEl) {
    totalEl.textContent = formatted;
  }

  return {
    typeText: typeEl ? typeEl.options[typeEl.selectedIndex].text : '',
    area: area,
    wet: wet,
    formatted: formatted
  };
}

function sendToGoogle(payload, btn, statusEl, onDone) {
  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.indexOf('http') !== 0) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.style.color = '#f59e0b';
      statusEl.textContent = 'Сначала вставьте ссылку Google Apps Script в файл main.js';
    }
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Отправка...';
  }

  fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  })
    .then(function () {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#22c55e';
        statusEl.textContent = '✓ Заявка отправлена! Инженер свяжется с вами.';
      }
      if (onDone) onDone();
    })
    .catch(function () {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#ef4444';
        statusEl.textContent = 'Ошибка сети. Позвоните: +7 (919) 769-54-03';
      }
    })
    .finally(function () {
      if (btn) {
        btn.disabled = false;
        btn.textContent = btn.id === 'lead-submit-btn' ? 'Отправить заявку на расчет' : 'Отправить расчет инженеру';
      }
    });
}

document.addEventListener('DOMContentLoaded', function () {
  getCalcData();

  var typeEl = document.getElementById('calc-type');
  var areaEl = document.getElementById('calc-area');
  var wetEl = document.getElementById('calc-wet');

  if (typeEl) typeEl.addEventListener('change', getCalcData);
  if (areaEl) areaEl.addEventListener('input', getCalcData);
  if (wetEl) wetEl.addEventListener('input', getCalcData);

  var leadForm = document.getElementById('lead-form');
  if (leadForm) {
    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('lead-name').value.trim();
      var phone = document.getElementById('lead-phone').value.trim();
      var address = document.getElementById('lead-address').value.trim();
      var work = document.getElementById('lead-work').value;

      sendToGoogle({
        type: 'Заявка с первого экрана',
        name: name,
        phone: phone,
        details: 'Объект: ' + address + ' | Работы: ' + work
      }, document.getElementById('lead-submit-btn'), document.getElementById('lead-status'), function () {
        leadForm.reset();
      });
    });
  }

  var calcBtn = document.getElementById('send-calc-email');
  if (calcBtn) {
    calcBtn.addEventListener('click', function () {
      var data = getCalcData();
      var nameInput = document.getElementById('calc-client-name');
      var phoneInput = document.getElementById('calc-client-phone');
      var statusEl = document.getElementById('calc-status');

      var phone = phoneInput ? phoneInput.value.trim() : '';
      var name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Не указано';

      if (!phone) {
        if (statusEl) {
          statusEl.style.display = 'block';
          statusEl.style.color = '#ef4444';
          statusEl.textContent = 'Укажите телефон для связи.';
        }
        if (phoneInput) phoneInput.focus();
        return;
      }

      sendToGoogle({
        type: 'Расчет с калькулятора',
        name: name,
        phone: phone,
        details: data.typeText + ' | ' + data.area + ' м² | Санузлов: ' + data.wet + ' | Смета: ' + data.formatted
            }, calcBtn, statusEl, function () {
        if (nameInput) nameInput.value = '';
        if (phoneInput) phoneInput.value = '';
      });
    });
  }

  // Выбор готовой сметы (1-, 2-, 3-комн.) -> перенос в форму заявки
  document.querySelectorAll('.pkg-select-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pkgText = btn.getAttribute('data-pkg');
      var addrInput = document.getElementById('lead-address');
      var workSelect = document.getElementById('lead-work');
      var leadFormEl = document.getElementById('lead-form');

      if (workSelect) workSelect.selectedIndex = 0;
      if (addrInput && pkgText) addrInput.value = pkgText;

      if (leadFormEl) {
        leadFormEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var nameInput = document.getElementById('lead-name');
        if (nameInput) nameInput.focus();
      }
    });
  });
    // Открытие галереи ЖК на главной странице
  var hjkModal = document.getElementById('home-jk-modal');
  var hjkFolder = '';
  var hjkTitle = '';
  var hjkIdx = 1;

  function showHomeJkPhoto() {
    if (!hjkFolder) return;
    document.getElementById('hjk-img').src = hjkFolder + hjkIdx + '.jpg';
    document.getElementById('hjk-cap').textContent = hjkTitle + ' — Фото ' + hjkIdx + ' из 4';
  }

  document.querySelectorAll('.home-jk-card').forEach(function (card) {
    card.addEventListener('click', function () {
      hjkFolder = card.getAttribute('data-folder');
      hjkTitle = card.getAttribute('data-title');
      hjkIdx = 1;
      document.getElementById('hjk-loc').textContent = card.getAttribute('data-loc');
      document.getElementById('hjk-title').textContent = hjkTitle;
      showHomeJkPhoto();
      if (hjkModal) hjkModal.style.display = 'flex';
    });
  });

  var hjkPrev = document.getElementById('hjk-prev');
  var hjkNext = document.getElementById('hjk-next');
  var hjkClose = document.getElementById('hjk-close');

  if (hjkPrev) hjkPrev.addEventListener('click', function () { hjkIdx = hjkIdx > 1 ? hjkIdx - 1 : 4; showHomeJkPhoto(); });
  if (hjkNext) hjkNext.addEventListener('click', function () { hjkIdx = hjkIdx < 4 ? hjkIdx + 1 : 1; showHomeJkPhoto(); });
  if (hjkClose) hjkClose.addEventListener('click', function () { hjkModal.style.display = 'none'; });
  if (hjkModal) hjkModal.addEventListener('click', function (e) { if (e.target === hjkModal) hjkModal.style.display = 'none'; });

});

