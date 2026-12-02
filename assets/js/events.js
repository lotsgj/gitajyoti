(() => {
  const cards = Array.from(document.querySelectorAll('.event-card'));
  const source = document.getElementById('event-data');
  const calendar = new Intl.DateTimeFormat('sv-SE', {
    timeZone: document.body.dataset.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  });
  let lastDay;

  function refresh() {
    const today = calendar.format(new Date());
    if (today === lastDay) return;
    lastDay = today;
    const upcoming = [];
    const past = [];
    for (const card of cards) {
      const { startDate, endDate, registrationClosesDate } = card.dataset;
      const end = endDate || startDate;
      const closed = Boolean(registrationClosesDate && today > registrationClosesDate);
      for (const element of card.querySelectorAll('[data-registration]')) element.hidden = closed;
      const countdown = card.querySelector('[data-countdown]');
      if (countdown && !closed) {
        // Both ISO dates represent calendar days in the same catalogue time zone.
        const days = (Date.parse(registrationClosesDate) - Date.parse(today)) / 86400000;
        let label = days + ' days left';
        if (days === 1) label = 'Closes tomorrow';
        if (days === 0) label = 'Closes today';
        countdown.textContent = ' · ' + label;
      }
      const closedMessage = card.querySelector('[data-closed]');
      if (closedMessage) closedMessage.hidden = !closed;
      card.querySelector('[data-today]').hidden = !(startDate && startDate <= today && today <= end);
      if (end && end < today) past.push(card);
      else upcoming.push(card);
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

  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 60000);
})();
