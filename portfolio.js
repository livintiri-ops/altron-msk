var PROJECTS = [
  {
    id: 'level-1',
    location: 'Москва',
    title: 'ЖК «Level» — Объект № 1',
    shortDesc: 'Комплексный монтаж инженерных систем: силовая и слаботочная электрика, сборка электрощита и разводка коммуникаций.',
    fullDesc: 'Выполнен полный цикл чернового инженерного монтажа по проекту: трассы в гофре по потолку, сборка и маркировка щита, установка подрозетников, прозвонка линий под официальный акт.',
    photos: [
      { src: 'img/level/1.jpg', caption: '1/4 — ЖК «Level» (Объект № 1)' },
      { src: 'img/level/2.jpg', caption: '2/4 — ЖК «Level» (Объект № 1)' },
      { src: 'img/level/3.jpg', caption: '3/4 — ЖК «Level» (Объект № 1)' },
      { src: 'img/level/4.jpg', caption: '4/4 — ЖК «Level» (Объект № 1)' }
    ]
  },
  {
    id: 'level-2',
    location: 'Москва',
    title: 'ЖК «Level» — Объект № 2',
    shortDesc: 'Инженерная электрика, узел ввода водоснабжения с защитой от протечек и коллекторная разводка.',
    fullDesc: 'Монтаж электрощита, разводка силовых и осветительных групп, сборка узла ввода ХВС/ГВС с фильтрами тонкой очистки и редукторами давления, опрессовка системы.',
    photos: [
      { src: 'img/level2/1.jpg', caption: '1/4 — ЖК «Level» (Объект № 2)' },
      { src: 'img/level2/2.jpg', caption: '2/4 — ЖК «Level» (Объект № 2)' },
      { src: 'img/level2/3.jpg', caption: '3/4 — ЖК «Level» (Объект № 2)' },
      { src: 'img/level2/4.jpg', caption: '4/4 — ЖК «Level» (Объект № 2)' }
    ]
  },
  {
    id: 'misino',
    location: 'Москва • Митино',
    title: 'ЖК «Митино» — Инженерный монтаж под ключ',
    shortDesc: 'Электромонтажные, сантехнические работы и монтаж отопления строго по ПУЭ и СП.',
    fullDesc: 'Бескоробочная разводка кабеля по потолку, сборка силового и LED-щита, лучевая разводка водоснабжения и отопления на сшитом полиэтилене (PEX) с опрессовкой.',
    photos: [
      { src: 'img/misino/1.jpg', caption: '1/4 — ЖК «Митино»' },
      { src: 'img/misino/2.jpg', caption: '2/4 — ЖК «Митино»' },
      { src: 'img/misino/3.jpg', caption: '3/4 — ЖК «Митино»' },
      { src: 'img/misino/4.jpg', caption: '4/4 — ЖК «Митино»' }
    ]
  }
];

var gridEl = document.getElementById('jk-grid');
var modalEl = document.getElementById('jk-modal');
var stageImg = document.getElementById('stage-img');
var thumbsRow = document.getElementById('thumbs-row');

var activeProject = null;
var activePhotoIdx = 0;

function renderCards() {
  if (!gridEl) return;
  gridEl.innerHTML = '';

  PROJECTS.forEach(function (proj) {
    var card = document.createElement('article');
    card.className = 'jk-card';
   var coverSrc = proj.photos && proj.photos.length ? proj.photos[0].src : '';


    card.innerHTML =
      '<div class="jk-cover">' +
        '<img src="' + coverSrc + '" alt="' + proj.title + '">' +
        '<span class="photo-count">📷 ' + proj.photos.length + ' фото</span>' +
      '</div>' +
      '<div class="jk-body">' +
        '<div>' +
          '<div class="jk-loc">' + proj.location + '</div>' +
          '<h3>' + proj.title + '</h3>' +
          '<p>' + proj.shortDesc + '</p>' +
        '</div>' +
        '<div class="jk-footer">' +
          '<span style="color:var(--muted);">Фотоотчет объекта</span>' +
          '<span style="color:var(--accent); font-weight:700;">Открыть галерею →</span>' +
        '</div>' +
      '</div>';

    card.addEventListener('click', function () {
      openProject(proj);
    });

    gridEl.appendChild(card);
  });
}

function updateGallery() {
  if (!activeProject) return;
  var photo = activeProject.photos[activePhotoIdx];
  stageImg.src = photo.src;
  document.getElementById('modal-photo-caption').textContent = photo.caption;

  var thumbs = thumbsRow.querySelectorAll('.thumb');
  thumbs.forEach(function (t, idx) {
    if (idx === activePhotoIdx) t.classList.add('active');
    else t.classList.remove('active');
  });
}

function openProject(proj) {
  activeProject = proj;
  activePhotoIdx = 0;

  document.getElementById('modal-jk-loc').textContent = proj.location;
  document.getElementById('modal-jk-title').textContent = proj.title;
  document.getElementById('modal-jk-desc').textContent = proj.fullDesc;

  thumbsRow.innerHTML = '';
  proj.photos.forEach(function (p, index) {
    var img = document.createElement('img');
    img.src = p.src;
    img.className = 'thumb' + (index === 0 ? ' active' : '');
    img.addEventListener('click', function () {
      activePhotoIdx = index;
      updateGallery();
    });
    thumbsRow.appendChild(img);
  });

  updateGallery();
  modalEl.style.display = 'flex';
}

document.getElementById('prev-photo').addEventListener('click', function () {
  if (!activeProject) return;
  activePhotoIdx = (activePhotoIdx - 1 + activeProject.photos.length) % activeProject.photos.length;
  updateGallery();
});

document.getElementById('next-photo').addEventListener('click', function () {
  if (!activeProject) return;
  activePhotoIdx = (activePhotoIdx + 1) % activeProject.photos.length;
  updateGallery();
});

document.getElementById('close-jk-modal').addEventListener('click', function () {
  modalEl.style.display = 'none';
});

modalEl.addEventListener('click', function (e) {
  if (e.target === modalEl) modalEl.style.display = 'none';
});

document.addEventListener('keydown', function (e) {
  if (modalEl.style.display !== 'flex') return;
  if (e.key === 'Escape') modalEl.style.display = 'none';
  if (e.key === 'ArrowRight') document.getElementById('next-photo').click();
  if (e.key === 'ArrowLeft') document.getElementById('prev-photo').click();
});

renderCards();
