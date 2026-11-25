document.querySelectorAll('[data-academic-timeline]').forEach((timeline) => {
  const cards = [...timeline.querySelectorAll('[data-milestone]')];
  const intervals = [...timeline.querySelectorAll('[data-interval]')];
  const beacon = timeline.querySelector('.academic-timeline__beacon');
  let selected = cards.find((card) => card.hasAttribute('data-initial')) || cards[0];
  let hovered;
  let focused;

  function positionBeacon(card) {
    const ruler = beacon.parentElement;
    const offset = ruler.clientWidth * Number(card.dataset.midpoint) / 100;
    beacon.style.setProperty('--beacon-offset', offset + 'px');
  }

  function displayMilestone() {
    const active = hovered || focused || selected;
    positionBeacon(active);

    cards.forEach((card) => {
      card.classList.toggle('is-active', card === active);
      card.setAttribute('aria-pressed', String(card === selected));
    });
    intervals.forEach((interval) => {
      interval.classList.toggle('is-active', interval.dataset.interval === active.dataset.milestone);
    });
  }

  cards.forEach((card) => {
    card.disabled = false;
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = card;
      displayMilestone();
    });
    card.addEventListener('pointerleave', () => {
      hovered = null;
      displayMilestone();
    });
    card.addEventListener('focus', () => {
      hovered = null;
      focused = card;
      displayMilestone();
    });
    card.addEventListener('blur', () => {
      focused = null;
      displayMilestone();
    });
    card.addEventListener('click', () => {
      hovered = null;
      selected = card;
      displayMilestone();
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(displayMilestone).observe(beacon.parentElement);
  } else {
    window.addEventListener('resize', displayMilestone);
  }
  displayMilestone();
  timeline.classList.add('is-interactive');
});

document.querySelectorAll('[data-preview-toggle]').forEach((button) => {
  const preview = button.closest('.publication-showcase__preview');
  const label = button.querySelector('[data-preview-label]');
  button.hidden = false;

  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(([entry]) => {
      preview.classList.toggle('is-in-view', entry.isIntersecting);
    }).observe(preview);
  } else {
    preview.classList.add('is-in-view');
  }

  button.addEventListener('click', () => {
    const playing = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(playing));
    preview.dataset.previewState = playing ? 'playing' : 'paused';
    label.textContent = playing ? button.dataset.pauseLabel : button.dataset.playLabel;
  });
});
