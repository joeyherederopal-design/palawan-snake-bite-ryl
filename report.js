/* report.js — snakebite incident + snake sighting data collection (research).
   Storage: localStorage 'palawan-ryl-reports-v1'. Export: JSON / CSV / Web Share.
   No backend: reports stay on the device until the user shares or downloads them. */

const RKEY = 'palawan-ryl-reports-v1';

function loadReports() {
  try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { return []; }
}
function saveReports(list) {
  try {
    localStorage.setItem(RKEY, JSON.stringify(list));
    return true;
  } catch (e) {
    alert('Storage is full — please share/download your reports, then delete some old ones.');
    return false;
  }
}
function newReportId(type) {
  return (type === 'bite' ? 'SB' : 'SS') + '-' + Date.now().toString(36).toUpperCase() +
    '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}
function formVal(id) {
  const el = document.querySelector(id);
  return el ? String(el.value || '').trim() : '';
}
function radioVal(name) {
  const el = document.querySelector('input[name="' + name + '"]:checked');
  return el ? el.value : null;
}
function checks(name) {
  return Array.from(document.querySelectorAll('input[name="' + name + '"]:checked')).map(x => x.value);
}

/* ---------- GPS capture ---------- */
function wireGeo(buttonId, statusId, latId, lngId) {
  const btn = document.querySelector(buttonId);
  if (!btn) return;
  btn.addEventListener('click', function () {
    const status = document.querySelector(statusId);
    if (!navigator.geolocation) {
      if (status) status.textContent = 'Location not supported on this device — enter coordinates manually.';
      return;
    }
    if (status) status.textContent = 'Getting GPS…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      const la = document.querySelector(latId), lo = document.querySelector(lngId);
      if (la) la.value = pos.coords.latitude.toFixed(6);
      if (lo) lo.value = pos.coords.longitude.toFixed(6);
      if (status) status.textContent = 'GPS captured (±' + Math.round(pos.coords.accuracy) + ' m) ✓';
    }, function () {
      if (status) status.textContent = 'GPS failed — enter coordinates manually or leave blank.';
    }, { enableHighAccuracy: true, timeout: 10000 });
  });
}

/* ---------- Photo: downscale + preview (keeps localStorage small) ---------- */
function wirePhoto(inputId, previewId) {
  const input = document.querySelector(inputId);
  const preview = document.querySelector(previewId);
  if (!input || !preview) return;
  input.addEventListener('change', function () {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        try {
          const max = 1024;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          preview.src = canvas.toDataURL('image/jpeg', 0.72);
          preview.hidden = false;
        } catch (e) { /* keep the report saveable even if the photo cannot be processed */ }
      };
      img.onerror = function () {};
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Collectors ---------- */
function geoFrom(latId, lngId) {
  const lat = parseFloat(formVal(latId)), lng = parseFloat(formVal(lngId));
  return {
    lat: isFinite(lat) ? lat : null,
    lng: isFinite(lng) ? lng : null,
    method: isFinite(lat) && isFinite(lng) ? 'gps-or-manual' : null
  };
}
function photoFrom(previewId) {
  const p = document.querySelector(previewId);
  return p && !p.hidden && p.src ? p.src : null;
}

function collectBite() {
  return {
    reportId: newReportId('bite'),
    type: 'bite',
    createdAt: new Date().toISOString(),
    incidentDate: formVal('#bite-date') || null,
    incidentTime: formVal('#bite-time') || null,
    municipality: formVal('#bite-muni') || null,
    barangay: formVal('#bite-brgy') || null,
    geo: geoFrom('#bite-lat', '#bite-lng'),
    age: parseInt(formVal('#bite-age'), 10) || null,
    sex: radioVal('bite-sex'),
    species: formVal('#bite-species') || 'unknown',
    speciesNotes: formVal('#bite-species-notes') || null,
    setting: formVal('#bite-setting') || null,
    activity: formVal('#bite-activity') || null,
    biteSite: formVal('#bite-site') || null,
    provoked: radioVal('bite-provoked'),
    symptoms: checks('bite-symptom'),
    firstAid: checks('bite-aid'),
    firstAidOther: formVal('#bite-aid-other') || null,
    careFacility: formVal('#bite-facility') || null,
    antivenomGiven: radioVal('bite-av'),
    timeToCare: formVal('#bite-ttc') || null,
    outcome: radioVal('bite-outcome'),
    reporterName: formVal('#bite-name') || null,
    reporterContact: formVal('#bite-contact') || null,
    reporterRelation: formVal('#bite-relation') || null,
    notes: formVal('#bite-notes') || null,
    photo: photoFrom('#bite-photo-preview')
  };
}

function collectSighting() {
  return {
    reportId: newReportId('sighting'),
    type: 'sighting',
    createdAt: new Date().toISOString(),
    incidentDate: formVal('#sight-date') || null,
    incidentTime: formVal('#sight-time') || null,
    municipality: formVal('#sight-muni') || null,
    barangay: formVal('#sight-brgy') || null,
    geo: geoFrom('#sight-lat', '#sight-lng'),
    species: formVal('#sight-species') || 'unknown',
    count: parseInt(formVal('#sight-count'), 10) || 1,
    condition: radioVal('sight-cond'),
    setting: formVal('#sight-setting') || null,
    notes: formVal('#sight-notes') || null,
    reporterName: formVal('#sight-name') || null,
    reporterContact: formVal('#sight-contact') || null,
    photo: photoFrom('#sight-photo-preview')
  };
}

/* ---------- Validation (soft — location is the one hard requirement) ---------- */
function validateReport(rep) {
  if (!rep.municipality && rep.geo.lat === null) {
    return 'Please set the municipality OR capture GPS — location is the core research data.';
  }
  return null;
}

/* ---------- Export: JSON / CSV / Share ---------- */
function exportPayload() {
  return {
    app: 'palawan-snake-bite-ryl',
    exportVersion: 1,
    exportedAt: new Date().toISOString(),
    purpose: 'Snakebite + snake sighting research data for Palawan (DOH/PhiTonS/SAKA).',
    reportCount: loadReports().length,
    reports: loadReports()
  };
}
function downloadBlob(text, filename, mime) {
  const blob = new Blob([text], { type: mime || 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
}
function csvCell(v) {
  const s = Array.isArray(v) ? v.join('; ') : (v === null || v === undefined ? '' : String(v));
  return '"' + s.replace(/"/g, '""') + '"';
}
function reportsToCsv(list) {
  const cols = ['reportId', 'type', 'createdAt', 'incidentDate', 'incidentTime', 'municipality', 'barangay',
    'geo.lat', 'geo.lng', 'age', 'sex', 'species', 'setting', 'activity', 'biteSite', 'provoked',
    'symptoms', 'firstAid', 'careFacility', 'antivenomGiven', 'timeToCare', 'outcome',
    'count', 'condition', 'reporterName', 'reporterContact', 'reporterRelation', 'notes'];
  const lines = [cols.join(',')];
  list.forEach(r => {
    lines.push(cols.map(c => {
      const v = c.indexOf('.') > -1 ? (r[c.split('.')[0]] || {})[c.split('.')[1]] : r[c];
      return csvCell(v);
    }).join(','));
  });
  return lines.join('\n');
}
function summarizeLine(r) {
  const where = [r.barangay, r.municipality].filter(Boolean).join(', ') || 'location n/a';
  const what = r.type === 'bite'
    ? 'bite' + (r.species && r.species !== 'unknown' ? ' (' + r.species + ')' : '') +
      (r.outcome ? ' — ' + r.outcome : '')
    : 'sighting' + (r.species && r.species !== 'unknown' ? ' (' + r.species + ')' : '');
  return '• ' + r.reportId + ' | ' + (r.incidentDate || (r.createdAt || '').slice(0, 10)) + ' | ' + where + ' | ' + what;
}
async function shareReports(list, title) {
  const text = (title || 'Palawan Snake Bite RYL — field reports for research') + '\n\n' +
    list.map(summarizeLine).join('\n');
  const jsonText = JSON.stringify(list.length === 1 ? list[0] : exportPayload(), null, 1);
  const filename = 'palawan-ryl-' + (list.length === 1 ? list[0].reportId : 'reports') + '.json';
  try {
    const file = new File([jsonText], filename, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: title || 'Palawan snakebite field reports', text: text });
      return true;
    }
  } catch (e) { /* fall through */ }
  try {
    if (navigator.share) {
      await navigator.share({ title: title || 'Palawan snakebite field reports', text: text });
      return true;
    }
  } catch (e) { /* fall through */ }
  downloadBlob(jsonText, filename);
  return true;
}

/* ---------- My Reports list ---------- */
function refreshCount() {
  const c = document.querySelector('#report-count');
  if (c) c.textContent = String(loadReports().length);
}
function renderReportLog() {
  refreshCount();
  const box = document.querySelector('#report-log-list');
  if (!box) return;
  const list = loadReports().slice().reverse();
  if (!list.length) {
    box.innerHTML = '<p class="muted">No reports yet. Your first incident or sighting report will appear here.</p>';
    return;
  }
  box.innerHTML = list.map(r => `
    <div class="hosp-card report-card">
      <div class="hosp-head">
        <div>
          <div class="hosp-name">${r.type === 'bite' ? '🐍' : '👀'} ${esc(r.reportId)}</div>
          <div class="muted tiny">${esc(r.type)} · ${esc(r.incidentDate || (r.createdAt || '').slice(0, 10))} ·
            ${esc([r.barangay, r.municipality].filter(Boolean).join(', ') || 'location n/a')}</div>
        </div>
      </div>
      <div class="tag-row">
        ${r.species && r.species !== 'unknown' ? `<span class="tag">${esc(r.species)}</span>` : ''}
        ${r.outcome ? `<span class="tag">${esc(r.outcome)}</span>` : ''}
        ${r.geo && r.geo.lat !== null ? '<span class="tag">geo ✓</span>' : ''}
        ${r.photo ? '<span class="tag">photo ✓</span>' : ''}
      </div>
      <div class="chip-row">
        <button class="chip" data-share-one="${esc(r.reportId)}">📤 Share</button>
        <button class="chip chip-alt" data-del-one="${esc(r.reportId)}">🗑 Delete</button>
      </div>
    </div>`).join('');
}

/* ---------- Fill species + municipality selects (from app data, with retries) ---------- */
function fillSelects() {
  ['bite-muni', 'sight-muni'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel || sel.dataset.filled) return;
    const names = ['Puerto Princesa City'];
    if (typeof dir !== 'undefined' && dir && dir.municipalities) {
      dir.municipalities.forEach(m => names.push(m.name));
    }
    if (names.length <= 1) return; /* dir not loaded yet — try again later */
    const keep = sel.value;
    sel.innerHTML = '<option value="">— select —</option>' +
      names.sort().map(n => '<option>' + esc(n) + '</option>').join('');
    sel.value = keep;
    sel.dataset.filled = '1';
  });
  ['bite-species', 'sight-species'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel || sel.dataset.filled) return;
    if (typeof snakes === 'undefined' || !snakes || !snakes.length) return;
    const keep = sel.value;
    sel.innerHTML = '<option value="unknown">Unknown snake</option>' +
      snakes.map(s => {
        const local = s.localNames ? ' (' + Object.values(s.localNames).map(v => String(v).split(' (')[0]).join(', ') + ')' : '';
        return '<option value="' + esc(s.title) + '">' + esc(s.title + local) + '</option>';
      }).join('') +
      '<option value="other">Other (describe in notes)</option>';
    sel.value = keep;
    sel.dataset.filled = '1';
  });
}

/* ---------- Init ---------- */
(function initReports() {
  wireGeo('#bite-geo', '#bite-geo-status', '#bite-lat', '#bite-lng');
  wireGeo('#sight-geo', '#sight-geo-status', '#sight-lat', '#sight-lng');
  wirePhoto('#bite-photo', '#bite-photo-preview');
  wirePhoto('#sight-photo', '#sight-photo-preview');
  fillSelects();
  setTimeout(fillSelects, 1500);
  setTimeout(fillSelects, 3000);
  refreshCount();

  const fb = document.querySelector('#form-bite');
  if (fb) fb.addEventListener('submit', function (e) {
    e.preventDefault();
    const rep = collectBite();
    const err = validateReport(rep);
    const errBox = document.querySelector('#bite-error');
    if (err) {
      if (errBox) { errBox.textContent = err; errBox.hidden = false; }
      return;
    }
    if (errBox) errBox.hidden = true;
    const list = loadReports();
    list.push(rep);
    if (!saveReports(list)) return;
    const idEl = document.querySelector('#bite-success-id');
    if (idEl) idEl.textContent = rep.reportId;
    const ok = document.querySelector('#bite-success');
    if (ok) { ok.hidden = false; ok.scrollIntoView({ behavior: 'smooth' }); }
    refreshCount();
  });

  const fs = document.querySelector('#form-sighting');
  if (fs) fs.addEventListener('submit', function (e) {
    e.preventDefault();
    const rep = collectSighting();
    const err = validateReport(rep);
    const errBox = document.querySelector('#sight-error');
    if (err) {
      if (errBox) { errBox.textContent = err; errBox.hidden = false; }
      return;
    }
    if (errBox) errBox.hidden = true;
    const list = loadReports();
    list.push(rep);
    if (!saveReports(list)) return;
    const idEl = document.querySelector('#sight-success-id');
    if (idEl) idEl.textContent = rep.reportId;
    const ok = document.querySelector('#sight-success');
    if (ok) { ok.hidden = false; ok.scrollIntoView({ behavior: 'smooth' }); }
    refreshCount();
  });

  const shareOne = function (id) {
    const rep = loadReports().filter(r => r.reportId === id);
    if (rep.length) shareReports(rep, 'Palawan Snake Bite RYL — field report ' + id);
  };
  const bs = document.querySelector('#bite-share-one');
  if (bs) bs.addEventListener('click', function () {
    const idEl = document.querySelector('#bite-success-id');
    if (idEl) shareOne(idEl.textContent);
  });
  const ss = document.querySelector('#sight-share-one');
  if (ss) ss.addEventListener('click', function () {
    const idEl = document.querySelector('#sight-success-id');
    if (idEl) shareOne(idEl.textContent);
  });

  const shareAll = document.querySelector('#rep-share');
  if (shareAll) shareAll.addEventListener('click', function () {
    const list = loadReports();
    if (!list.length) { alert('No reports to share yet.'); return; }
    shareReports(list);
  });
  const repJson = document.querySelector('#rep-json');
  if (repJson) repJson.addEventListener('click', function () {
    const list = loadReports();
    if (!list.length) { alert('No reports yet.'); return; }
    downloadBlob(JSON.stringify(exportPayload(), null, 1), 'palawan-ryl-reports.json');
  });
  const repCsv = document.querySelector('#rep-csv');
  if (repCsv) repCsv.addEventListener('click', function () {
    const list = loadReports();
    if (!list.length) { alert('No reports yet.'); return; }
    downloadBlob(reportsToCsv(list), 'palawan-ryl-reports.csv', 'text/csv');
  });

  const logList = document.querySelector('#report-log-list');
  if (logList) logList.addEventListener('click', function (e) {
    const sh = e.target.closest('[data-share-one]');
    if (sh) { shareOne(sh.dataset.shareOne); return; }
    const del = e.target.closest('[data-del-one]');
    if (del) {
      if (!confirm('Delete report ' + del.dataset.delOne + '? This cannot be undone.')) return;
      saveReports(loadReports().filter(r => r.reportId !== del.dataset.delOne));
      renderReportLog();
    }
  });

  /* re-render the log whenever the Report tab is opened */
  document.querySelectorAll('[data-go="report-log"], [data-go="report"]').forEach(el =>
    el.addEventListener('click', renderReportLog));
})();
