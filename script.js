// Water Finder - vanilla JavaScript (ES6+)
const STORAGE_RECORDS = 'wf_records';
const STORAGE_FAVS = 'wf_favourites';
const $ = (id) => document.getElementById(id);

const state = { records: [], favourites: new Set(), imgIndex: {}, lightbox: { id: null, i: 0 } };

// ---------- Helpers ----------
const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Number(n).toLocaleString('en-US');
const testedLabel = (t) => ({ No: 'Not tested', Yes: 'Tested', Unknown: 'Unknown' }[t] || t);
const methodNote = (m) => (m === 'Safe to drink' ? 'Safe to drink (reported by supplier, not independently verified)' : m);

const placeholder = (label) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#dfeaf2"/><text x="400" y="290" font-family="Arial" font-size="34" text-anchor="middle" fill="#0b3d6e">Photo not added yet</text><text x="400" y="340" font-family="Arial" font-size="26" text-anchor="middle" fill="#4a5d70">${esc(label)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const storageGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const storageSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
};

// ---------- Load data ----------
const loadRecords = async () => {
  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const base = await response.json();
    const saved = storageGet(STORAGE_RECORDS, []);
    // saved records replace the same id, or are added at the end
    const merged = base.map((r) => saved.find((s) => s.id === r.id) || r);
    const added = saved.filter((s) => !base.some((r) => r.id === s.id));
    state.records = [...merged, ...added];
  } catch (error) {
    showMessage('Sorry, the water-source data could not be loaded. Please check your connection, or open the site through a web server (not by double-clicking the file).');
    console.error(error);
  }
};

const showMessage = (text) => {
  const box = $('message');
  box.textContent = text;
  box.hidden = !text;
};

// ---------- Filtering and sorting ----------
// The data keeps the original wording ("7 days a week"). The dropdown uses friendlier labels, so we map one to the other.
const availabilityGroup = ({ availability }) => (availability === '7 days a week' ? 'Everyday' : 'Every alternate day a week');

// Combine ALL active filters with AND: a record must pass every filter to be shown.
// A dropdown set to "all" lets every record pass, so unselected dropdowns never hide anything.
const getFiltered = () => {
  const query = $('search').value.trim().toLowerCase();
  const tole = $('tole-filter').value;
  const type = $('type-filter').value;
  const avail = $('avail-filter').value;
  const sort = $('sort').value;
  const favOnly = $('fav-only').checked;

  const result = state.records
    .filter((r) => `${r.name} ${r.tole}`.toLowerCase().includes(query))
    .filter((r) => tole === 'all' || r.tole === tole)
    .filter((r) => type === 'all' || r.type === type)
    .filter((r) => avail === 'all' || availabilityGroup(r) === avail)
    .filter((r) => !favOnly || state.favourites.has(r.id));

  if (sort === 'price-asc') return [...result].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') return [...result].sort((a, b) => b.price - a.price);
  return result; // original F1-F15 order
};

// If a record added through the form has a tole that is not in the dropdown yet, add that tole as an option.
const syncToleOptions = () => {
  const select = $('tole-filter');
  const existing = [...select.options].map((o) => o.value);
  [...new Set(state.records.map((r) => r.tole))]
    .filter((tole) => !existing.includes(tole))
    .forEach((tole) => select.insertAdjacentHTML('beforeend', `<option>${esc(tole)}</option>`));
};

// ---------- Statistics (reduce) ----------
// reduce() walks through every record once and builds one result object, so nothing is hard-coded.
const renderStats = () => {
  const stats = state.records.reduce((acc, record) => {
    acc.total += 1;
    if (record.type === 'Public Tap') acc.taps += 1;
    if (record.type === 'Jar water') acc.jars += 1;
    if (availabilityGroup(record) === 'Everyday') acc.everyday += 1;
    else acc.alternate += 1;
    acc.toles.add(record.tole);
    return acc;
  }, { total: 0, taps: 0, jars: 0, everyday: 0, alternate: 0, toles: new Set() });
  const items = [
    ['Total water sources', stats.total],
    ['Public taps', stats.taps],
    ['Jar water suppliers', stats.jars],
    ['Available everyday', stats.everyday],
    ['Every alternate day', stats.alternate],
    ['Locations (toles)', stats.toles.size]
  ];
  $('stats').innerHTML = items.map(([label, n]) => `<div><strong>${n}</strong>${label}</div>`).join('');
};

// ---------- Cards ----------
// Photos live in images/F1/, images/F2/ ... The browser cannot list a folder, so for each photo we build a list of
// file names to try (image1.jpg, then the descriptive name, in the F folder or directly in images/) with several extensions.
const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const attemptsOf = ({ src, file }, formNo) => {
  if (!src) return [];
  const stem = (name) => name.replace(/\.\w+$/, '');
  const bases = [stem(src), file && `images/${formNo}/${stem(file)}`, file && `images/${stem(file)}`].filter(Boolean);
  // Windows sometimes saves "Pasangstore1.jpg" as "Pasangstore1.jpg.jpg", so try that name first.
  const doubleExtension = file ? [`images/${formNo}/${stem(file)}.jpg.jpg`] : [];
  return [...doubleExtension, ...bases.flatMap((base) => EXTENSIONS.map((ext) => `${base}.${ext}`))];
};

const imagesOf = ({ formNo, name, images }) => {
  const list = images && images.length ? images : [1, 2].map((n) => ({ src: '', caption: `${name} - photo ${n}`, alt: `Photo ${n} of ${name}` }));
  return list.map((img, i) => {
    const attempts = attemptsOf(img, formNo);
    return { ...img, attempts, src: attempts[0] || placeholder(`${formNo || 'New'} - image ${i + 1}`) };
  });
};

// Put a photo into an <img>; if it fails to load, fixImage() moves on to the next file name in the list.
const showImage = (el, img) => {
  el.dataset.attempts = JSON.stringify(img.attempts);
  el.dataset.idx = 0;
  el.src = img.src;
  el.alt = img.alt;
};

const cardTemplate = (record) => {
  const { id, formNo, name, tole, type, availability, hours, priceDescription, quantity, quantityLitres, unlimited, method, tested } = record;
  const imgs = imagesOf(record);
  const i = state.imgIndex[id] || 0;
  const fav = state.favourites.has(id);
  const qtyText = unlimited ? 'Unlimited' : quantityLitres ? `${fmt(quantityLitres)} litres (${quantity})` : 'Not recorded';
  return `
  <article class="card" data-id="${esc(id)}" aria-label="${esc(name)}">
    <div class="gallery">
      <button class="main-btn" data-action="enlarge" aria-label="Enlarge photo: ${esc(imgs[i].caption)}">
        <img class="main-img" data-attempts="${esc(JSON.stringify(imgs[i].attempts))}" src="${esc(imgs[i].src)}" alt="${esc(imgs[i].alt)}" loading="lazy">
      </button>
      <span class="badge">${esc(formNo || 'New')}</span>
      <button class="fav" data-action="fav" aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Save'} ${esc(name)} ${fav ? 'from' : 'to'} favourites">${fav ? '&#9829;' : '&#9825;'}</button>
      <button class="g-nav g-prev" data-action="prev" aria-label="Previous photo">&#8249;</button>
      <button class="g-nav g-next" data-action="next" aria-label="Next photo">&#8250;</button>
      <div class="thumbs">
        ${imgs.map((img, n) => `<button class="thumb" data-action="thumb" data-index="${n}" aria-label="Show ${esc(img.caption)}" ${n === i ? 'aria-current="true"' : ''}><img data-attempts="${esc(JSON.stringify(img.attempts))}" src="${esc(img.src)}" alt=""></button>`).join('')}
      </div>
    </div>
    <div class="card-body">
      <span class="tag">${esc(type)}</span>
      <h3>${esc(name)}</h3>
      <p class="tole">${esc(tole)}</p>
      <p class="price">${esc(priceDescription)}</p>
      <dl>
        <dt>Availability</dt><dd>${esc(availability)}</dd>
        <dt>Hours</dt><dd>${esc(hours)}</dd>
        <dt>Quantity</dt><dd>${esc(qtyText)}</dd>
        <dt>Treatment</dt><dd>${esc(methodNote(method))}</dd>
        <dt>Testing</dt><dd>${esc(testedLabel(tested))}</dd>
      </dl>
      <button class="btn ghost edit-btn" data-action="edit">Update this source</button>
    </div>
  </article>`;
};

const renderCards = () => {
  const list = getFiltered();
  $('grid').innerHTML = list.map(cardTemplate).join('');
  renderToleChart(list); // keep the tole chart in step with the displayed cards
  $('result-count').textContent = `Showing ${list.length} of ${state.records.length} water sources`;
  if (state.records.length) {
    showMessage(list.length ? '' : 'No water sources match your search. Try a different name, type or turn off the favourites filter.');
  }
};

const renderAll = () => {
  renderStats();
  renderCards();
  renderChart();
  renderEditList();
};

// ---------- Gallery (event delegation) ----------
const changeImage = (card, newIndex) => {
  const record = state.records.find((r) => r.id === card.dataset.id);
  const imgs = imagesOf(record);
  const index = (newIndex + imgs.length) % imgs.length;
  state.imgIndex[record.id] = index;
  const main = card.querySelector('.main-img');
  main.classList.add('fading');
  setTimeout(() => {
    showImage(main, imgs[index]);
    main.classList.remove('fading');
  }, 150);
  card.querySelector('.main-btn').setAttribute('aria-label', `Enlarge photo: ${imgs[index].caption}`);
  card.querySelectorAll('.thumb').forEach((t, n) => (n === index ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
};

const toggleFavourite = (id) => {
  state.favourites.has(id) ? state.favourites.delete(id) : state.favourites.add(id);
  storageSet(STORAGE_FAVS, [...state.favourites]);
  renderCards();
};

$('grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('.card');
  const { action, index } = button.dataset;
  const current = state.imgIndex[card.dataset.id] || 0;
  if (action === 'thumb') changeImage(card, Number(index));
  if (action === 'prev') changeImage(card, current - 1);
  if (action === 'next') changeImage(card, current + 1);
  if (action === 'fav') toggleFavourite(card.dataset.id);
  if (action === 'enlarge') openLightbox(card.dataset.id, current);
  if (action === 'edit') startEdit(card.dataset.id);
});

// Missing images: try other file extensions (jpg, jpeg, png, webp), then show a placeholder
const fixImage = (img, label) => {
  let attempts = [];
  try { attempts = JSON.parse(img.dataset.attempts || '[]'); } catch { /* ignore */ }
  const nextIndex = Number(img.dataset.idx || 0) + 1;
  if (attempts[nextIndex]) { img.dataset.idx = nextIndex; img.src = attempts[nextIndex]; return; }
  img.src = placeholder(label); // every file name failed: show a labelled placeholder
};
// "error" does not bubble, so listen in the capture phase
$('grid').addEventListener('error', (event) => {
  const img = event.target;
  if (img.tagName !== 'IMG' || img.src.startsWith('data:')) return;
  const card = img.closest('.card');
  fixImage(img, `${card ? card.querySelector('.badge').textContent : ''} - photo missing`);
}, true);

// ---------- Lightbox ----------
const lightbox = $('lightbox');
const showLightbox = () => {
  const record = state.records.find((r) => r.id === state.lightbox.id);
  const img = imagesOf(record)[state.lightbox.i];
  showImage($('lb-img'), img);
  $('lb-cap').textContent = img.caption;
};
function openLightbox(id, i) {
  state.lightbox = { id, i };
  showLightbox();
  lightbox.showModal(); // native dialog: Esc closes, focus is trapped
}
const stepLightbox = (step) => {
  const record = state.records.find((r) => r.id === state.lightbox.id);
  const total = imagesOf(record).length;
  state.lightbox.i = (state.lightbox.i + step + total) % total;
  showLightbox();
};
$('lb-close').addEventListener('click', () => lightbox.close());
$('lb-prev').addEventListener('click', () => stepLightbox(-1));
$('lb-next').addEventListener('click', () => stepLightbox(1));
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});
$('lb-img').addEventListener('error', (e) => { if (!e.target.src.startsWith('data:')) fixImage(e.target, 'Photo missing'); });

// ---------- Bar graph (CSS + JS) ----------
const barRow = (label, percent, cls, text) => `
  <div class="bar-row">
    <div class="bar-label">${esc(label)}</div>
    <div class="bar-track" role="img" aria-label="${esc(label)}: ${esc(text)}"><div class="bar ${cls}" style="width:${percent}%"></div></div>
    <div class="bar-text">${esc(text)}</div>
  </div>`;

// Price chart. Each group is described once in the list below (title, records, how to draw its bars).
// Groups with no records are filtered out, and the numbers are added AFTER filtering from the position
// in the list (index + 1), so the first group you can see is always Group 1, then 2, 3 ... with no gaps.
const renderChart = () => {
  const recs = state.records;
  const maxOf = (list, key) => Math.max(...list.map((r) => r[key]), 1);
  const label = (r) => `${r.formNo} ${r.name}`;

  const groups = [
    {
      title: 'Prices for a fixed quantity (units converted to litres)',
      list: recs.filter((r) => r.priceUnit === 'units' && r.quantityLitres),
      draw: (list) => {
        const maxL = maxOf(list, 'quantityLitres');
        const maxP = maxOf(list, 'price');
        return `<h4>Quantity (litres)</h4>
      ${list.map((r) => barRow(label(r), (r.quantityLitres / maxL) * 100, 'qty', `${fmt(r.quantityLitres)} litres (${r.quantity})`)).join('')}
      <h4>Price (Rs.)</h4>
      ${list.map((r) => barRow(label(r), (r.price / maxP) * 100, 'metered', `${r.priceDescription} = Rs. ${fmt(r.price / (r.quantityLitres / 1000))} per 1,000 litres (calculated)`)).join('')}`;
      }
    },
    {
      title: 'Price per 20-litre jar',
      list: recs.filter((r) => r.priceUnit === 'jar'),
      draw: (list) => {
        const max = maxOf(list, 'price');
        return list.map((r) => barRow(label(r), (r.price / max) * 100, 'jar', `${r.priceDescription} (${r.quantityLitres} litres) = Rs. ${fmt(r.price / r.quantityLitres)} per litre (calculated)`)).join('');
      }
    },
    {
      title: 'Monthly price for unlimited quantity',
      list: recs.filter((r) => r.priceUnit === 'month'),
      draw: (list) => {
        const max = maxOf(list, 'price');
        return list.map((r) => barRow(label(r), (r.price / max) * 100, 'month', `Unlimited quantity - ${r.priceDescription}`)).join('');
      }
    },
    {
      title: 'No price recorded ("Nill")',
      list: recs.filter((r) => r.priceUnit === 'none'),
      draw: (list) => `<ul class="free-list">${list.map((r) => `<li>${esc(r.formNo)} ${esc(r.name)}</li>`).join('')}</ul>`
    }
  ];

  const html = groups
    .filter(({ list }) => list.length)                       // keep only groups that have data
    .map(({ title, list, draw }, index) =>                   // index restarts at 0 for the first VISIBLE group
      `<div class="chart-group"><h3>Group ${index + 1}: ${title}</h3>\n      ${draw(list)}</div>`)
    .join('');
  $('chart').innerHTML = html || '<p>No data to chart.</p>';
};

// ---------- Add / update form ----------
const fields = ['name', 'tole', 'type', 'avail', 'hours', 'unit', 'price', 'qty', 'method', 'tested'];
const f = (key) => $(`f-${key}`);

const renderEditList = () => {
  const select = f('edit');
  const current = select.value;
  select.innerHTML = '<option value="">- New source -</option>' + state.records.map((r) => `<option value="${esc(r.id)}">${esc(r.formNo || 'New')} - ${esc(r.name)}</option>`).join('');
  select.value = current;
};

const clearErrors = () => {
  document.querySelectorAll('.err').forEach((e) => (e.textContent = ''));
  document.querySelectorAll('.invalid').forEach((e) => { e.classList.remove('invalid'); e.removeAttribute('aria-invalid'); });
};
const setError = (key, text) => {
  $(`e-${key}`).textContent = text;
  const input = $(`f-${key}`);
  if (input) { input.classList.add('invalid'); input.setAttribute('aria-invalid', 'true'); }
};

const validateForm = () => {
  clearErrors();
  let ok = true;
  const fail = (key, text) => { setError(key, text); ok = false; };
  if (f('name').value.trim().length < 3) fail('name', 'Enter a name (at least 3 characters).');
  if (f('tole').value.trim().length < 2) fail('tole', 'Enter the tole.');
  if (!f('type').value) fail('type', 'Choose a type.');
  if (f('hours').value.trim().length < 3) fail('hours', 'Enter the operating hours.');
  const unit = f('unit').value;
  const price = f('price').value;
  if (unit !== 'none' && (price === '' || Number(price) <= 0)) fail('price', 'Enter a price greater than 0.');
  if (unit === 'units' && (f('qty').value === '' || Number(f('qty').value) < 1)) fail('qty', 'Enter the number of units (1 or more).');
  if (!f('consent').checked) fail('consent', 'Consent is required.');
  return ok;
};

const buildRecord = () => {
  const id = f('edit').value;
  const existing = state.records.find((r) => r.id === id);
  const unit = f('unit').value;
  const price = unit === 'none' ? 0 : Number(f('price').value);
  const units = Number(f('qty').value);
  const descriptions = {
    none: 'Nill (no price recorded)',
    jar: `Rs. ${price} per Jar`,
    month: `Rs. ${price} per month`,
    units: `Rs. ${price} per ${units} units`
  };
  return {
    ...(existing || {}),
    id: id || `new-${Date.now()}`,
    formNo: existing ? existing.formNo : 'New',
    name: f('name').value.trim(),
    tole: f('tole').value.trim(),
    type: f('type').value,
    availability: f('avail').value,
    hours: f('hours').value.trim(),
    price,
    priceUnit: unit,
    priceDescription: descriptions[unit],
    quantity: unit === 'units' ? `${units} units` : unit === 'month' ? 'Unlimited' : unit === 'jar' ? '1 jar' : null,
    quantityLitres: unit === 'units' ? units * 1000 : unit === 'jar' ? 20 : null, // 1 jar = 20 litres
    unlimited: unit === 'month',
    method: f('method').value,
    tested: f('tested').value,
    consent: true,
    images: existing ? existing.images : []
  };
};

function startEdit(id) {
  const r = state.records.find((rec) => rec.id === id);
  if (!r) return;
  $('report').open = true;
  f('edit').value = id;
  f('name').value = r.name;
  f('tole').value = r.tole;
  f('type').value = r.type;
  f('avail').value = r.availability;
  f('hours').value = r.hours;
  f('unit').value = r.priceUnit;
  f('price').value = r.priceUnit === 'none' ? '' : r.price;
  f('qty').value = r.priceUnit === 'units' ? r.quantityLitres / 1000 : '';
  f('method').value = [...f('method').options].some((o) => o.value === r.method) ? r.method : 'None';
  f('tested').value = r.tested;
  f('consent').checked = false;
  clearErrors();
  $('source-form').scrollIntoView({ behavior: 'smooth' });
  f('name').focus();
}

$('f-edit').addEventListener('change', (e) => (e.target.value ? startEdit(e.target.value) : $('source-form').reset()));

$('source-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateForm()) { $('form-status').textContent = 'Please fix the errors shown above.'; return; }
  const record = buildRecord();
  const saved = storageGet(STORAGE_RECORDS, []).filter((s) => s.id !== record.id);
  const stored = storageSet(STORAGE_RECORDS, [...saved, record]);
  const index = state.records.findIndex((r) => r.id === record.id);
  index >= 0 ? (state.records[index] = record) : state.records.push(record);
  syncToleOptions();
  renderAll();
  $('source-form').reset();
  $('form-status').textContent = stored ? `"${record.name}" saved in this browser only.` : 'Could not save to localStorage (storage may be blocked), so this change will be lost on refresh.';
});

$('reset-local').addEventListener('click', async () => {
  try { localStorage.removeItem(STORAGE_RECORDS); } catch { /* ignore */ }
  await loadRecords();
  renderAll();
  $('form-status').textContent = 'Your saved changes were cleared. The original 15 records are shown.';
});

// ---------- Bar chart: water sources per tole ----------
// Counts the displayed records for each tole with reduce(), then draws one bar per tole (width = share of the biggest count).
function renderToleChart(list) {
  const counts = list.reduce((acc, { tole }) => ({ ...acc, [tole]: (acc[tole] || 0) + 1 }), {});
  const max = Math.max(...Object.values(counts), 1);
  $('tole-chart').innerHTML = Object.entries(counts).length
    ? Object.entries(counts).map(([tole, n]) => barRow(tole, (n / max) * 100, 'qty', `${n} water source${n === 1 ? '' : 's'}`)).join('')
    : '<p class="note">No water sources to chart for the current filters.</p>';
}

// ---------- URL sharing (URLSearchParams) ----------
// Each dropdown has a URL parameter name, e.g. ?tole=Raitar&type=Public%20Tap&availability=Everyday
const FILTER_PARAMS = { tole: 'tole-filter', type: 'type-filter', availability: 'avail-filter' };

// On page load: read the URL and select the matching dropdown values. Unknown values are ignored, so nothing breaks.
const applyUrlFilters = () => {
  const params = new URLSearchParams(window.location.search);
  Object.entries(FILTER_PARAMS).forEach(([param, selectId]) => {
    const value = params.get(param);
    const select = $(selectId);
    if (value && [...select.options].some((o) => o.value === value)) select.value = value;
  });
};

// When a dropdown changes: write the non-"All" choices into the address bar (no page reload).
const updateUrl = () => {
  const params = new URLSearchParams();
  Object.entries(FILTER_PARAMS).forEach(([param, selectId]) => {
    if ($(selectId).value !== 'all') params.set(param, $(selectId).value);
  });
  const query = params.toString().replace(/\+/g, '%20');
  try { history.replaceState(null, '', query ? `?${query}` : window.location.pathname); } catch { /* ignore (e.g. file://) */ }
};

const copyLink = async () => {
  updateUrl();
  try {
    await navigator.clipboard.writeText(window.location.href);
    $('copy-status').textContent = 'Link copied. Anyone who opens it will see this filtered view.';
  } catch {
    $('copy-status').textContent = `Copy this link: ${window.location.href}`;
  }
};

const resetFilters = () => {
  Object.values(FILTER_PARAMS).forEach((id) => { $(id).value = 'all'; });
  $('search').value = '';
  $('fav-only').checked = false;
  updateUrl();
  renderCards();
};

// ---------- Dark mode (saved in localStorage) ----------
const THEME_KEY = 'wf_theme';
const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme; // CSS reads [data-theme="dark"]
  const button = $('theme-toggle');
  button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  button.setAttribute('aria-pressed', String(theme === 'dark'));
};
$('theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  storageSet(THEME_KEY, next); // remembered next visit
});

// ---------- Start ----------
const onFilterChange = () => { updateUrl(); renderCards(); };
const init = async () => {
  applyTheme(storageGet(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light');
  state.favourites = new Set(storageGet(STORAGE_FAVS, []));
  await loadRecords();
  syncToleOptions();
  applyUrlFilters();           // restore filters from a shared link
  renderAll();
  Object.values(FILTER_PARAMS).forEach((id) => $(id).addEventListener('change', onFilterChange));
  $('search').addEventListener('input', renderCards);
  $('sort').addEventListener('change', renderCards);
  $('fav-only').addEventListener('change', renderCards);
  $('reset-filters').addEventListener('click', resetFilters);
  $('copy-link').addEventListener('click', copyLink);
};
init();
