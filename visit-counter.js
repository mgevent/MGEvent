(() => {
  'use strict';
  const display = document.querySelector('.visit-counter');
  const number = display?.querySelector('[data-visit-count]');
  if (!number || !['www.mgevent.pl','mgevent.pl'].includes(location.hostname)) return;
  const count = async () => {
    try {
      const response = await fetch('/api/visits', {
        method: 'POST',
        headers: {'Accept': 'application/json'},
        cache: 'no-store',
        credentials: 'omit'
      });
      if (!response.ok) return;
      const result = await response.json();
      if (!Number.isSafeInteger(result.count) || result.count < 0) return;
      number.textContent = result.count.toLocaleString('pl-PL');
      display.hidden = false;
    } catch { /* An unavailable counter must never interfere with the website. */ }
  };
  if (document.visibilityState === 'prerender' || document.prerendering) {
    document.addEventListener('prerenderingchange', count, {once:true});
  } else {
    count();
  }
})();
