// Standalone portfolio: navigation, image inspection and current year.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (section) { observer.observe(section); });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var viewer = document.getElementById('image-viewer');
  var viewerImage = document.getElementById('viewer-image');
  var viewerTitle = document.getElementById('viewer-title');
  var stage = document.getElementById('viewer-stage');
  var zoomOutput = document.getElementById('viewer-zoom');
  var zoomOut = document.getElementById('zoom-out');
  var zoomIn = document.getElementById('zoom-in');
  var zoomFit = document.getElementById('zoom-fit');
  var closeButton = viewer.querySelector('.viewer-close');
  var activeTrigger = null;
  var zoom = 1;
  var fitWidth = 0;
  var fitHeight = 0;

  function renderImage() {
    zoomOutput.textContent = Math.round(zoom * 100) + '%';
    zoomOut.disabled = zoom <= 1;
    zoomIn.disabled = zoom >= 4;
    if (fitWidth && fitHeight) {
      viewerImage.style.maxWidth = 'none';
      viewerImage.style.maxHeight = 'none';
      viewerImage.style.width = (fitWidth * zoom) + 'px';
      viewerImage.style.height = (fitHeight * zoom) + 'px';
    } else {
      viewerImage.style.width = 'auto';
      viewerImage.style.height = 'auto';
      viewerImage.style.maxWidth = '100%';
      viewerImage.style.maxHeight = '100%';
    }
  }

  function measureImage() {
    if (!viewer.open || !viewerImage.naturalWidth || !viewerImage.naturalHeight) return;
    var ratio = Math.min(
      Math.max(stage.clientWidth - 40, 1) / viewerImage.naturalWidth,
      Math.max(stage.clientHeight - 40, 1) / viewerImage.naturalHeight,
      1
    );
    fitWidth = viewerImage.naturalWidth * ratio;
    fitHeight = viewerImage.naturalHeight * ratio;
    renderImage();
  }

  document.querySelectorAll('.image-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var image = button.querySelector('img');
      if (!image) return;
      activeTrigger = button;
      zoom = 1;
      fitWidth = 0;
      fitHeight = 0;
      viewerTitle.textContent = image.alt;
      viewerImage.alt = image.alt;
      viewerImage.src = image.currentSrc || image.src;
      viewer.showModal();
      renderImage();
      if (viewerImage.complete) measureImage();
    });
  });

  viewerImage.addEventListener('load', measureImage);
  zoomOut.addEventListener('click', function () { zoom = Math.max(1, zoom - 0.5); renderImage(); });
  zoomIn.addEventListener('click', function () { zoom = Math.min(4, zoom + 0.5); renderImage(); });
  zoomFit.addEventListener('click', function () {
    zoom = 1;
    renderImage();
    stage.scrollTo(0, 0);
  });
  closeButton.addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('close', function () {
    if (activeTrigger) activeTrigger.focus({ preventScroll: true });
  });
  window.addEventListener('resize', function () { if (viewer.open) measureImage(); });
})();
