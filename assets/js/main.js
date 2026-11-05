(() => {
  'use strict';
  const cards = Array.from(document.querySelectorAll('.art-card'));
  if (!cards.length) return;

  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const galleryCount = document.getElementById('galleryCount');
  const emptyMessage = document.getElementById('emptyMessage');
  const dialog = document.getElementById('artLightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxStage = document.getElementById('lightboxStage');
  const closeButton = document.getElementById('lightboxClose');
  const zoomButton = document.getElementById('lightboxZoom');
  const prevButton = document.getElementById('lightboxPrev');
  const nextButton = document.getElementById('lightboxNext');
  let visibleCards = [...cards];
  let currentIndex = 0;
  let lastTrigger = null;

  function showCategory(category, syncUrl = true) {
    const allowed = filterButtons.some(button => button.dataset.filter === category);
    const filter = allowed ? category : 'all';
    visibleCards = cards.filter(card => filter === 'all' || card.dataset.category === filter);
    cards.forEach(card => { card.hidden = !visibleCards.includes(card); });
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    galleryCount.textContent = filter === 'all' ? `Showing all ${visibleCards.length} pieces` : `Showing ${visibleCards.length} ${visibleCards.length === 1 ? 'piece' : 'pieces'}`;
    emptyMessage.hidden = visibleCards.length !== 0;
    if (syncUrl) {
      const next = new URL(location.href);
      if (filter === 'all') next.searchParams.delete('category');
      else next.searchParams.set('category', filter);
      // Filtering must still work when viewing files directly in a browser.
      try { history.replaceState(null, '', next.pathname + next.search + next.hash); } catch (_) { /* URL syncing unavailable in this context */ }
    }
  }
  filterButtons.forEach(button => button.addEventListener('click', () => showCategory(button.dataset.filter)));
  const initial = new URLSearchParams(location.search).get('category') || 'all';
  showCategory(initial, false);

  function setZoom(zoomed) {
    lightboxImage.classList.toggle('is-zoomed', zoomed);
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.setAttribute('aria-label', zoomed ? 'Zoom out of artwork' : 'Zoom in on artwork');
    zoomButton.querySelector('span').textContent = zoomed ? 'Fit image' : 'Zoom';
    zoomButton.firstChild.textContent = zoomed ? '− ' : '＋ ';
    lightboxStage.scrollTop = 0;
    lightboxStage.scrollLeft = 0;
  }
  function display(index) {
    if (!visibleCards.length) return;
    currentIndex = (index + visibleCards.length) % visibleCards.length;
    const trigger = visibleCards[currentIndex].querySelector('.art-trigger');
    lightboxImage.src = trigger.dataset.full;
    lightboxImage.alt = trigger.dataset.alt;
    lightboxTitle.textContent = trigger.dataset.title;
    lightboxCategory.textContent = trigger.dataset.group;
    lightboxCounter.textContent = `${currentIndex + 1} / ${visibleCards.length}`;
    setZoom(false);
  }
  function openLightbox(card) {
    lastTrigger = card.querySelector('.art-trigger');
    currentIndex = visibleCards.indexOf(card);
    display(currentIndex);
    dialog.showModal();
    document.body.classList.add('modal-open');
    closeButton.focus();
  }
  function closeLightbox() {
    if (dialog.open) dialog.close();
  }
  cards.forEach(card => card.querySelector('.art-trigger').addEventListener('click', () => openLightbox(card)));
  closeButton.addEventListener('click', closeLightbox);
  zoomButton.addEventListener('click', () => setZoom(!lightboxImage.classList.contains('is-zoomed')));
  lightboxImage.addEventListener('click', () => setZoom(!lightboxImage.classList.contains('is-zoomed')));
  prevButton.addEventListener('click', () => display(currentIndex - 1));
  nextButton.addEventListener('click', () => display(currentIndex + 1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeLightbox();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    lightboxImage.removeAttribute('src');
    if (lastTrigger) lastTrigger.focus();
  });
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); display(currentIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); display(currentIndex - 1); }
    if (event.key === '+' || event.key === '=') { event.preventDefault(); setZoom(true); }
    if (event.key === '-') { event.preventDefault(); setZoom(false); }
  });
})();
