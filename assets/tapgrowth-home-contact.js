(() => {
  const form = document.querySelector('#contact form');
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('contact-status');
  const fallback = document.getElementById('contact-fallback');
  let sending = false;
  const update = (text, showEmail = false) => {
    status.textContent = text;
    fallback.hidden = false;
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(form));
    const returnTo = fields._next;
    delete fields._next;
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    update('Sending your enquiry…');
    const controller = new AbortController();
    let timedOut = false;
    const slow = setTimeout(() => update('Still sending. Please keep this page open and don’t press Send again.'), 9000);
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 75000);
    let finished = false;
    try {
      const endpoint = new URL(form.action);
      endpoint.pathname = '/ajax' + endpoint.pathname;
      const response = await fetch(endpoint.href, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify(fields), signal: controller.signal
      });
      const result = await response.json();
      const detail = typeof result?.message === 'string' ? result.message : '';
      if (/activat|confirm your email/i.test(detail)) {
        update('Email delivery isn’t ready yet. Please contact us by email instead.', true);
      } else if (response.ok && (result?.success === true || result?.success === 'true')) {
        const target = new URL(returnTo, window.location.href);
        if (target.origin !== window.location.origin) throw new Error('redirect origin mismatch');
        finished = true;
        button.textContent = 'Thank you!';
        update('Thank you! We’ll get in touch soon.');
        window.location.assign(target.href);
      } else {
        update('We couldn’t confirm that your enquiry was sent. Your details are still here.', true);
      }
    } catch {
      update(timedOut
        ? 'We couldn’t confirm delivery yet. Your message may still arrive. Please wait before sending again.'
        : 'We couldn’t confirm delivery. Your details are still here.', true);
    } finally {
      clearTimeout(timer);
      clearTimeout(slow);
      form.removeAttribute('aria-busy');
      if (!finished) {
        sending = false;
        button.disabled = false;
        button.textContent = 'Send enquiry';
      }
    }
  });
})();
