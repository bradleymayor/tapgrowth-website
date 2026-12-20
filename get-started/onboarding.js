(() => {
  const plan = document.querySelector('#plan');
  const form = document.querySelector('#onboarding-form');
  if (!plan || !form) return;
  const options = {
    review: 'Google Review Management ($29/month)',
    profile: 'Google Business Profile Management ($49/month)',
    growth: 'Google Growth Package ($69/month)'
  };
  const slug = new URLSearchParams(location.search).get('plan');
  const badge = document.querySelector('#selected-plan');
  if (Object.prototype.hasOwnProperty.call(options, slug)) {
    plan.value = options[slug];
    badge.textContent = 'Selected plan: ' + options[slug];
    badge.hidden = false;
  }
  plan.addEventListener('change', () => {
    if (plan.value && plan.value !== 'Not sure') {
      badge.textContent = 'Selected plan: ' + plan.value;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  });
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('form-status');
  const original = button.textContent;
  let sending = false;
  let submitted = false;
  function showError(message) {
    status.textContent = message;
    const link = document.createElement('a');
    link.href = 'mailto:TapGrowthau@gmail.com?subject=TapGrowth%20setup%20help';
    link.textContent = ' Email TapGrowth';
    link.style.color = '#a5cbff';
    link.style.textDecoration = 'underline';
    status.append(link);
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || submitted || !form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Submitting your setup details…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.ok !== true) {
        const error = new Error('Submission not accepted');
        error.status = response.status;
        throw error;
      }
      submitted = true;
      button.textContent = 'Details submitted';
      status.textContent = 'Thank you! Opening the next steps…';
      window.location.assign('/get-started/thanks.html');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'We couldn’t confirm delivery. Please email us before submitting again.'
        : error.status === 429
          ? 'Too many submissions. Please wait a minute or email us directly.'
          : 'We couldn’t confirm your setup details. Your information is still here. Please try again or email us.';
      showError(message);
    } finally {
      clearTimeout(timer);
      sending = false;
      if (!submitted) {
        button.disabled = false;
        button.textContent = original;
      }
      form.removeAttribute('aria-busy');
    }
  });
  addEventListener('pageshow', event => {
    if (event.persisted && !submitted) {
      button.disabled = false;
      button.textContent = original;
      sending = false;
      form.removeAttribute('aria-busy');
    }
  });
})();
