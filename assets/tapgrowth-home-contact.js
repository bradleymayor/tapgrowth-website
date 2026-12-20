(() => {
  const form = document.querySelector('#contact form');
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('contact-status');
  const fallback = document.getElementById('contact-fallback');
  let sending = false;
  const update = (text, showEmail = false) => {
    status.textContent = text;
    fallback.hidden = !showEmail;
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
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 12000);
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
        update('Enquiry accepted. Opening the thank-you page…');
        window.location.assign(target.href);
      } else {
        update('We couldn’t confirm that your enquiry was sent. Your details are still here.', true);
      }
    } catch {
      update(timedOut
        ? 'The form took too long to respond. We couldn’t confirm delivery. Your details are still here.'
        : 'We couldn’t confirm delivery. Your details are still here.', true);
    } finally {
      clearTimeout(timer);
      form.removeAttribute('aria-busy');
      if (!finished) {
        sending = false;
        button.disabled = false;
        button.textContent = 'Send enquiry';
      }
    }
  });
})();
