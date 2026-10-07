(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('.header');
  const menuToggle = document.querySelector('.menu-toggle');
  const siteMenu = document.getElementById('siteMenu');
  const navItem = document.getElementById('nav__item');
  const navTrigger = navItem?.querySelector(':scope > a');
  const submenuLinks = document.querySelectorAll('.nav__submenu-close a');
  const faqButtons = document.querySelectorAll('.faq__question');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const modal = document.getElementById('costModal');
  const form = document.getElementById('costForm');
  const result = document.getElementById('costResult');
  const serviceSelect = document.getElementById('costService');
  const copyBtn = document.getElementById('copyCostRequest');
  let lastRequest = '';

  // Scroll-to-top
  if (scrollTopBtn) {
    const toggleTop = () => { scrollTopBtn.style.display = window.scrollY > 300 ? 'block' : 'none'; };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Mobile menu
  const closeMenu = () => {
    if (!header || !menuToggle) return;
    header.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    body.classList.remove('body_fixed');
  };
  const openMenu = () => {
    if (!header || !menuToggle) return;
    header.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Закрыть меню');
    body.classList.add('body_fixed');
  };
  if (menuToggle) {
    menuToggle.addEventListener('click', () => header.classList.contains('menu-open') ? closeMenu() : openMenu());
  }

  // Services dropdown
  if (navTrigger && navItem) {
    navTrigger.addEventListener('click', (e) => {
      if (window.matchMedia('(max-width: 950px)').matches) {
        e.preventDefault();
        navItem.classList.toggle('nav__submenu-open');
      } else {
        e.preventDefault();
        navItem.classList.toggle('nav__submenu-open');
      }
    });
  }
  submenuLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', (e) => {
    if (navItem && !navItem.contains(e.target)) navItem.classList.remove('nav__submenu-open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { navItem?.classList.remove('nav__submenu-open'); closeMenu(); closeModal(); }
  });

  // FAQ accordion
  faqButtons.forEach(btn => btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const active = item.classList.toggle('active');
    btn.setAttribute('aria-expanded', String(active));
  }));

  // Cost modal
  function openModal(service = '') {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('body_fixed');
    if (serviceSelect && service) {
      const option = [...serviceSelect.options].find(o => o.textContent.trim() === service.trim());
      if (option) serviceSelect.value = option.value;
    }
    if (form && result) { form.hidden = false; result.hidden = true; }
    setTimeout(() => (serviceSelect || modal.querySelector('input'))?.focus(), 80);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!header?.classList.contains('menu-open')) body.classList.remove('body_fixed');
  }
  document.querySelectorAll('.js-open-cost, .main__btn-consultation, .price__offer-btn, .footer__button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.services__stucco, .price__offer, section');
      const heading = card?.querySelector('h3, h4, .price__offer-title')?.textContent;
      openModal(heading || '');
    });
  });
  modal?.querySelectorAll('[data-cost-close]').forEach(el => el.addEventListener('click', closeModal));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const rows = [
      'Заявка на расчет монтажа лепнины',
      `Услуга: ${data.get('service')}`,
      `Материал: ${data.get('material')}`,
      `Объект: ${data.get('object')}`,
      `Объем: ${data.get('volume') || 'не указан'}`,
      `Имя: ${data.get('name') || 'не указано'}`,
      `Телефон: ${data.get('phone')}`,
      `Комментарий: ${data.get('comment') || 'нет'}`,
      'Город: Рязань'
    ];
    lastRequest = rows.join('\n');
    form.hidden = true;
    if (result) result.hidden = false;
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastRequest);
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Скопировано ✓';
      setTimeout(() => { copyBtn.textContent = old; }, 1800);
    } catch {
      window.prompt('Скопируйте текст заявки:', lastRequest);
    }
  });

  // Close menu when a regular anchor is selected on mobile
  siteMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 950px)').matches && !link.closest('.nav__item')) closeMenu();
  }));

  window.addEventListener('resize', () => {
    if (window.innerWidth > 950) closeMenu();
  });

  // Inline price calculator
  const priceType = document.querySelector('.js-price-type');
  const priceVolume = document.querySelector('.js-price-volume');
  const priceUnit = document.querySelector('.js-price-unit');
  const priceTotal = document.querySelector('.js-price-total');
  function updateInlinePrice() {
    if (!priceType || !priceVolume || !priceTotal) return;
    const option = priceType.options[priceType.selectedIndex];
    const rate = Number(priceType.value) || 0;
    const volume = Math.max(1, Number(priceVolume.value) || 1);
    const unit = option?.dataset.unit || 'м.п.';
    if (priceUnit) priceUnit.textContent = unit;
    priceTotal.textContent = Math.round(rate * volume).toLocaleString('ru-RU');
  }
  priceType?.addEventListener('change', updateInlinePrice);
  priceVolume?.addEventListener('input', updateInlinePrice);
  updateInlinePrice();

  // Before / After sliders
  document.querySelectorAll('[data-before-after]').forEach((slider) => {
    const range = slider.querySelector('.before-after__range');
    if (!range) return;

    const update = (value) => {
      const position = Math.max(0, Math.min(100, Number(value)));
      slider.style.setProperty('--position', `${position}%`);
      range.value = position;
    };

    range.addEventListener('input', () => update(range.value));
    range.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 2;
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        update(Number(range.value) + direction * step);
      }
    });

    update(range.value);
  });

})();
