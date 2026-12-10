(() => {
  const cards = Array.from(document.querySelectorAll('.event-card'));
  const source = document.getElementById('event-data');
  const calendar = new Intl.DateTimeFormat('sv-SE', {
    timeZone: document.body.dataset.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  });
  let lastDay;

  function updateRegistration(scope, registrationClosesDate, today) {
    const closed = Boolean(registrationClosesDate && today > registrationClosesDate);
    for (const element of scope.querySelectorAll('[data-registration]')) element.hidden = closed;
    if (registrationClosesDate && !closed) {
      // Both ISO dates represent calendar days in the same catalogue time zone.
      const days = (Date.parse(registrationClosesDate) - Date.parse(today)) / 86400000;
      for (const countdown of scope.querySelectorAll('[data-countdown]')) {
        let label = days + ' days left';
        if (days === 1) label = 'Closes tomorrow';
        if (days === 0) label = 'Closes today';
        if (countdown.dataset.countdownMode === 'button') {
          label = days === 0 ? 'Closes Today' : days + (days === 1 ? ' Day Left' : ' Days Left');
        }
        countdown.textContent = (countdown.dataset.countdownPrefix || '') + label;
      }
    }
    for (const closedMessage of scope.querySelectorAll('[data-closed]')) closedMessage.hidden = !closed;
  }

  function refresh() {
    const today = calendar.format(new Date());
    if (today === lastDay) return;
    lastDay = today;
    const upcoming = [];
    const past = [];
    for (const card of cards) {
      const { startDate, endDate, registrationClosesDate } = card.dataset;
      const end = endDate || startDate;
      updateRegistration(card, registrationClosesDate, today);
      card.querySelector('[data-today]').hidden = !(startDate && startDate <= today && today <= end);
      if (end && end < today) past.push(card);
      else upcoming.push(card);
    }
    for (const cta of document.querySelectorAll('[data-registration-cta]')) {
      updateRegistration(cta, cta.dataset.registrationClosesDate, today);
    }
    if (!source || !cards.length) return;
    upcoming.sort((a, b) => (a.dataset.startDate || '9999').localeCompare(b.dataset.startDate || '9999'));
    past.sort((a, b) => (b.dataset.endDate || b.dataset.startDate).localeCompare(a.dataset.endDate || a.dataset.startDate));
    for (const [id, entries] of [['upcoming-events', upcoming], ['past-events', past]]) {
      const section = document.getElementById(id);
      section.querySelector('.event-cards').replaceChildren(...entries);
      section.hidden = entries.length === 0;
    }
    source.hidden = true;
  }

  const dialog = document.getElementById('guidelines-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const preview = dialog.querySelector('[data-guidelines-preview]');
    for (const link of document.querySelectorAll('a[data-guidelines]')) {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const card = link.closest('.competition-content');
        const title = card.querySelector('.competition-title').textContent + ' guidelines';
        dialog.querySelector('h2').textContent = title;
        dialog.querySelector('[data-guidelines-tab]').href = link.href;
        const url = new URL(link.href);
        // Drive file shares have a dedicated embeddable viewer. Keep the original link for the new tab.
        if (url.origin === 'https://drive.google.com' && /^\/file\/d\/[\w-]+\/view\/?$/.test(url.pathname)) {
          url.pathname = url.pathname.replace(/view\/?$/, 'preview');
        }
        let media;
        if (/\.(?:png|jpe?g|webp|gif|avif)$/i.test(url.pathname)) {
          media = document.createElement('img');
          media.alt = title;
        } else {
          media = document.createElement('iframe');
          media.title = title;
        }
        media.src = url.href;
        preview.replaceChildren(media);
        dialog.showModal();
      });
    }
    dialog.addEventListener('close', () => preview.replaceChildren());
  }

  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 60000);
})();
