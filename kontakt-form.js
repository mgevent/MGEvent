(() => {
  'use strict';
  const form = document.getElementById('quote-formspree');
  if (!form) return;
  const status = document.getElementById('quote-status');
  const button = form.querySelector('button[type="submit"]');
  const phone = form.elements.phone, email = form.elements.email;
  let sending = false;
  function show(message, type) {
    status.hidden = false;
    status.style.color = type === 'success' ? '#86efac' : type === 'error' ? '#fca5a5' : '#f5f4f2';
    status.textContent = message;
  }
  function clearContactError(){phone.setCustomValidity('');}
  phone.addEventListener('input',clearContactError);
  email.addEventListener('input',clearContactError);
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (sending) return;
    if (!phone.value.trim() && !email.value.trim()) {
      phone.setCustomValidity('Podaj numer telefonu lub adres e-mail.');
      form.reportValidity();
      return;
    }
    clearContactError();
    if (!form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    button.textContent = 'Wysyłanie…';
    form.setAttribute('aria-busy','true');
    show('Wysyłamy Twoje zapytanie. Prosimy o chwilę cierpliwości.','pending');
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),15000);
    try {
      const response = await fetch('https://formspree.io/f/mwlbqwqd', {
        method:'POST',
        body:new FormData(form),
        headers:{Accept:'application/json'},
        signal:controller.signal
      });
      const result = await response.json().catch(()=>null);
      if (response.ok && result && (result.ok === true || result.success === true)) {
        form.reset();
        show('Dziękujemy! Twoje zapytanie zostało przyjęte. Skontaktujemy się z Tobą.','success');
      } else {
        show('Nie udało się potwierdzić wysłania zapytania. Spróbuj ponownie później lub skontaktuj się z nami telefonicznie albo e-mailowo. Wpisane dane zostały zachowane.','error');
      }
    } catch (error) {
      show('Nie otrzymaliśmy potwierdzenia wysłania. Wiadomość mogła zostać przyjęta. Odczekaj chwilę lub skontaktuj się z nami bezpośrednio. Wpisane dane zostały zachowane.','error');
    } finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      button.textContent = 'Wyślij zapytanie';
      form.removeAttribute('aria-busy');
      status.focus({preventScroll:true});
    }
  });
})();
