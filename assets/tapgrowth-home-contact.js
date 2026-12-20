(() => {
  const form = document.querySelector('form[action^="https://formspree.io/f/"]');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  let status = document.getElementById('contact-status');
  if (!status) { status = document.createElement('p'); status.setAttribute('role','status'); status.setAttribute('aria-live','polite'); button.after(status); }
  const original = button.textContent;
  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy','true');
    status.textContent = 'Sending your enquiry…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const data = new FormData(form);
      const response = await fetch(form.action, {
        method:'POST', body:data, headers:{Accept:'application/json'}, signal:controller.signal
      });
      if (!response.ok) throw new Error('Submission not accepted');
      form.reset();
      status.textContent = 'Thank you! We’ll get in touch soon.';
      button.textContent = 'Enquiry sent';
    } catch (error) {
      status.textContent = error.name === 'AbortError' ? 'We couldn’t confirm delivery. Please email us directly before trying again.' : 'Your enquiry could not be confirmed. Please try again or email us directly.';
      const link = document.createElement('a');
      link.href = 'mailto:Bradley_mayor@hotmail.com?subject=TapGrowth%20enquiry';
      link.textContent = ' Email TapGrowth';
      link.style.color = '#a5cbff';
      status.append(link);
      button.textContent = original;
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
})();