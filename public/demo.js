// "Try the tools": sample documents a visitor can merge, split, compress and sign in the page.
// Nothing here reads or sends a file. Text comes from the page's #demo-text JSON (i18n/<code>.json "demo").
(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const text = JSON.parse(document.getElementById('demo-text').textContent);
  const $ = selector => root.querySelector(selector);
  const $$ = selector => [...root.querySelectorAll(selector)];
  const fill = (string, values) => string.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const area = $('.area'), go = $('[data-go]'), alt = $('[data-alt]'), message = $('[data-message]');
  const after = $('.after'), note = $('[data-note]'), phone = $('.phone');
  const slider = $('[data-quality]'), canvas = $('canvas');
  const sheets = $$('.sheet-card'), months = $$('.month');
  const SIZES = [text.size0, '658 KB', '377 KB', '112 KB', '22 KB'];
  const LEVELS = [text.original, '75%', '50%', '25%', '10%'];

  let job = root.dataset.demo;
  let done = false, showingApp = false;
  let order = [0, 1, 2], strokes = [];

  // Aggregate counts only: which sample was started or finished. See site-data.js.
  const reported = new Set();
  function report(event) {
    if (reported.has(event + job)) return;
    reported.add(event + job);
    document.dispatchEvent(new CustomEvent('properpdf:demo', { detail: { event, tool: job } }));
  }

  const picked = () => months.filter(month => month.getAttribute('aria-pressed') === 'true').length;

  function placeSheets() {
    sheets.forEach((sheet, index) => {
      const position = order.indexOf(index);
      sheet.style.setProperty('--p', position);
      sheet.style.zIndex = done ? 9 - position : 1;
    });
  }

  function render() {
    area.classList.toggle('done', done);
    placeSheets();
    after.hidden = !done;
    phone.hidden = !showingApp;
    $$('.job').forEach(panel => { panel.hidden = showingApp || panel.dataset.job !== job; });
    alt.hidden = false;
    go.disabled = false;
    if (done) {
      go.textContent = showingApp ? text.back : text.see;
      alt.textContent = text.again;
      note.textContent = `${text.after[job]} ${job === 'merge' || job === 'split' ? text.free_note : text.pro_note}`;
      return;
    }
    message.textContent = text.msg[job];
    alt.hidden = job !== 'sign';
    if (job === 'merge') go.textContent = text.go.merge;
    if (job === 'split') {
      const count = picked();
      go.textContent = count ? fill(count === 1 ? text.go.split1 : text.go.split, { n: count }) : text.go.split0;
      go.disabled = !count;
    }
    if (job === 'compress') { go.textContent = text.go.compress; go.disabled = slider.value === '0'; }
    if (job === 'sign') {
      go.textContent = text.go.sign;
      go.disabled = !strokes.length;
      alt.textContent = strokes.length ? text.clear : text.sample;
    }
  }

  function showQuality() {
    const level = Number(slider.value);
    $('[data-level]').textContent = LEVELS[level];
    $('[data-size]').textContent = SIZES[level];
    $('[data-verdict]').textContent = text.verdicts[level];
    slider.setAttribute('aria-valuetext', `${LEVELS[level]}, ${SIZES[level]}, ${text.verdicts[level]}`);
    $$('.scan img').forEach((image, index) => image.classList.toggle('on', index === level));
  }

  function drawSignature() {
    const width = canvas.clientWidth, height = canvas.clientHeight, ratio = devicePixelRatio || 1;
    if (!width) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const pen = canvas.getContext('2d');
    pen.scale(ratio, ratio);
    pen.lineWidth = 2.6;
    pen.lineCap = pen.lineJoin = 'round';
    pen.strokeStyle = '#123f86';
    for (const stroke of strokes) {
      pen.beginPath();
      stroke.forEach(([x, y], index) => {
        if (!index) return pen.moveTo(x, y);
        const [px, py] = stroke[index - 1];
        pen.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      });
      pen.stroke();
    }
  }

  function reset() {
    done = showingApp = false;
    order = [0, 1, 2];
    strokes = [];
    months.forEach(month => month.setAttribute('aria-pressed', 'false'));
    slider.value = 0;
    showQuality();
    render();
    drawSignature();
  }

  // The images are fetched once the page is idle, so the samples keep working offline.
  function loadImages() {
    root.querySelectorAll('img[data-src]').forEach(image => { image.src = image.dataset.src; image.removeAttribute('data-src'); });
    Object.values(shots).forEach(src => { new Image().src = src; });
  }
  const shots = JSON.parse(root.dataset.shots)[document.documentElement.dataset.platform === 'android' ? 'android' : 'ios'];
  const whenIdle = window.requestIdleCallback || (callback => setTimeout(callback, 600));
  if (document.readyState === 'complete') whenIdle(loadImages);
  else addEventListener('load', () => whenIdle(loadImages));

  $$('[data-pick]').forEach(button => button.addEventListener('click', () => {
    job = button.dataset.pick;
    $$('[data-pick]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    if (job === 'compress') loadImages();
    reset();
  }));

  go.addEventListener('click', () => {
    if (done) {
      showingApp = !showingApp;
      phone.src = shots[job];
      phone.alt = fill(text.shot, { name: text.jobs[job][0] });
      return render();
    }
    report('demo_start');
    done = true;
    const count = picked();
    message.textContent = fill(job === 'split' && count === 1 ? text.done.split1 : text.done[job], { n: count, size: SIZES[slider.value] });
    render();
    report('demo_done');
  });

  function sampleSignature() {
    const width = canvas.clientWidth, height = canvas.clientHeight, stroke = [];
    for (let step = 0; step <= 70; step++) {
      const t = step / 70;
      stroke.push([width * (.2 + t * .5) + Math.sin(t * 19) * 13, height * .56 + Math.cos(t * 23) * 30 * (1 - t * .75)]);
    }
    strokes = [stroke];
  }
  alt.addEventListener('click', () => {
    if (!done && job === 'sign' && !strokes.length) {
      report('demo_start');
      sampleSignature();
      drawSignature();
      render();
    } else reset();
  });

  // Merge: drag a page, or move it with the arrow keys.
  sheets.forEach((sheet, index) => {
    let startX = null;
    function move(step) {
      const from = order.indexOf(index), to = from + step;
      if (to < 0 || to > 2) return;
      [order[from], order[to]] = [order[to], order[from]];
      report('demo_start');
      placeSheets();
    }
    sheet.addEventListener('pointerdown', event => {
      if (done) return;
      startX = event.clientX;
      sheet.setPointerCapture(event.pointerId);
      sheet.classList.add('dragging');
    });
    sheet.addEventListener('pointermove', event => {
      if (startX === null) return;
      const step = sheet.offsetWidth * 1.14, position = order.indexOf(index);
      let offset = event.clientX - startX;
      if (offset > step * .55 && position < 2) { move(1); startX += step; offset -= step; }
      else if (offset < -step * .55 && position > 0) { move(-1); startX -= step; offset += step; }
      const tilt = reducedMotion ? 0 : Math.max(-4, Math.min(4, offset / 22));
      sheet.style.zIndex = 9;
      sheet.style.transform = `translateX(calc(var(--p) * (var(--s) + var(--g)) + ${offset}px)) translateY(-8px) rotate(${tilt}deg)`;
    });
    function drop() {
      startX = null;
      sheet.classList.remove('dragging');
      sheet.style.transform = '';
      placeSheets();
    }
    sheet.addEventListener('pointerup', drop);
    sheet.addEventListener('pointercancel', drop);
    sheet.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (done || !step) return;
      event.preventDefault();
      move(step);
    });
  });

  months.forEach(month => month.addEventListener('click', () => {
    if (done) return;
    month.setAttribute('aria-pressed', String(month.getAttribute('aria-pressed') !== 'true'));
    report('demo_start');
    render();
  }));

  slider.addEventListener('input', () => {
    done = false;
    report('demo_start');
    showQuality();
    render();
  });

  let drawing = false;
  const point = event => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  canvas.addEventListener('pointerdown', event => {
    if (done) return;
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    strokes.push([point(event)]);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drawing) return;
    strokes.at(-1).push(point(event));
    drawSignature();
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    if (strokes.at(-1).length < 3) strokes.pop();
    else report('demo_start');
    drawSignature();
    render();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  addEventListener('resize', drawSignature);

  reset();
})();
