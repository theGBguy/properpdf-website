// Page behaviour shared by every page. <html data-platform> is set in the page head.
(() => {
  const platform = document.documentElement.dataset.platform;

  // "Get the app" goes to the visitor's own store; on a computer, to the QR codes on the page.
  const download = document.getElementById('download');
  document.querySelectorAll('.smart-download').forEach(link => {
    if (platform === 'android') {
      link.href = link.dataset.androidHref;
      if (link.dataset.androidLabel) link.textContent = link.dataset.androidLabel;
    } else if (platform === 'desktop' && download) {
      link.href = '#download';
    }
  });

  // The bar at the bottom of phone screens appears only while no store button is on screen.
  const dock = document.querySelector('.dock');
  const buttons = document.querySelectorAll('.download-buttons');
  if (dock && buttons.length && 'IntersectionObserver' in window) {
    const onScreen = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) onScreen.add(entry.target); else onScreen.delete(entry.target); });
      const show = !onScreen.size;
      dock.classList.toggle('show', show);
      dock.inert = !show;
    });
    buttons.forEach(element => observer.observe(element));
  }

  // Homepage: notice when the visitor goes offline.
  const air = document.querySelector('[data-air]');
  if (air) {
    const update = () => {
      const state = navigator.onLine ? 'on' : 'off';
      air.dataset.state = state;
      air.querySelector('[data-air-title]').textContent = air.dataset[`${state}Title`];
      air.querySelector('[data-air-text]').textContent = air.dataset[`${state}Text`];
      air.querySelector('[data-air-status]').textContent = air.dataset[state];
    };
    addEventListener('online', update);
    addEventListener('offline', update);
    update();
  }
})();
