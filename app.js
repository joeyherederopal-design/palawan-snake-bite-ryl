/* Palawan Snake First Aid — PWA front-end (same data as the Flutter app) */
'use strict';

const $ = (sel) => document.querySelector(sel);

/* ---------------- Navigation ---------------- */
function go(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $('#screen-' + name).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.go === name));
  window.scrollTo({ top: 0 });
}
document.querySelectorAll('[data-go]').forEach(el =>
  el.addEventListener('click', () => go(el.dataset.go)));

/* ---------------- Helpers ---------------- */
const esc = (s) => String(s ?? '').replace(/[&<>"]/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const telHref = (n) => 'tel:' + String(n).replace(/[^\d+]/g, '');

function chips(numbers, dials) {
  return `<div class="chips">${numbers.map((n, i) =>
    `<a class="chip" href="${telHref((dials && dials[i]) || n)}">📞 ${esc(n)}</a>`).join('')}</div>`;
}

/* ---------------- First Aid wizard ---------------- */
async function renderAid() {
  const data = await (await fetch('aid_steps.json')).json();
  $('#aid-steps').innerHTML = data.steps.map((s, i) => `
    <div class="step-card" data-step="${esc(s.id)}">
      <div class="step-head">
        <div class="step-num">${i + 1}</div>
        <div class="step-title">${esc(s.title)}</div>
      </div>
      ${s.subTitle ? `<div class="step-sub">${esc(s.subTitle)}</div>` : ''}
      <div class="step-desc">${esc(s.description)}</div>
      ${s.actionType === 'call911'
        ? `<a class="step-action" href="tel:911">📞 ${esc(s.actionTitle || 'Call 911')}</a>` : ''}
    </div>`).join('');
  $('#aid-avoid').innerHTML = (Array.isArray(data.avoid) ? data.avoid
    : (data.avoid && Array.isArray(data.avoid.items) ? data.avoid.items : [])).map(a => `
    <div class="avoid-item">🚫 ${esc(a)}</div>`).join('');
  document.querySelectorAll('.step-card').forEach(card =>
    card.addEventListener('click', (e) => {
      if (e.target.closest('.step-action')) return;
      card.classList.toggle('done');
    }));
}

/* ---------------- Snakes ---------------- */
let snakes = [];
function renderSnakes(filter = '') {
  const q = filter.toLowerCase();
  const list = snakes.filter(s =>
    !q || [s.title, s.scientificName, s.group, s.venom, s.habitat, s.alsoKnownAs]
      .join(' ').toLowerCase().includes(q));
  $('#snake-cards').innerHTML = list.map(s => {
    const med = /medically significant/i.test(s.venom || '');
    const badge = med
      ? '<span class="badge med">MEDICALLY SIGNIFICANT</span>'
      : (s.venom ? `<span class="badge nonmed">${esc(s.venom)}</span>`
                 : '<span class="badge unknown">STATUS UNKNOWN</span>');
    return `
    <div class="snake-card">
      <div class="snake-head">
        <div>
          <div class="snake-title">${esc(s.title)}</div>
          <div class="snake-sci">${esc(s.scientificName)}${s.formerNames ? ` <span style="font-style:normal">(formerly ${esc(s.formerNames)})</span>` : ''}</div>
        </div>
        ${badge}
      </div>
      <div class="snake-body">
        ${s.alsoKnownAs ? `<dl><dt>Also known as</dt><dd>${esc(s.alsoKnownAs)}</dd></dl>` : ''}
        <dl><dt>Description</dt><dd>${esc(s.description)}</dd></dl>
        ${s.size ? `<dl><dt>Size</dt><dd>${esc(s.size)}</dd></dl>` : ''}
        ${s.habitat ? `<dl><dt>Habitat</dt><dd>${esc(s.habitat)}</dd></dl>` : ''}
        ${s.range ? `<dl><dt>Range</dt><dd>${esc(s.range)}</dd></dl>` : ''}
        ${s.firstAidRef ? `<dl><dt>First aid</dt><dd>${esc(s.firstAidRef)}</dd></dl>` : ''}
        ${s.fastFact ? `<div class="fast-fact">💡 <strong>Fast fact:</strong> ${esc(s.fastFact)}</div>` : ''}
      </div>
    </div>`;
  }).join('') || '<p class="muted">No snakes match that search.</p>';
  document.querySelectorAll('.snake-head').forEach(h =>
    h.addEventListener('click', () => h.parentElement.classList.toggle('open')));
}

/* ---------------- Emergency Directory ---------------- */
function officeCard(o) {
  return `
  <div class="office-card"><div class="office-body">
    <div class="office-name">${esc(o.office)}
      ${o.verified ? '<span class="verified-tag"> ✓ VERIFIED</span>'
                   : '<span class="unverified-tag"> ○ UNVERIFIED</span>'}</div>
    <div style="margin-top:6px">${chips(o.numbers, o.dial)}</div>
    ${o.note ? `<div class="row-note">${esc(o.note)}</div>` : ''}
    ${o.source ? `<div class="row-note">Source: ${esc(o.source)}</div>` : ''}
  </div></div>`;
}

function muniCard(m) {
  const row = (label, nums, note) => (nums && nums.length) || note ? `
    <div class="row-label">${label}</div>
    ${nums && nums.length ? chips(nums) : ''}
    ${note ? `<div class="row-note">${esc(note)}</div>` : ''}` : '';
  return `
  <div class="muni-card">
    <div class="muni-head">${esc(m.name)} <span style="font-size:11px;color:#616161">▼</span></div>
    <div class="muni-body">
      ${row('MDRRMO (rescue)', m.mdrrmo, m.mdrrmoNote)}
      ${row('Hospital', m.hospital, m.hospitalNote)}
      ${row('RHU / Health', m.rhu, m.rhuNote)}
      ${row('PNP (backup)', m.pnp, m.pnpNote)}
      ${row('BFP / Fire (backup)', m.bfp, m.bfpNote)}
      ${row('PCG', m.pcg)}
      ${m.note ? `<div class="row-note">${esc(m.note)}</div>` : ''}
      ${!(m.mdrrmo?.length || m.hospital?.length || m.rhu?.length || m.pnp?.length)
        ? '<div class="row-note">No local numbers yet — call 911 or Sagip Palawan 165</div>' : ''}
    </div>
  </div>`;
}

function renderDirectory(filter = '') {
  const q = filter.toLowerCase().trim();
  const match = (txt) => !q || String(txt || '').toLowerCase().includes(q);
  const muniMatch = (m) => !q || match([m.name, m.mdrrmoNote, m.hospitalNote, m.rhuNote,
    m.pnpNote, m.bfpNote, m.note, ...(m.mdrrmo || []), ...(m.hospital || []),
    ...(m.rhu || []), ...(m.pnp || []), ...(m.bfp || []), ...(m.pcg || [])].join(' '));

  const sections = [];
  const pw = dir.provinceWide.filter(o => match(o.office) || match((o.numbers || []).join(' ')));
  if (pw.length) {
    sections.push('<div class="section-head">Province-wide</div>');
    sections.push(pw.map(officeCard).join(''));
  }
  const city = dir.puertoPrincesaCity.filter(o => match('puerto princesa ' + o.office));
  if (city.length) {
    sections.push('<div class="section-head">Puerto Princesa City</div>');
    sections.push(city.map(officeCard).join(''));
  }
  const munis = dir.municipalities.filter(muniMatch);
  if (munis.length) {
    sections.push('<div class="section-head">Municipalities (23)</div>');
    sections.push(munis.map(muniCard).join(''));
  }
  $('#dir-sections').innerHTML = sections.join('') ||
    '<p class="muted">Nothing matches that search.</p>';
  document.querySelectorAll('.muni-head').forEach(h =>
    h.addEventListener('click', () => h.parentElement.classList.toggle('open')));
}

/* ---------------- Hospitals ---------------- */
async function renderHospitals() {
  const data = await (await fetch('hospitals.json')).json();
  $('#hospital-list').innerHTML = data.hospitals.map(h => `
    <div class="hosp-card">
      <div class="hosp-name">${esc(h.name)}</div>
      <div class="hosp-meta">📍 ${esc(h.municipality || 'TODO')}${h.address && h.address !== 'TODO' ? ' · ' + esc(h.address) : ''}</div>
      <div class="hosp-badges">
        ${h.level ? `<span class="badge level">${esc(h.level)}</span>` : ''}
        <span class="badge noav">NO ANTIVENOM</span>
        ${h.verified ? '<span class="badge nonmed">VERIFIED</span>' : ''}
      </div>
      <div class="chips">
        ${h.phone ? `<a class="chip" href="${telHref(h.phone)}">📞 ${esc(h.phone)}</a>` : ''}
        <a class="chip" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${h.lat && h.lng ? h.lat + ',' + h.lng : encodeURIComponent((h.name || '') + ' ' + (h.municipality || '') + ' Palawan')}">📍 Directions</a>
      </div>
      ${h.phone ? '' : '<div class="row-note">Phone to verify</div>'}
      ${h.notes ? `<div class="hosp-note">${esc(h.notes)}</div>` : ''}
    </div>`).join('');
}

/* ---------------- Boot ---------------- */
let dir = null;
(async function init() {
  dir = await (await fetch('emergency_contacts.json')).json();
  snakes = (await (await fetch('palawan_snakes.json')).json()).snakes || [];
  await Promise.all([renderAid(), renderHospitals()]);
  renderSnakes();
  renderDirectory();
  $('#snake-search').addEventListener('input', e => renderSnakes(e.target.value));
  $('#dir-search').addEventListener('input', e => renderDirectory(e.target.value));

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
