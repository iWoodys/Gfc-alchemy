const DATA = window.ALCHEMY_DATA;

const state = {
  lang: 'es',
  type: 'N',
  selectedRound: 0,
  selectedSlot: 0,
  table: structuredClone(DATA.alchemies.N),
  dark: true,
};

const $ = (id) => document.getElementById(id);
const grid = $('alchemyGrid');
const results = $('results');
const searchInput = $('searchInput');
const qtyInput = $('qtyInput');
const resultCount = $('resultCount');
const statusPill = $('statusPill');
const dbCount = $('dbCount');

const labels = {
  es: {
    ready: 'Listo',
    selected: (r, s) => `Ronda ${r + 1} · Slot ${s + 1}`,
    results: (n) => `${n} resultado${n === 1 ? '' : 's'}`,
    db: (n, i, c) => `${n.toLocaleString('es-AR')} items · ${i.toLocaleString('es-AR')} iconos vinculados · ${c.toLocaleString('es-AR')} PNG convertidos`,
    empty: 'Vacío',
    added: 'Item colocado',
    cleared: 'Slot limpiado',
    restored: 'Tabla restaurada',
    exported: 'TXT exportado',
    noResults: 'No encontré resultados. Probá con otro nombre o ID.',
  },
  en: {
    ready: 'Ready',
    selected: (r, s) => `Round ${r + 1} · Slot ${s + 1}`,
    results: (n) => `${n} result${n === 1 ? '' : 's'}`,
    db: (n, i, c) => `${n.toLocaleString('en-US')} items · ${i.toLocaleString('en-US')} linked icons · ${c.toLocaleString('en-US')} converted PNGs`,
    empty: 'Empty',
    added: 'Item placed',
    cleared: 'Slot cleared',
    restored: 'Table restored',
    exported: 'TXT exported',
    noResults: 'No results. Try another name or ID.',
  }
};

function t(key, ...args) {
  const value = labels[state.lang][key];
  return typeof value === 'function' ? value(...args) : value;
}

function itemName(item) {
  if (!item) return t('empty');
  return state.lang === 'en' ? (item.nameEn || item.nameEs) : (item.nameEs || item.nameEn);
}

function normalize(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function iconFor(item) {
  if (!item) return '';
  const mapped = DATA.iconMap[String(item.id)];
  if (mapped) return mapped;
  // Intento directo por convención del cliente: A<ID>.png. Si no existe, onerror muestra el ID.
  return `icons/A${String(item.id).padStart(5, '0')}.png`;
}

function iconMarkup(item) {
  const icon = iconFor(item);
  const fallback = item ? String(item.id).slice(-3) : '—';
  if (icon) {
    return `<span class="icon-box"><img src="${icon}" alt="" onerror="this.remove();this.parentElement.innerHTML='<span class=&quot;fallback&quot;>${fallback}</span>'"></span>`;
  }
  return `<span class="icon-box"><span class="fallback">${fallback}</span></span>`;
}

function setStatus(text) {
  statusPill.textContent = text;
  window.clearTimeout(setStatus._timer);
  setStatus._timer = window.setTimeout(() => statusPill.textContent = t('ready'), 1400);
}

function renderGrid() {
  grid.innerHTML = '';
  state.table.forEach((round, r) => {
    const label = document.createElement('div');
    label.className = 'round-label';
    label.textContent = `Ronda${r + 1}`;
    if (state.lang === 'en') label.textContent = `Round${r + 1}`;
    grid.appendChild(label);

    round.forEach((slot, s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slot ${slot ? '' : 'empty-slot'} ${state.selectedRound === r && state.selectedSlot === s ? 'selected' : ''}`;
      btn.title = slot ? `${itemName(slot)} [${slot.id}] x${slot.qty}` : t('empty');
      btn.innerHTML = slot ? `${iconMarkup(slot)}<span class="slot-name">${escapeHtml(itemName(slot))}</span><span class="slot-qty">${slot.qty > 1 ? slot.qty : ''}</span>` : `<span class="icon-box"><span class="fallback">+</span></span><span class="slot-name">${t('empty')}</span>`;
      btn.addEventListener('click', () => selectSlot(r, s));
      grid.appendChild(btn);
    });
  });
  updateSelectedPanel();
}

function selectSlot(round, slot) {
  state.selectedRound = round;
  state.selectedSlot = slot;
  const current = state.table[round][slot];
  qtyInput.value = current?.qty || 1;
  renderGrid();
}

function updateSelectedPanel() {
  $('selectedSlotLabel').textContent = t('selected', state.selectedRound, state.selectedSlot);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>'"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

function searchItems() {
  const q = normalize(searchInput.value.trim());
  let found;
  if (!q) {
    found = DATA.items.filter(i => String(i.source).startsWith('alch')).slice(0, 80);
  } else {
    found = DATA.items.filter(item => {
      return String(item.id).includes(q)
        || normalize(item.nameEs).includes(q)
        || normalize(item.nameEn).includes(q);
    }).slice(0, 100);
  }
  renderResults(found);
}

function renderResults(items) {
  resultCount.textContent = t('results', items.length);
  results.innerHTML = '';
  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'pill';
    empty.textContent = t('noResults');
    results.appendChild(empty);
    return;
  }
  items.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'result-card';
    const primary = escapeHtml(itemName(item));
    const secondaryName = state.lang === 'en' ? item.nameEs : item.nameEn;
    btn.innerHTML = `${iconMarkup(item)}<span><strong>${primary}</strong><small>ID ${item.id}${secondaryName && secondaryName !== itemName(item) ? ` · ${escapeHtml(secondaryName)}` : ''}</small></span><span class="add-sign">＋</span>`;
    btn.addEventListener('click', () => placeItem(item));
    results.appendChild(btn);
  });
}

function placeItem(item) {
  const qty = Math.max(1, Number(qtyInput.value || 1));
  state.table[state.selectedRound][state.selectedSlot] = {
    id: item.id,
    nameEs: item.nameEs,
    nameEn: item.nameEn,
    qty,
  };
  setStatus(t('added'));
  renderGrid();
}

function clearSlot() {
  state.table[state.selectedRound][state.selectedSlot] = null;
  setStatus(t('cleared'));
  renderGrid();
}

function changeAlchemy(type) {
  state.type = type;
  state.table = structuredClone(DATA.alchemies[type]);
  state.selectedRound = 0;
  state.selectedSlot = 0;
  const names = {N: 'Normal', M: 'Mágica', S: 'Súper'};
  $('subtitle').textContent = `Alch-${type} · ${names[type]}`;
  setStatus(t('restored'));
  renderGrid();
  searchItems();
}

function setLang(lang) {
  state.lang = lang;
  $('langEs').classList.toggle('active', lang === 'es');
  $('langEn').classList.toggle('active', lang === 'en');
  dbCount.textContent = t('db', DATA.items.length, Object.keys(DATA.iconMap).length, DATA.meta?.convertedIcons || Object.keys(DATA.iconMap).length);
  statusPill.textContent = t('ready');
  renderGrid();
  searchItems();
}

function exportTxt() {
  const lines = [];
  state.table.forEach((round, r) => {
    lines.push(`ROUND [${r + 1}]`);
    round.forEach(slot => {
      if (!slot) return;
      lines.push(`${itemName(slot)} [${slot.id}] x${Math.max(1, Number(slot.qty || 1))}`);
    });
    if (r < state.table.length - 1) lines.push('');
  });
  const blob = new Blob([lines.join('\r\n')], {type: 'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Alch-${state.type}-${state.lang}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
  setStatus(t('exported'));
}

$('alchemyType').addEventListener('change', (e) => changeAlchemy(e.target.value));
$('langEs').addEventListener('click', () => setLang('es'));
$('langEn').addEventListener('click', () => setLang('en'));
$('clearSlotBtn').addEventListener('click', clearSlot);
$('exportBtn').addEventListener('click', exportTxt);
$('resetBtn').addEventListener('click', () => changeAlchemy(state.type));
$('themeBtn').addEventListener('click', () => {
  state.dark = !state.dark;
  document.body.classList.toggle('light', !state.dark);
  $('themeBtn').textContent = state.dark ? '☾' : '☀';
});
searchInput.addEventListener('input', searchItems);
qtyInput.addEventListener('change', () => {
  const current = state.table[state.selectedRound][state.selectedSlot];
  if (current) {
    current.qty = Math.max(1, Number(qtyInput.value || 1));
    renderGrid();
  }
});

// Initial render
$('subtitle').textContent = 'Alch-N · Normal';
dbCount.textContent = t('db', DATA.items.length, Object.keys(DATA.iconMap).length, DATA.meta?.convertedIcons || Object.keys(DATA.iconMap).length);
renderGrid();
searchItems();
