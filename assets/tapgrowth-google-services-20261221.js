(() => {
  const menu = document.querySelector('.menu');
  if (menu) {
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false; menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  }
  const message = document.getElementById('contact-message');
  if (message && new URLSearchParams(location.search).get('service') === 'google-review-management' && !message.value.trim()) {
    message.value = 'I’m interested in Google Review Management ($29/month). ';
  }
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      if (message && !message.value.trim()) message.value = 'I’m interested in ' + link.dataset.service + '. ';
    });
  });
  // Reflect the visible section without changing the URL or scroll position.
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.navlinks a[href^="#"], .menupanel a[href^="#"]')];
  let activeSection = '';
  let scheduled = false;
  function syncNavigation() {
    const header = document.querySelector('.top');
    const marker = (header ? header.getBoundingClientRect().bottom : 0) + 115;
    let current = 'top';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section.id;
    }
    if (scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 3) current = sections[sections.length - 1]?.id || current;
    if (current !== activeSection) {
      activeSection = current;
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === '#' + current;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }
  function scheduleNavigation() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; syncNavigation(); });
    }
  }
  addEventListener('scroll', scheduleNavigation, {passive: true});
  addEventListener('resize', scheduleNavigation, {passive: true});
  addEventListener('hashchange', scheduleNavigation);
  syncNavigation();

  // Cursor lighting is restricted to pointer-capable devices.
  const pointerMedia = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (!pointerMedia.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--glow-x', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--glow-y', (event.clientY - rect.top) + 'px');
      card.classList.add('has-pointer');
    });
    card.addEventListener('pointerleave', () => card.classList.remove('has-pointer'));
  });
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.08});
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('is-pending'); observer.observe(el);
      }
    });
  }
})();
