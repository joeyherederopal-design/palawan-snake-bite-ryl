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
  if (name === 'hospitals') maybeInitMap();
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
    !q || [s.title, s.scientificName, s.group, s.venom, s.habitat, s.alsoKnownAs, JSON.stringify(s.localNames || {})]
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
        ${s.photo ? `<img class="snake-thumb" src="${s.photo}" alt="${esc(s.title)}" loading="lazy" onerror="this.remove()" />` : ''}
        <div>
          <div class="snake-title">${esc(s.title)}</div>
          <div class="snake-sci">${esc(s.scientificName)}${s.formerNames ? ` <span style="font-style:normal">(formerly ${esc(s.formerNames)})</span>` : ''}</div>
        </div>
        ${badge}
      </div>
      <div class="snake-body">
        ${(s.photos && s.photos.length ? s.photos : (s.photo ? [s.photo] : [])).map(p => `<figure class="snake-photo"><img src="${p}" alt="${esc(s.title)} — identification reference photo" loading="lazy" onerror="this.remove()" /><figcaption>Reference photo — compare key features before reporting an ID. ${esc(s.photoCredit || '')}</figcaption></figure>`).join('')}
        ${s.photo ? '' : `<div class="photo-needed" style="border:2px dashed #C8B896;border-radius:12px;padding:16px;text-align:center;margin-bottom:12px"><strong>📷 Photo needed</strong><p class="muted tiny" style="margin:6px 0 0">${esc(s.photoCredit || 'No verified ID photo for this species yet.')}</p></div>`}
        <button class="chip" data-photo-for="${esc(s.id)}" style="margin-bottom:12px">📷 ${s.photo ? 'Submit a better photo' : 'Submit a photo'}</button>
        ${s.localNames ? `<dl><dt>Local names</dt><dd>${esc(Object.entries(s.localNames).map(([k, v]) => k + ': ' + v).join(' · '))}</dd></dl>` : ''}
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
  document.querySelectorAll('[data-photo-for]').forEach(b =>
    b.addEventListener('click', () => {
      const s = snakes.find(x => x.id === b.dataset.photoFor);
      if (typeof fillSelects === 'function') fillSelects();
      go('report-sighting');
      const sel = document.querySelector('#sight-species');
      if (sel && s) sel.value = s.title;
      const notes = document.querySelector('#sight-notes');
      if (notes && s && !notes.value) notes.value = `Photo contribution for: ${s.title} (${s.scientificName}) — `;
    }));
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
  hospitalsData = data.hospitals;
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

/* ---------------- Quick hotline strip (Directory) ---------------- */
let hospitalsData = [];
const ESSENTIAL = [
  ['911', '911', 'Emergency'],
  ['Sagip Palawan', '165', 'PDRRMO rescue'],
  ['Red Cross', '143', 'Ambulance'],
  ['Police', '116', 'PNP'],
  ['Fire', '160', 'BFP'],
  ['ONP', '169', 'Hospital'],
  ['Poison Ctr', '+63285241078', '24/7 advice'],
];

function renderHotlineStrip() {
  const strip = $('#hotline-strip');
  if (!strip) return;
  strip.innerHTML = ESSENTIAL.map(([label, dial, sub]) => `
    <a class="hotline-chip" href="tel:${dial}">
      <strong>${esc(label)}</strong><small>${esc(sub)}</small>
    </a>`).join('');
}

/* ---------------- Search dropdowns (tap-to-call) ---------------- */
function ddRow(title, sub, dial) {
  return `<a class="dd-item" href="tel:${telHref(dial || '165')}">
    <span class="dd-text"><strong>${esc(title)}</strong><small>${esc(sub || '')}</small></span>
    <span class="dd-call">📞 Call</span></a>`;
}

function setupSearchDropdowns() {
  const dInput = $('#dir-search'), dDd = $('#dir-dropdown');
  if (dInput && dDd) {
    const show = () => {
      const q = dInput.value.trim().toLowerCase();
      if (!q) { dDd.hidden = true; return; }
      const out = [];
      for (const o of (dir && dir.provinceWide ? dir.provinceWide : []).concat(dir && dir.puertoPrincesaCity ? dir.puertoPrincesaCity : [])) {
        if (((o.office || '') + ' ' + (o.numbers || []).join(' ')).toLowerCase().includes(q))
          out.push(ddRow(o.office, (o.numbers || []).join(' · '), (o.dial && o.dial[0]) || (o.numbers || [])[0]));
      }
      for (const m of (dir && dir.municipalities ? dir.municipalities : [])) {
        const hay = [m.name, ...(m.mdrrmo || []), ...(m.hospital || []), ...(m.rhu || []),
          ...(m.pnp || []), ...(m.bfp || [])].join(' ').toLowerCase();
        if (hay.includes(q)) {
          const first = (m.mdrrmo && m.mdrrmo[0]) || (m.hospital && m.hospital[0]) ||
            (m.rhu && m.rhu[0]) || (m.bfp && m.bfp[0]) || null;
          out.push(ddRow(m.name, first ? 'Rescue/hospital: ' + first : 'no local number — call 911 / Sagip 165', first || '165'));
        }
      }
      dDd.innerHTML = out.slice(0, 8).join('') || '<div class="dd-empty">No matches</div>';
      dDd.hidden = out.length === 0;
    };
    dInput.addEventListener('input', show);
    dInput.addEventListener('focus', show);
    document.addEventListener('click', e => {
      if (!dDd.contains(e.target) && e.target !== dInput) dDd.hidden = true;
    });
  }
  const sInput = $('#snake-search'), sDd = $('#snake-dropdown');
  if (sInput && sDd) {
    const show = () => {
      const q = sInput.value.trim().toLowerCase();
      if (!q) { sDd.hidden = true; return; }
      const out = snakes
        .filter(s => [s.title, s.scientificName, s.group, s.venom, s.alsoKnownAs, JSON.stringify(s.localNames || {})].join(' ').toLowerCase().includes(q))
        .slice(0, 8)
        .map(s => `<button class="dd-item" data-pick="${esc(s.title)}">
          <span class="dd-text"><strong>${esc(s.title)}</strong><small>${esc(s.scientificName)}</small></span>
          <span class="dd-call">View →</span></button>`);
      sDd.innerHTML = out.join('') || '<div class="dd-empty">No matches</div>';
      sDd.hidden = out.length === 0;
    };
    sInput.addEventListener('input', show);
    sInput.addEventListener('focus', show);
    sDd.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      sInput.value = b.dataset.pick;
      renderSnakes(b.dataset.pick);
      sDd.hidden = true;
    });
    document.addEventListener('click', e => {
      if (!sDd.contains(e.target) && e.target !== sInput) sDd.hidden = true;
    });
  }
}

/* ---------------- Facility map (user location + tap-to-call balloons) ---------------- */
let mapInited = false;
function haversineKm(a, b, c, d) {
  const R = 6371, t = Math.PI / 180;
  const x = (c - a) * t, y = (d - b) * t;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function maybeInitMap() {
  if (mapInited) return;
  mapInited = true;
  const wrap = $('#map-wrap');
  if (!window.L || !wrap) {
    if (wrap) wrap.innerHTML =
      '<p class="muted">The interactive map needs an internet connection. The facility list below works offline.</p>';
    return;
  }
  const pts = (hospitalsData || []).filter(h => h.lat && h.lng);
  const map = L.map('facility-map').setView([10.2, 118.9], 8);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17, attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  const markers = [];
  pts.forEach(h => {
    const call = h.phone
      ? `<a class="map-call" href="tel:${telHref(h.phone)}">📞 Call ${esc(h.phone)}</a><br>`
      : '<em>Phone to verify</em><br>';
    const m = L.marker([h.lat, h.lng]).addTo(map).bindPopup(
      `<b>${esc(h.name)}</b><br>${esc(h.municipality || '')}${h.level ? ' · ' + esc(h.level) : ''}<br>` +
      call +
      `<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${h.lat},${h.lng}">📍 Directions</a>`);
    markers.push({ h, m });
  });
  if (pts.length) map.fitBounds(L.featureGroup(markers.map(x => x.m)).getBounds().pad(0.15));
  const banner = $('#nearest-banner');
  if (navigator.geolocation && banner) {
    navigator.geolocation.getCurrentPosition(pos => {
      const ulat = pos.coords.latitude, ulng = pos.coords.longitude;
      L.circleMarker([ulat, ulng], { radius: 8, color: '#1a73e8', fillColor: '#4285F4', fillOpacity: .9 })
        .addTo(map).bindPopup('<b>You are here</b>').openPopup();
      let best = null;
      markers.forEach(x => {
        x.dist = haversineKm(ulat, ulng, x.h.lat, x.h.lng);
        if (!best || x.dist < best.dist) best = x;
      });
      if (best) {
        banner.innerHTML = `🏥 Nearest: <strong>${esc(best.h.name)}</strong> — ${best.dist.toFixed(1)} km` +
          (best.h.phone ? ` <a class="chip" href="tel:${telHref(best.h.phone)}">📞 Call now</a>` : '');
        banner.hidden = false;
        map.setView([ulat, ulng], 9);
      }
    }, () => {
      banner.innerHTML = '📍 Location unavailable — tap any map balloon to view and call a facility.';
      banner.hidden = false;
    }, { timeout: 8000, enableHighAccuracy: true });
  }
}

renderHotlineStrip();
setupSearchDropdowns();
