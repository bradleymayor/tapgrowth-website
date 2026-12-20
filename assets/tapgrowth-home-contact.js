(() => {
  const form = document.querySelector('#contact form');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('contact-status');
  let sending = false;
  let timer;
  function reset() {
    sending = false;
    button.disabled = false;
    button.textContent = 'Send enquiry';
    form.removeAttribute('aria-busy');
    status.textContent = '';
    clearTimeout(timer);
  }
  window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
  form.addEventListener('submit', event => {
    if (sending) { event.preventDefault(); return; }
    if (event.defaultPrevented || !form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your enquiry…';
    timer = setTimeout(() => {
      status.textContent = 'Still sending. Please leave this page open and don’t resend.';
    }, 9000);
  });
})();