var WEB3FORMS_KEY = 'c638bbaf-3e09-49a8-9d8e-5cd6ac23eef4';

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

// Пересчёт калькулятора
document.addEventListener('input', function (e) {
  if (e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

document.addEventListener('change', function (e) {
  if (e.target.id === 'calc-type' || e.target.id === 'calc-area' || e.target.id === 'calc-wet') recalculate();
});

// Отправка верхней формы на почту ALTRON.MSK@yandex.ru
document.addEventListener('submit', function (e) {
  if (e.target.id === 'lead-form') {
    e.preventDefault();
    var form = e.target;
    var submitBtn = document.getElementById('lead-submit-btn');
    var statusEl = document.getElementById('lead-status');

    var nameVal = document.getElementById('lead-name') ? document.getElementById('lead-name').value.trim() : '';
    var phoneVal = document.getElementById('lead-phone') ? document.getElementById('lead-phone').value.trim() : '';
    var addrVal = document.getElementById('lead-address') ? document.getElementById('lead-address').value.trim() : '';
    var workVal = document.getElementById('lead-work') ? document.getElementById('lead-work').value : '';

    var payload = {
      access_key: WEB3FORMS_KEY,
      subject: 'Новая заявка с сайта ALTRON',
      from_name: 'Сайт ALTRON',
      Имя: nameVal,
      Телефон: phoneVal,
      Объект_ЖК: addrVal,
      Работы: workVal
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправка...';
    }

    fetch('https://web3forms.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (statusEl) {
          statusEl.style.display = 'block';
          if (data.success) {
            statusEl.style.color = '#22c55e';
            statusEl.textContent = '✓ Заявка отправлена! Инженер свяжется с вами в ближайшее время.';
            form.reset();
          } else {
            statusEl.style.color = '#ef4444';
            statusEl.textContent = 'Ошибка: ' + (data.message || 'проверьте ключ Web3Forms');
          }
        }
      })
      .catch(function () {
        if (statusEl) {
          statusEl.style.display = 'block';
          statusEl.style.color = '#ef4444';
          statusEl.textContent = 'Ошибка сети. Позвоните по телефону +7 (919) 769-54-03.';
        }
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Отправить заявку на расчет';
        }
      });
  }
});

// Обработка кликов (калькулятор, меню, реквизиты)
document.addEventListener('click', function (e) {
  // Кнопка отправки расчета из калькулятора
  if (e.target.closest('#send-calc-email')) {
    recalculate();
    var btn = document.getElementById('send-calc-email');
    var statusEl = document.getElementById('calc-status');
    var nameInput = document.getElementById('calc-client-name');
    var phoneInput = document.getElementById('calc-client-phone');
    var calcType = document.getElementById('calc-type');
    var calcArea = document.getElementById('calc-area');
    var calcWet = document.getElementById('calc-wet');

    var clientPhone = phoneInput ? phoneInput.value.trim() : '';
    var clientName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Не указано';

    if (!clientPhone) {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#ef4444';
        statusEl.textContent = 'Пожалуйста, укажите телефон для связи.';
      }
      if (phoneInput) phoneInput.focus();
      return;
    }

    var typeText = calcType ? calcType.options[calcType.selectedIndex].text : '';
    var payload = {
      access_key: WEB3FORMS_KEY,
      subject: 'Расчет с калькулятора ALTRON: ' + formatRub(currentTotal),
      from_name: 'Калькулятор ALTRON',
      Имя: clientName,
      Телефон: clientPhone,
      Работы: typeText,
      Площадь_м2: calcArea ? calcArea.value : '0',
      Санузлов: calcWet ? calcWet.value : '0',
      Сумма: formatRub(currentTotal) + ' (Без НДС)'
    };

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Отправка...';
    }

    fetch('https://web3forms.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (statusEl) {
          statusEl.style.display = 'block';
          if (data.success) {
            statusEl.style.color = '#22c55e';
            statusEl.textContent = '✓ Расчет отправлен! Инженер свяжется с вами.';
            if (nameInput) nameInput.value = '';
            if (phoneInput) phoneInput.value = '';
          } else {
            statusEl.style.color = '#ef4444';
            statusEl.textContent = 'Ошибка: ' + (data.message || 'проверьте ключ Web3Forms');
          }
        }
      })
      .catch(function () {
        if (statusEl) {
          statusEl.style.display = 'block';
          statusEl.style.color = '#ef4444';
          statusEl.textContent = 'Ошибка сети. Позвоните по телефону +7 (919) 769-54-03.';
        }
      })
      .finally(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Отправить расчет инженеру';
        }
      });
  }

  // Плавный скролл по якорным ссылкам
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
