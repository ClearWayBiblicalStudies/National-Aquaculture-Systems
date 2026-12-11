let operators = [
  { id: 'tideway', name: 'Tideway Shellfish Co.', region: 'Maine', description: 'A fictional shellfish operator with a connected lease, hatchery, and processing facility.' },
  { id: 'blue-current', name: 'Blue Current Aquaculture', region: 'Washington', description: 'A fictional operator illustrating a regional network of leases and registrations.' },
  { id: 'marshline', name: 'Marshline Oyster Works', region: 'Louisiana', description: 'A fictional oyster operator connecting growing and processing activity along the Gulf.' }
];

let records = [
  { id: 't1', name: 'North Reach Lease', type: 'Lease', operator: 'tideway', place: 'Casco Bay, Maine', lat: 43.76, lon: -69.95 },
  { id: 't2', name: 'Tideway Hatchery', type: 'Hatchery', operator: 'tideway', place: 'Portland, Maine', lat: 43.66, lon: -70.25 },
  { id: 't3', name: 'Harbor Processing', type: 'Processing', operator: 'tideway', place: 'Portsmouth, New Hampshire', lat: 43.07, lon: -70.76 },
  { id: 'b1', name: 'Sound Inlet Lease', type: 'Lease', operator: 'blue-current', place: 'Puget Sound, Washington', lat: 47.75, lon: -122.55 },
  { id: 'b2', name: 'West Sound Lease', type: 'Lease', operator: 'blue-current', place: 'Olympia, Washington', lat: 47.04, lon: -122.90 },
  { id: 'b3', name: 'Blue Current Registration', type: 'Registration', operator: 'blue-current', place: 'Seattle, Washington', lat: 47.61, lon: -122.33 },
  { id: 'm1', name: 'Marsh Bay Lease', type: 'Lease', operator: 'marshline', place: 'Barataria Bay, Louisiana', lat: 29.45, lon: -89.95 },
  { id: 'm2', name: 'Marshline Processing', type: 'Processing', operator: 'marshline', place: 'Houma, Louisiana', lat: 29.59, lon: -90.72 }
];

let activity = [
  { date: '2025-03-18', operator: 'tideway', text: 'North Reach Lease added to the operator footprint.', label: 'LEASE ADDED' },
  { date: '2024-10-04', operator: 'blue-current', text: 'West Sound Lease added to the operator footprint.', label: 'LEASE ADDED' },
  { date: '2023-06-12', operator: 'marshline', text: 'Marshline Processing connected to the operator.', label: 'FACILITY CONNECTED' }
];

const byId = id => document.getElementById(id);
const search = byId('search');
const typeFilter = byId('type-filter');
let selectedId = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const FALLBACK_OPERATOR = { id: '', name: 'Unknown operator', region: '', description: '' };

function operatorFor(record) {
  return operators.find(operator => operator.id === record.operator) || FALLBACK_OPERATOR;
}

function matchingRecords() {
  const query = search.value.trim().toLowerCase();
  return records.filter(record => {
    const operator = operatorFor(record);
    return (typeFilter.value === 'all' || record.type === typeFilter.value) &&
      [record.name, record.type, record.place, operator.name, operator.region].some(value => value.toLowerCase().includes(query));
  });
}

function renderDetail(record) {
  const detail = byId('detail');
  if (!record) {
    detail.innerHTML = '<p class="eyebrow">OPERATOR SPOTLIGHT</p><h2>Every point has a story.</h2><p class="section-copy">Select a record on the plot or in the list to see the operator behind it and its connected footprint.</p><div class="empty-detail">✳ <span>SELECT A RECORD TO EXPLORE</span></div>';
    return;
  }
  const operator = operatorFor(record);
  const connected = records.filter(item => item.operator === operator.id);
  const history = activity.filter(item => item.operator === operator.id);
  detail.innerHTML = `<p class="eyebrow">OPERATOR SPOTLIGHT <span class="slash">/</span> FICTIONAL</p>
    <h2>${escapeHtml(operator.name)}</h2><p class="section-copy">${escapeHtml(operator.description)}</p>
    <div class="detail-meta"><div><span>REGION</span><strong>${escapeHtml(operator.region)}</strong></div><div><span>CONNECTED RECORDS</span><strong>${connected.length}</strong></div><div><span>SELECTED RECORD</span><strong>${escapeHtml(record.name)}</strong></div></div>
    <p class="detail-label">CONNECTED FOOTPRINT</p>
    <div class="footprint">${connected.map(item => `<span>${escapeHtml(item.name)} <small>${escapeHtml(item.type)}</small></span>`).join('')}</div>
    <p class="history">${history.length ? `Latest illustrative activity: ${escapeHtml(history[0].text)} (${escapeHtml(history[0].date)})` : 'No illustrative activity recorded.'}</p>`;
}

function render() {
  const visible = matchingRecords();
  if (!visible.some(record => record.id === selectedId)) selectedId = null;
  const selected = visible.find(record => record.id === selectedId);
  byId('result-count').textContent = visible.length;
  byId('map-count').textContent = `${visible.length} ${visible.length === 1 ? 'RECORD' : 'RECORDS'} SHOWN`;
  byId('map-empty').hidden = visible.length > 0;
  byId('markers').innerHTML = visible.map(record => {
    const x = (record.lon + 130) / 65 * 100;
    const y = (50 - record.lat) / 26 * 100;
    return `<button class="marker ${record.type.toLowerCase()} ${record.id === selectedId ? 'selected' : ''}" style="left:${x}%;top:${y}%" data-id="${escapeHtml(record.id)}" aria-label="${escapeHtml(record.name)}, ${escapeHtml(record.place)}" aria-pressed="${record.id === selectedId}"><span></span></button>`;
  }).join('');
  byId('results').innerHTML = visible.length ? visible.map(record => `<button class="result ${record.id === selectedId ? 'selected' : ''}" data-id="${escapeHtml(record.id)}" aria-pressed="${record.id === selectedId}"><span class="result-icon ${record.type.toLowerCase()}">✳</span><span class="result-body"><strong>${escapeHtml(record.name)}</strong><small>${escapeHtml(operatorFor(record).name)} · ${escapeHtml(record.place)}</small><span>${escapeHtml(record.type)}</span></span><span class="result-arrow">↗</span></button>`).join('') : '<p class="no-results">No matching records. Try another search or record type.</p>';
  renderDetail(selected);
}

function selectRecord(event) {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  const container = button.parentElement;
  selectedId = button.dataset.id;
  render();
  container.querySelector('button[aria-pressed="true"]').focus({ preventScroll: true });
}

byId('results').addEventListener('click', selectRecord);
byId('markers').addEventListener('click', selectRecord);
search.addEventListener('input', render);
typeFilter.addEventListener('change', render);
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
});
function renderActivity() {
  byId('activity').innerHTML = activity.map(item => `<div class="activity-row"><div class="activity-date">${escapeHtml(item.date.slice(0, 4))}<span>${escapeHtml(item.date.slice(5))}</span></div><div><span class="activity-tag">${escapeHtml(item.label)}</span><p>${escapeHtml(item.text)}</p><small>${escapeHtml(operatorFor(item).name)} · FICTIONAL</small></div><span class="activity-arrow">↗</span></div>`).join('');
}

function renderAll() {
  renderActivity();
  render();
}

// Optional live data: set window.NAS_SUPABASE = { url, anonKey } in config.js.
async function startSupabaseSync() {
  const config = window.NAS_SUPABASE;
  if (!config || !config.url || !config.anonKey || !window.supabase) return;
  const client = window.supabase.createClient(config.url, config.anonKey);
  const tables = { operators: 'operators', records: 'records', activity: 'activity' };
  const state = { operators, records, activity };
  const sorters = { activity: (a, b) => String(b.date).localeCompare(String(a.date)) };

  async function load(key) {
    const { data, error } = await client.from(tables[key]).select('*');
    if (error) { console.warn(`Supabase load failed for ${key}:`, error.message); return false; }
    state[key] = sorters[key] ? data.sort(sorters[key]) : data;
    return true;
  }

  function apply() {
    ({ operators, records, activity } = state);
    renderAll();
  }

  const loaded = await Promise.all(Object.keys(tables).map(load));
  if (loaded.every(Boolean)) apply();

  const channel = client.channel('nas-live');
  Object.keys(tables).forEach(key => {
    channel.on('postgres_changes', { event: '*', schema: 'public', table: tables[key] }, async () => {
      if (await load(key)) apply();
    });
  });
  channel.subscribe();
}

renderAll();
startSupabaseSync();
