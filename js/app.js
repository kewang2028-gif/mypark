/* MyPark — map app */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { fmtT, pct, clamp, distM, LOTS, PLACES, DAYS, DAYS_L, EVENT_CENTER } = MP;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ───────── icons ───────── */
  const IC = {
    home: '<path d="M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5M10 19v-5h4v5"/>',
    star: '<path d="M12 4.5l2.3 4.7 5.2.8-3.8 3.6.9 5.2L12 16.4l-4.6 2.4.9-5.2-3.8-3.6 5.2-.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M7 7l10 10M17 7L7 17"/>',
    back: '<path d="M14.5 5l-7 7 7 7"/>',
    chev: '<path d="M9.5 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4M8.2 14.5a6 6 0 1 1 7.6 0c-.5.4-.8 1-.8 1.6V17H9v-.9c0-.6-.3-1.2-.8-1.6z"/>',
    flag: '<path d="M6 21V4M6 5h11l-2.2 3.5L17 12H6"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
    warn: '<path d="M12 4.5l8.5 15h-17zM12 10v4.5M12 17.2v.2"/>',
    bus: '<rect x="5" y="4" width="14" height="13" rx="2.5"/><path d="M5 11h14M8 17v2.5M16 17v2.5M8.5 14h.01M15.5 14h.01"/>',
    walk: '<circle cx="13" cy="4.5" r="1.7"/><path d="M13 8.2l-2.6 4 2.6 2.8V20M10.4 12.2L8 13.8M13 9l3 2.6 2 .4M10.6 15.4L8.5 20"/>',
    car: '<path d="M5 16.5V12l2-5h10l2 5v4.5zM5 16.5V19M19 16.5V19M5 12h14M8 14.2h.01M16 14.2h.01"/>',
    bldg: '<path d="M6 20V6.5L12 4l6 2.5V20M9.5 9.5h.01M14.5 9.5h.01M9.5 13h.01M14.5 13h.01M10.5 20v-3.5h3V20"/>',
    book: '<path d="M5 18.5V6a2 2 0 0 1 2-2h12v13H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12"/>',
    cross: '<path d="M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11.2a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
    fork: '<path d="M7 4v7a2 2 0 0 0 4 0V4M9 11v9M16.5 4c-1.7 0-2.5 2-2.5 5s1 4 2.5 4v7"/>',
    loc: '<path d="M20 4L4 11l7 2 2 7z"/>',
    map: '<path d="M9 4.5L4 6.5v13l5-2 6 2 5-2v-13l-5 2zM9 4.5v13M15 6.5v13"/>',
    ext: '<path d="M13 5h6v6M19 5l-8.5 8.5M10 7H6.5A1.5 1.5 0 0 0 5 8.5v9A1.5 1.5 0 0 0 6.5 19h9a1.5 1.5 0 0 0 1.5-1.5V14"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  };
  const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
  const CAT_ICON = { School: 'bldg', Academic: 'bldg', Library: 'book', Hospital: 'cross', Athletics: 'flag', Recreation: 'flag', Dining: 'fork', Landmark: 'star', Museum: 'bldg', Arts: 'star', Shopping: 'bldg', 'Student life': 'bldg', Downtown: 'map', Pin: 'pin', Parking: 'car' };
  const CAT_COLOR = { School: '#5856d6', Academic: '#5856d6', Library: '#a2845e', Hospital: '#ff3b30', Athletics: '#30b0c7', Recreation: '#30b0c7', Dining: '#ff9500', Landmark: '#ffcc00', Museum: '#af52de', Arts: '#af52de', Shopping: '#ff9500', 'Student life': '#007aff', Downtown: '#8e8e93', Pin: '#ff3b30', Parking: '#007aff' };

  /* ───────── storage ───────── */
  const KEY = 'mypark:v1';
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { store = {}; }
  store = Object.assign({ theme: 'auto', profile: 'commuter', permit: MP.DEFAULT_PERMIT, home: null, favs: [], recents: [], traffic: true, labels: true, tipped: false }, store);
  if (!(MP.LOTS[store.permit] && MP.LOTS[store.permit].permitDeck)) store.permit = MP.DEFAULT_PERMIT;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode */ } };
  const homeOf = () => store.home || MP.DEFAULT_HOME;
  const slim = p => ({ id: p.id, name: p.name, short: p.short, sub: p.sub, ll: p.ll, cat: p.cat });
  const norm = o => (o.id && PLACES[o.id]) ? PLACES[o.id] : { id: o.id || `x:${o.ll[0].toFixed(5)},${o.ll[1].toFixed(5)}`, name: o.name, short: o.short || o.name, sub: o.sub || '', ll: o.ll, cat: o.cat || 'Place', lots: o.lots };

  /* ───────── state ───────── */
  const S = {
    place: null, view: 'home', lotId: null, sel: null, selManual: false,
    profile: store.profile, permit: store.permit, day: 1, t: 710, game: false,
    start: homeOf().ll, startName: 'Home', usingGeo: false,
    q: '', results: [], ext: [], active: -1, prevView: 'home',
  };
  let C = null;
  const mq = matchMedia('(max-width: 720px)');
  const isMobile = () => mq.matches;

  /* ───────── map ───────── */
  const STYLES = {
    light: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
    dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  };
  const themeNow = () => document.documentElement.dataset.theme;
  if (typeof maplibregl === 'undefined') {
    $('#map').innerHTML = '<div class="mapfail"><div><b>The map couldn’t load.</b><br>Check your internet connection and reload. MyPark loads its map tiles and map engine from the web.</div></div>';
  }
  const map = typeof maplibregl !== 'undefined' ? new maplibregl.Map({
    container: 'map', style: STYLES[themeNow()],
    bounds: [[-79.0565, 35.8975], [-79.0365, 35.9160]],
    fitBoundsOptions: { padding: initialPadding() },
    attributionControl: { compact: true }, maxPitch: 70, dragRotate: true,
  }) : null;
  function initialPadding() {
    const w = innerWidth, h = innerHeight;
    return isMobile() ? { top: 60, bottom: Math.round(h * .46) + 80, left: 20, right: 60 } : { top: 40, bottom: 110, left: Math.min(430, w * .45), right: 80 };
  }

  // cached GeoJSON so layers survive a style swap
  const EMPTY = { type: 'FeatureCollection', features: [] };
  const G = { event: EMPTY, alt: EMPTY, drive: EMPTY, bus: EMPTY, walk: EMPTY, done: EMPTY };
  const line = coords => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } });
  const W = (z1, z2, z3) => ['interpolate', ['linear'], ['zoom'], 12, z1, 15, z2, 18, z3];

  function addLayers() {
    const layers = map.getStyle().layers;
    const firstSym = (layers.find(l => l.type === 'symbol' && /label|place|poi/.test(l.id)) || layers.find(l => l.type === 'symbol') || {}).id;
    const dark = themeNow() === 'dark';
    for (const k of Object.keys(G)) {
      if (!map.getSource('mp-' + k)) map.addSource('mp-' + k, { type: 'geojson', data: G[k], lineMetrics: k === 'drive' });
    }
    const add = l => { if (!map.getLayer(l.id)) map.addLayer(l, firstSym); };
    add({ id: 'mp-event-fill', type: 'fill', source: 'mp-event', paint: { 'fill-color': '#ff3b30', 'fill-opacity': .1 } });
    add({ id: 'mp-event-line', type: 'line', source: 'mp-event', paint: { 'line-color': '#ff3b30', 'line-width': 1.6, 'line-opacity': .7, 'line-dasharray': [3, 2] } });
    add({ id: 'mp-alt-case', type: 'line', source: 'mp-alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': dark ? '#0b2540' : '#ffffff', 'line-width': W(5, 9, 15) } });
    add({ id: 'mp-alt-line', type: 'line', source: 'mp-alt', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': dark ? '#3b6ea8' : '#9cc3f5', 'line-width': W(3, 6, 11) } });
    add({ id: 'mp-bus-case', type: 'line', source: 'mp-bus', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0b6b33', 'line-width': W(6, 10, 17) } });
    add({ id: 'mp-bus-line', type: 'line', source: 'mp-bus', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': dark ? '#30d158' : '#34c759', 'line-width': W(4, 7, 12) } });
    add({ id: 'mp-drive-case', type: 'line', source: 'mp-drive', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': W(6, 11, 18), 'line-gradient': gradient(true) } });
    add({ id: 'mp-drive-line', type: 'line', source: 'mp-drive', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': W(4, 7.5, 13), 'line-gradient': gradient() } });
    add({ id: 'mp-done', type: 'line', source: 'mp-done', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': dark ? '#636366' : '#aeb4bf', 'line-width': W(4, 7.5, 13) } });
    add({ id: 'mp-walk', type: 'line', source: 'mp-walk', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': dark ? '#7d7aff' : '#5856d6', 'line-width': W(3, 5, 8), 'line-dasharray': [0, 1.8] } });
  }
  function setG(k, data) {
    G[k] = data;
    const s = map && map.getSource('mp-' + k);
    if (s) s.setData(data);
  }

  /* ───────── routing (OSRM, with straight-line fallback) ───────── */
  const RKEY = 'mypark:routes';
  let rcache = {};
  try { rcache = JSON.parse(localStorage.getItem(RKEY) || '{}'); } catch (e) { rcache = {}; }
  const pending = {};
  const rqueues = { drive: Promise.resolve(), foot: Promise.resolve() }; // one polite queue per public router
  function getRoute(kind, a, b) {
    const key = `${kind}:${a[0].toFixed(5)},${a[1].toFixed(5)}>${b[0].toFixed(5)},${b[1].toFixed(5)}`;
    if (rcache[key]) return Promise.resolve(rcache[key]);
    if (pending[key]) return pending[key];
    const base = kind === 'foot' ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' : 'https://router.project-osrm.org/route/v1/driving/';
    const url = `${base}${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson&steps=${kind === 'drive'}`;
    const fallback = () => ({ coords: [[a[1], a[0]], [b[1], b[0]]], distance: distM(a, b), steps: null, fallback: true });
    const run = async () => {
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
      try {
        const r = await fetch(url, { signal: ctl.signal });
        if (!r.ok) throw new Error(r.status);
        const j = await r.json();
        const rt = j.routes && j.routes[0];
        if (!rt) throw new Error('no route');
        const coords = rt.geometry.coordinates;
        const steps = kind === 'drive' ? rt.legs[0].steps.map(s => ({
          type: s.maneuver.type, modifier: s.maneuver.modifier || '', exit: s.maneuver.exit, bearing: s.maneuver.bearing_after,
          name: s.name || s.ref || '', distance: s.distance,
        })) : null;
        const out = { coords: [[a[1], a[0]], ...coords, [b[1], b[0]]], distance: rt.distance, steps };
        rcache[key] = out;
        const keys = Object.keys(rcache); if (keys.length > 80) delete rcache[keys[0]];
        try { localStorage.setItem(RKEY, JSON.stringify(rcache)); } catch (e) { /* full */ }
        return out;
      } catch (e) { return fallback(); } finally { clearTimeout(tm); }
    };
    // one request at a time, politely spaced, for the free public routers
    const p = rqueues[kind].then(run).finally(() => delete pending[key]);
    rqueues[kind] = p.then(() => new Promise(r => setTimeout(r, 100)));
    pending[key] = p;
    return p;
  }
  function legPromises(p) {
    const pr = p.lot.kind === 'pr';
    return {
      drive: getRoute('drive', S.start, p.lot.ll),
      bus: pr ? getRoute('drive', p.lot.ll, p.stop.ll) : Promise.resolve(null),
      walk: getRoute('foot', pr ? p.stop.ll : p.lot.ll, S.place.ll),
    };
  }
  async function legGeoms(p) {
    const q = legPromises(p);
    const [drive, bus, walk] = await Promise.all([q.drive, q.bus, q.walk]);
    return { drive, bus, walk };
  }

  let routeTok = 0;
  async function drawRoutes(fit) {
    if (!map) return;
    const tok = ++routeTok;
    if (!S.place || !C) {
      ['alt', 'drive', 'bus', 'walk', 'done'].forEach(k => setG(k, EMPTY));
      stopMarker.remove();
      return;
    }
    const sel = C.byId[S.sel];
    const others = C.plans.filter(p => p.id !== sel.id && p.acc.ok);
    const q = legPromises(sel);
    others.forEach(p => getRoute('drive', S.start, p.lot.ll)); // prefetch alternatives
    if (sel.stop) stopMarker.setLngLat([sel.stop.ll[1], sel.stop.ll[0]]).addTo(map); else stopMarker.remove();
    setG('done', EMPTY);
    // draw each leg as soon as it arrives; fit once to the whole trip's endpoints right away
    if (fit) fitTo([[S.start[1], S.start[0]], [sel.lot.ll[1], sel.lot.ll[0]], [S.place.ll[1], S.place.ll[0]]]);
    const drawn = {};
    const refit = () => { if (fit && drawn.drive && drawn.walk && (drawn.bus || !sel.stop)) fitTo([...drawn.drive, ...(drawn.bus || []), ...drawn.walk]); };
    q.drive.then(r => { if (tok !== routeTok) return; drawn.drive = r.coords; setG('drive', line(r.coords)); refit(); });
    q.bus.then(r => { if (tok !== routeTok) return; drawn.bus = r && r.coords; setG('bus', r ? line(r.coords) : EMPTY); refit(); });
    q.walk.then(r => { if (tok !== routeTok) return; drawn.walk = r.coords; setG('walk', line(r.coords)); refit(); });
    await Promise.all([q.drive, q.bus, q.walk]);
    if (tok !== routeTok) return;
    const alts = await Promise.all(others.map(p => getRoute('drive', S.start, p.lot.ll).then(r => ({ id: p.id, r }))));
    if (tok !== routeTok) return;
    setG('alt', { type: 'FeatureCollection', features: alts.map(a => ({ type: 'Feature', properties: { id: a.id }, geometry: { type: 'LineString', coordinates: a.r.coords } })) });
  }
  function fitPadding() {
    const h = innerHeight, w = innerWidth;
    if (isMobile()) return { top: 70, bottom: Math.min(h - 160, sheetPx() + $('#timebar').offsetHeight + 30), left: 64, right: 72 };
    return { top: 90, bottom: 160, left: Math.min(450, w * .5), right: 80 };
  }
  function fitTo(coords, opts = {}) {
    if (!coords.length) return;
    const b = new maplibregl.LngLatBounds(coords[0], coords[0]);
    coords.forEach(c => b.extend(c));
    map.fitBounds(b, { padding: fitPadding(), maxZoom: 16.2, duration: 900, pitch: is3d ? 50 : 0, bearing: 0, ...opts });
  }
  // route color by simulated congestion; the casing gets a darker twin so traffic never reads as a highway
  function gradient(casing = false) {
    const dark = themeNow() === 'dark';
    const blue = casing ? (dark ? '#0a3d80' : '#0a56c2') : (dark ? '#0a84ff' : '#1a7cff');
    const p = S.place && C && C.byId[S.sel];
    const flat = ['interpolate', ['linear'], ['line-progress'], 0, blue, 1, blue];
    if (!store.traffic || !p || p.tf < 1.12) return flat;
    const tf = p.tf, heavy = tf >= 1.3;
    const c = casing ? (heavy ? '#8a0f0a' : '#9a3a00') : (heavy ? '#ff3b30' : '#ff6a00');
    const from = !heavy ? .6 : tf < 1.55 ? .45 : .3;
    return ['interpolate', ['linear'], ['line-progress'], 0, blue, from, blue, from + .08, c, .97, c, 1, heavy ? c : blue];
  }
  function applyTraffic() {
    if (!map || !map.getLayer('mp-drive-line')) return;
    map.setPaintProperty('mp-drive-line', 'line-gradient', gradient());
    map.setPaintProperty('mp-drive-case', 'line-gradient', gradient(true));
  }

  /* ───────── markers ───────── */
  const lotMk = {};
  const mk = (el, ll, opts = {}) => map ? new maplibregl.Marker({ element: el, ...opts }).setLngLat([ll[1], ll[0]]) : null;
  const div = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  for (const id in LOTS) {
    const el = document.createElement('button');
    el.className = 'lotpin';
    el.innerHTML = `<span class="lp"><span class="lb">${LOTS[id].kind === 'pr' ? ico('bus') : 'P'}</span><span class="lv"></span></span><span class="ln">${esc(LOTS[id].short)}</span>`;
    el.addEventListener('click', e => { e.stopPropagation(); openLot(id); });
    const wrap = document.createElement('div'); wrap.appendChild(el); // maplibre owns the wrapper's classes
    lotMk[id] = { el, m: mk(wrap, LOTS[id].ll, { anchor: 'top', offset: [0, -14] }) };
    if (map) lotMk[id].m.addTo(map);
  }
  const homeEl = div('homepin', ico('home'));
  homeEl.title = 'Home: where trips start';
  const homeMarker = mk(homeEl, homeOf().ll);
  if (map) homeMarker.addTo(map);
  const meMarker = mk(div('mepin', ''), homeOf().ll);
  const stopMarker = mk(div('stoppin', ico('bus')), homeOf().ll);
  let destMarker = null, evMarker = null;
  function placeDest() {
    if (destMarker) destMarker.remove(), destMarker = null;
    if (!S.place || !map) return;
    const p = S.place;
    const el = div('destpin', `<div class="db" style="background:${CAT_COLOR[p.cat] || 'var(--red)'}">${ico(CAT_ICON[p.cat] || 'pin')}</div><div class="dt" style="background:${CAT_COLOR[p.cat] || 'var(--red)'}"></div><div class="dn">${esc(p.short || p.name)}</div>`);
    destMarker = mk(el, p.ll, { anchor: 'bottom', offset: [0, 18] }).addTo(map);
  }
  function stClass(o) { return 'st-' + MP.stOf(o).k; }
  function updateMarkers() {
    const inPlan = C ? new Set(C.plans.map(p => p.id)) : null;
    const selLot = S.view === 'lot' ? S.lotId : (C ? S.sel : null);
    for (const id in lotMk) {
      const lot = LOTS[id], o = MP.occAt(lot, S.day, S.t, S.game), st = MP.stOf(o), ok = accOf(lot).ok;
      const el = lotMk[id].el;
      el.className = `lotpin st-${st.k}${ok ? '' : ' off'}${inPlan && !inPlan.has(id) ? ' dim' : ''}${selLot === id ? ' sel' : ''}`;
      $('.lv', el).textContent = store.labels ? pct(o) + '%' : '';
      $('.lv', el).style.display = store.labels ? '' : 'none';
      el.setAttribute('aria-label', `${lot.name}, about ${pct(o)}% full at ${fmtT(S.t)}${ok ? '' : ', not in your profile'}`);
      if (lotMk[id].m) lotMk[id].m.getElement().style.zIndex = selLot === id ? 5 : inPlan && inPlan.has(id) ? 3 : 1;
    }
    if (map) {
      homeMarker.setLngLat([homeOf().ll[1], homeOf().ll[0]]);
      if (S.usingGeo) { homeMarker.remove(); meMarker.setLngLat([S.start[1], S.start[0]]).addTo(map); }
      else { meMarker.remove(); homeMarker.addTo(map); }
    }
    updateEvent();
  }
  function circle(center, r, n = 64) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * 2 * Math.PI;
      out.push([center[1] + r / (111320 * Math.cos(center[0] * Math.PI / 180)) * Math.cos(a), center[0] + r / 110540 * Math.sin(a)]);
    }
    return out;
  }
  function updateEvent() {
    if (!map) return;
    if (S.game) {
      if (G.event === EMPTY) setG('event', { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [circle(EVENT_CENTER, 430)] } });
      if (!evMarker) evMarker = mk(div('evlabel', 'Game-day traffic · simulated'), [EVENT_CENTER[0] + .0042, EVENT_CENTER[1]]).addTo(map);
    } else {
      if (G.event !== EMPTY) setG('event', EMPTY);
      if (evMarker) evMarker.remove(), evMarker = null;
    }
  }

  /* ───────── model glue ───────── */
  const stFor = () => ({ profile: S.profile, permit: S.permit, day: S.day, t: S.t, game: S.game, start: S.start });
  const accOf = lot => MP.accessOf(lot, stFor());
  function recompute() {
    if (!S.place) { C = null; return false; }
    C = MP.compute(stFor(), S.place);
    let want = S.sel;
    if (!S.selManual || !C.byId[S.sel]) want = (C.best || C.plans[0]).id;
    const changed = want !== S.sel;
    S.sel = want;
    return changed;
  }
  function update({ routes = false, fit = false, panel = true } = {}) {
    const changed = recompute();
    if (panel) renderPanel();
    updateMarkers(); applyTraffic(); updateTimebar(); queueHash();
    if (routes || changed) drawRoutes(fit);
  }

  /* ───────── panel ───────── */
  const pbody = $('#pbody'), qEl = $('#q'), sbox = $('#searchbox');
  let lastView = null;
  function renderPanel() {
    const keep = lastView === S.view ? pbody.scrollTop : 0;
    const v = S.view;
    pbody.innerHTML = v === 'results' ? viewResults() : v === 'place' ? viewPlace() : v === 'lot' ? viewLot() : v === 'homeset' ? viewHomeSet() : viewHome();
    pbody.scrollTop = keep;
    lastView = v;
    qEl.setAttribute('aria-expanded', v === 'results');
    if (v === 'lot') bindChart();
  }
  const conf = c => c >= 3 ? 'High' : c === 2 ? 'Medium' : 'Low';
  const when = () => `${DAYS[S.day]} ${fmtT(S.t)}`;
  function placeRow(p, act = 'open', i = '') {
    const c = CAT_COLOR[p.cat] || 'var(--gray)';
    const d = distM(S.start, p.ll) / 1609.34;
    return `<button class="row${S.active === +i && act === 'res' ? ' act' : ''}" data-act="${act}" data-id="${esc(p.id)}" data-i="${i}">
      <span class="ri" style="background:${c}">${ico(CAT_ICON[p.cat] || 'pin')}</span>
      <span class="rt"><b>${esc(p.name)}</b><span>${esc(p.cat || 'Place')}${p.sub ? ' · ' + esc(p.sub) : ''}</span></span>
      <span class="rr">${d.toFixed(1)} mi</span></button>`;
  }
  function lotRow(lot, act = 'lot', i = '') {
    const o = MP.occAt(lot, S.day, S.t, S.game), st = MP.stOf(o), acc = accOf(lot), ok = acc.ok;
    const pay = lot.permitDeck && S.profile === 'commuter' && ok ? 'Your permit deck' : lot.pay;
    return `<button class="row opt st-${ok ? st.k : 'off'}${ok ? '' : ' off'}${S.active === +i && act === 'res-lot' ? ' act' : ''}" data-act="${act}" data-id="${lot.id}" data-i="${i}">
      <span class="ri sq">${lot.kind === 'pr' ? ico('bus') : 'P'}</span>
      <span class="rt"><b>${esc(lot.short)}</b><span>${esc(pay)} · ${ok ? st.t : esc(acc.label)}</span></span>
      <span class="rr" style="width:64px"><b>${pct(o)}%</b><span class="meter"><i style="width:${pct(o)}%"></i></span></span></button>`;
  }
  function viewHome() {
    const h = homeOf(), favs = store.favs.map(norm), rec = store.recents.map(norm);
    const sugg = ['kfbs', 'davis', 'union', 'hosp'].map(k => PLACES[k]);
    const lots = Object.values(LOTS).sort((a, b) => MP.occAt(a, S.day, S.t, S.game) - MP.occAt(b, S.day, S.t, S.game));
    return `
      <div class="sect"><h2>Favorites</h2></div>
      <div class="favs">
        <button class="fav home" data-act="homeset"><span class="fc">${ico(S.usingGeo ? 'loc' : 'home')}</span><b>${S.usingGeo ? 'Location' : 'Home'}</b><small>${store.home ? 'Start' : 'Demo start'}</small></button>
        ${favs.map(f => `<button class="fav star" data-act="open" data-id="${esc(f.id)}"><span class="fc" style="background:${CAT_COLOR[f.cat] || 'var(--orange)'}">${ico(CAT_ICON[f.cat] || 'star')}</span><b>${esc(f.short || f.name)}</b><small>${(distM(S.start, f.ll) / 1609.34).toFixed(1)} mi</small></button>`).join('')}
        <button class="fav add" data-act="focus"><span class="fc">${ico('plus')}</span><b>Add</b></button>
      </div>
      ${rec.length ? `<div class="sect"><h2>Recents</h2><button class="lnk" data-act="clear-recents">Clear</button></div>
        <div class="card">${rec.map(p => placeRow(p)).join('')}</div>`
        : `<div class="sect"><h2>Where to?</h2></div><div class="card">${sugg.map(p => placeRow(p)).join('')}</div>`}
      <div class="sect"><h2>Parking</h2><span style="font-size:13px;color:var(--ink-2)">${when()}${S.game ? ' · game day' : ''}</span></div>
      <div class="card">${lots.map(l => lotRow(l)).join('')}</div>
      <p class="note">Occupancy, traffic and times are simulated demo data. A student concept prototype, not an official UNC service. Tip: ${isMobile() ? 'long-press' : 'right-click'} the map to drop a pin.</p>`;
  }
  function viewResults() {
    const r = S.results, lots = S.resLots;
    let i = 0, html = '';
    if (!r.length && !lots.length && !S.ext.length) html = `<div class="empty">No places match “${esc(S.q)}”.${S.extLoading ? ' Searching the wider map…' : ' Try a building name, or right-click the map to drop a pin.'}</div>`;
    if (r.length) html += `<div class="sect"><h3>Places</h3></div><div class="card">${r.map(p => placeRow(p, 'res', i++)).join('')}</div>`;
    if (lots.length) html += `<div class="sect"><h3>Parking</h3></div><div class="card">${lots.map(l => lotRow(l, 'res-lot', i++)).join('')}</div>`;
    if (S.ext.length) html += `<div class="sect"><h3>More in Chapel Hill</h3></div><div class="card">${S.ext.map((p, k) => placeRow(p, 'res-ext', i++).replace('data-id', `data-k="${k}" data-id`)).join('')}</div>`;
    return html;
  }
  function viewPlace() {
    const p = S.place, sel = C.byId[S.sel], best = C.best, isFav = store.favs.some(f => f.id === p.id);
    const legs = MP.legsOf(sel), tot = legs.reduce((a, l) => a + l.min, 0);
    const legKey = { drive: 'lg-drive', search: 'lg-search', bus: 'lg-bus', walk: 'lg-walk' };
    const usualNote = C.usual && C.usual.id !== sel.id ? '' : '';
    return `
      <div class="phead">
        <div class="pt"><h1>${esc(p.name)}</h1><p>${esc(p.cat || 'Place')}${p.sub ? ' · ' + esc(p.sub) : ''}</p></div>
        <button class="circbtn${isFav ? ' on' : ''}" data-act="fav" aria-pressed="${isFav}" aria-label="${isFav ? 'Remove from' : 'Add to'} favorites" title="Favorite">${ico('star')}</button>
        <button class="circbtn" data-act="close" aria-label="Close" title="Close">${ico('x')}</button>
      </div>
      <div class="leave">
        <button class="chip blue" data-act="now" title="Use the time slider to change">${ico('clock')}Leave ${when()}</button>
        <button class="chip" data-act="homeset">${ico(S.usingGeo ? 'loc' : 'home')}From ${S.usingGeo ? 'my location' : 'Home'}</button>
        ${S.game ? `<span class="chip ev">${ico('flag')}Game day</span>` : ''}
      </div>
      <div class="seg full" role="radiogroup" aria-label="Parking profile">
        ${Object.entries(MP.PROFILES).map(([k, v]) => `<button role="radio" data-act="profile" data-id="${k}" aria-checked="${S.profile === k}">${v}</button>`).join('')}
      </div>
      ${S.profile === 'commuter' ? permitPicker() : ''}
      <div class="insight${S.game ? ' ev' : ''}">${ico(S.game ? 'flag' : 'bulb')}<span>${esc(MP.insightOf(C, stFor()))}</span></div>
      <div class="card best">
        <div class="bh">
          <div class="bt">
            <div class="tag" style="${sel.usable ? '' : 'color:var(--red)'}">${!sel.usable ? 'Not available' : best && sel.id === best.id ? 'Best option' : 'Your pick'}</div>
            <div class="big">${sel.total} <small>min</small></div>
            <div class="sub">Arrive ${fmtT(sel.classAt)} · via ${esc(sel.lot.short)}</div>
          </div>
          <button class="gobtn" data-act="go" ${sel.usable ? '' : 'disabled style="opacity:.4;cursor:not-allowed"'} aria-label="Start navigation">Go</button>
        </div>
        <div class="legs" aria-hidden="true">${legs.map(l => `<i class="${legKey[l.k]}" style="flex:${Math.max(l.min, .6)}" title="${l.label}: ${l.min} min"></i>`).join('')}</div>
        <div class="legkey">${legs.map(l => `<span><i class="${legKey[l.k]}"></i>${l.label} ${l.min} min</span>`).join('')}</div>
        <div class="bfacts">
          <div><b>${pct(sel.occArr)}%</b>full on arrival</div>
          <div><b>${sel.searchLo === sel.searchHi ? sel.search : sel.searchLo + '–' + sel.searchHi} min</b>to find a space</div>
          <div><b>${conf(sel.conf)}</b>confidence</div>
        </div>
        ${sel.restricted ? `<div class="insight ev" style="margin-top:10px">${ico('warn')}<span>${esc(sel.restricted)}</span></div>` : ''}
        ${!sel.acc.ok ? `<div class="insight ev" style="margin-top:10px">${ico('lock')}<span>${esc(sel.acc.note)}</span></div>` : ''}
        ${S.game && sel.exitDelay >= 4 ? `<p class="note" style="margin-top:8px">Leaving after a ${MP.STAY / 60}-hour stay: about ${sel.exitDelay} min of event traffic.</p>` : ''}
        <button class="lotlink ${stClass(sel.occArr)}" data-act="lot" data-id="${sel.id}">
          <span class="ri">${sel.lot.kind === 'pr' ? ico('bus') : 'P'}</span>
          <span class="rt"><b>${esc(sel.lot.name)}</b><span>Forecast, access and details</span></span>${ico('chev', 'chev')}
        </button>
        ${best && sel.id !== best.id ? `<button class="btn" style="width:100%;margin-top:8px;height:38px;font-size:14px" data-act="sel" data-id="${best.id}">Switch to best: ${esc(best.lot.short)} · ${best.total} min</button>` : ''}
      </div>
      <div class="sect"><h3>All ways to get there</h3></div>
      <div class="card">${C.plans.map(pl => {
        const st = pl.usable ? stClass(pl.occArr) : 'st-off';
        const why = !pl.acc.ok ? pl.acc.label : pl.restricted ? 'Reserved for event' : `${pct(pl.occArr)}% on arrival · ${pl.search} min to park`;
        const delta = best && pl.usable && pl.id !== best.id ? `+${pl.total - best.total} min` : pl.usable ? (best && pl.id === best.id ? 'Fastest' : '') : '';
        return `<div style="display:flex;align-items:center" class="${pl.id === sel.id ? 'opt sel' : 'opt'}">
          <button class="row opt ${st}${pl.usable ? '' : ' off'}" style="flex:1" data-act="sel" data-id="${pl.id}" aria-pressed="${pl.id === sel.id}">
            <span class="ri sq">${pl.lot.kind === 'pr' ? ico('bus') : 'P'}</span>
            <span class="rt"><b>${esc(pl.lot.short)}</b><span>${esc(why)}</span></span>
            <span class="rr"><b>${pl.usable ? pl.total + ' min' : '—'}</b>${delta}</span>
          </button>
          <button class="circbtn" style="margin-right:10px;background:none" data-act="lot" data-id="${pl.id}" aria-label="${esc(pl.lot.short)} details">${ico('chev')}</button>
        </div>`;
      }).join('')}</div>
      <p class="note">Tap a route on the map or a row to compare. Drag the time slider to see how the answer changes through the day. All conditions are simulated.${usualNote}</p>`;
  }
  function permitPicker() {
    const decks = MP.PERMIT_DECKS().sort((a, b) => a.short.localeCompare(b.short));
    return `<label class="permitrow">${ico('car')}<span>Permit deck</span>
      <select id="permitSel" aria-label="Your permit deck">${decks.map(l => `<option value="${l.id}"${l.id === S.permit ? ' selected' : ''}>${esc(l.short)}</option>`).join('')}</select>${ico('chev', 'chev')}</label>`;
  }
  function setPermit(id) {
    if (!(LOTS[id] && LOTS[id].permitDeck) || id === S.permit) return;
    S.permit = id; store.permit = id; save(); S.selManual = false;
    update({ routes: true, fit: S.view === 'place' });
    toast(`Permit deck: ${LOTS[id].short}`);
  }
  function viewLot() {
    const lot = LOTS[S.lotId], acc = accOf(lot), plan = C && C.byId[S.lotId];
    const pk = MP.peakOf(lot, S.day, S.game);
    return `
      <div class="phead">
        <button class="circbtn" data-act="back" aria-label="Back" title="Back">${ico('back')}</button>
        <div class="pt"><h1>${esc(lot.name)}</h1><p>${esc(lot.pay)} · ${lot.kind === 'pr' ? 'Park & ride lot' : lot.kind === 'deck' ? 'Parking deck' : 'Surface lot'}</p></div>
        <button class="circbtn" data-act="close-lot" aria-label="Close" title="Close">${ico('x')}</button>
      </div>
      <div class="stats" id="lotStats">${lotStats(lot, plan, pk)}</div>
      <div class="card chartcard">
        <h4>${DAYS_L[S.day]}${S.game ? ' · game day' : ''}</h4>
        <p>Peaks around ${pct(pk.v)}% at ${fmtT(pk.t)}. Drag the chart to change the time.</p>
        <svg class="chart" id="chart" viewBox="0 0 340 120" preserveAspectRatio="none" role="img" aria-label="Occupancy through the day">${chartInner(lot, plan)}</svg>
      </div>
      <div class="card chartcard">
        <h4>This week</h4><p>How full it gets by hour. Tap a square to jump there.</p>
        <div class="heat">${heatHTML(lot)}</div>
      </div>
      <div class="card access ${acc.ok ? 'st-good' : 'st-crit'}">${ico(acc.ok ? 'check' : 'lock')}<div><b>${esc(acc.label)}</b> · ${esc(MP.PROFILES[S.profile])}<br><span style="color:var(--ink-2)">${esc(acc.note)}</span>${lot.permitDeck && S.profile === 'commuter' && !acc.ok ? `<br><button class="lnk" style="margin-top:6px" data-act="permit" data-id="${lot.id}">Make this my permit deck</button>` : ''}</div></div>
      ${plan && plan.restricted ? `<div class="card access st-crit">${ico('warn')}<div>${esc(plan.restricted)}</div></div>` : ''}
      <div class="card access st-off">${ico('info')}<div style="color:var(--ink-2)">${esc(lot.verified)}</div></div>
      <div class="acts">
        <button class="btn go" data-act="golot" ${acc.ok && !(plan && plan.restricted) ? '' : 'disabled style="opacity:.45"'}>${ico('car')}Go</button>
        <a class="btn" href="https://maps.apple.com/?daddr=${lot.ll[0]},${lot.ll[1]}&dirflg=d" target="_blank" rel="noopener">${ico('ext')}Apple Maps</a>
        <a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${lot.ll[0]},${lot.ll[1]}" target="_blank" rel="noopener">${ico('ext')}Google</a>
      </div>
      <p class="note">Forecasts are simulated. MyPark never promises a specific open space.</p>`;
  }
  function lotStats(lot, plan, pk) {
    const o = MP.occAt(lot, S.day, S.t, S.game), st = MP.stOf(o);
    const second = plan
      ? { l: `When you arrive`, v: plan.occArr, s: `${fmtT(plan.arrive)} · ~${plan.search} min to park` }
      : { l: 'Peak today', v: pk.v, s: `around ${fmtT(pk.t)}` };
    return `<div class="card stat st-${st.k}"><small>At ${fmtT(S.t)}</small><b>${pct(o)}%</b><span>${st.t}</span></div>
      <div class="card stat ${stClass(second.v)}"><small>${second.l}</small><b>${pct(second.v)}%</b><span>${second.s}</span></div>`;
  }
  const CX = t => 26 + (t - 420) / 720 * 306, CY = v => 8 + (1 - v / 100) * 92;
  function chartInner(lot, plan) {
    const pts = [];
    for (let t = 420; t <= 1140; t += 10) pts.push([CX(t), CY(MP.occAt(lot, S.day, t, S.game))]);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
    const nowO = MP.occAt(lot, S.day, S.t, S.game);
    let out = `<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--blue)" stop-opacity=".35"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>`;
    [0, 50, 100].forEach(v => out += `<line x1="26" x2="332" y1="${CY(v)}" y2="${CY(v)}" stroke="var(--sep)"/><text x="0" y="${CY(v) + 3}">${v}%</text>`);
    out += `<line x1="26" x2="332" y1="${CY(93)}" y2="${CY(93)}" stroke="var(--orange)" stroke-dasharray="3 3" opacity=".8"/>`;
    out += `<path d="${d}L${CX(1140)},${CY(0)}L${CX(420)},${CY(0)}Z" fill="url(#cg)"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2"/>`;
    ['7a', '10a', '1p', '4p', '7p'].forEach((l, i) => out += `<text x="${CX(420 + i * 180) - (i === 4 ? 12 : i ? 6 : 0)}" y="118">${l}</text>`);
    if (plan) out += `<line x1="${CX(plan.arrive)}" x2="${CX(plan.arrive)}" y1="8" y2="100" stroke="var(--green)" stroke-width="1.5" stroke-dasharray="2 2"/><circle cx="${CX(plan.arrive)}" cy="${CY(plan.occArr)}" r="4" fill="var(--green)" stroke="var(--card-solid)" stroke-width="1.5"/>`;
    out += `<line x1="${CX(S.t)}" x2="${CX(S.t)}" y1="8" y2="100" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${CX(S.t)}" cy="${CY(nowO)}" r="5" fill="var(--blue)" stroke="var(--card-solid)" stroke-width="2"/>`;
    return out;
  }
  function heatHTML(lot) {
    let h = '<span></span>';
    for (let hr = 7; hr < 19; hr++) h += `<span>${hr % 3 === 1 ? (hr > 12 ? hr - 12 + 'p' : hr === 12 ? '12p' : hr + 'a') : ''}</span>`;
    DAYS.forEach((d, di) => {
      h += `<span>${d}</span>`;
      for (let hr = 7; hr < 19; hr++) {
        const t = hr * 60 + 30, o = MP.occAt(lot, di, t, S.game), st = MP.stOf(o);
        const cur = di === S.day && S.t >= hr * 60 && S.t < hr * 60 + 60;
        h += `<button class="st-${st.k}${cur ? ' cur' : ''}" style="--a:${(.25 + o / 100 * .75).toFixed(2)}" data-act="heat" data-d="${di}" data-t="${hr * 60}" aria-label="${d} ${fmtT(hr * 60)}: about ${pct(o)}% full" title="${d} ${fmtT(hr * 60)} · ${pct(o)}%"></button>`;
      }
    });
    return h;
  }
  function bindChart() {
    const svg = $('#chart'); if (!svg) return;
    let drag = false;
    const at = e => { const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 340; return clamp(Math.round((420 + (x - 26) / 306 * 720) / 5) * 5, 420, 1140); };
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); setTimeLight(at(e)); });
    svg.addEventListener('pointermove', e => { if (drag) setTimeLight(at(e)); });
    const end = () => { if (drag) { drag = false; update(); } };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }
  function setTimeLight(t) {
    S.t = t;
    const changed = recompute();
    updateMarkers(); applyTraffic(); updateTimebar();
    const lot = LOTS[S.lotId], plan = C && C.byId[S.lotId];
    $('#chart').innerHTML = chartInner(lot, plan);
    $('#lotStats').innerHTML = lotStats(lot, plan, MP.peakOf(lot, S.day, S.game));
    if (changed) drawRoutes(false);
  }
  function viewHomeSet() {
    const h = homeOf();
    return `
      <div class="phead"><div class="pt"><h1>Starting point</h1><p>Every trip starts here. Drive times scale with distance.</p></div>
      <button class="circbtn" data-act="back" aria-label="Close">${ico('x')}</button></div>
      <div class="card" style="margin-top:14px">
        <div class="row"><span class="ri" style="background:var(--blue)">${ico(S.usingGeo ? 'loc' : 'home')}</span><span class="rt"><b>${S.usingGeo ? 'Current location' : esc(h.name)}</b><span>${S.usingGeo ? 'From your browser, this visit only' : esc(h.sub || 'Custom start')}</span></span></div>
      </div>
      <div class="card" style="margin-top:12px">
        <button class="row" data-act="home-geo"><span class="ri" style="background:var(--blue)">${ico('loc')}</span><span class="rt"><b>Use my current location</b><span>Asks your browser; never stored or sent anywhere</span></span></button>
        <button class="row" data-act="home-pick"><span class="ri" style="background:var(--indigo)">${ico('pin')}</span><span class="rt"><b>Choose on the map</b><span>Tap anywhere to set Home</span></span></button>
        <button class="row" data-act="home-reset"><span class="ri">${ico('home')}</span><span class="rt"><b>Reset to the demo start</b><span>NC 54, east of campus</span></span></button>
      </div>`;
  }

  /* ───────── actions ───────── */
  function openPlace(obj, { recent = true } = {}) {
    const p = norm(obj);
    if (NAV) endNav(true);
    S.place = p; S.view = 'place'; S.selManual = false; S.lotId = null; S.sel = null;
    if (recent && !String(p.id).startsWith('lot:')) {
      store.recents = [slim(p), ...store.recents.filter(r => r.id !== p.id)].slice(0, 6); save();
    }
    clearSearch(false);
    placeDest();
    if (isMobile()) setSheet('mid');
    update({ routes: true, fit: true });
  }
  function closePlace() {
    S.place = null; C = null; S.view = 'home'; S.lotId = null; S.sel = null;
    placeDest();
    update({ routes: true });
    if (map) map.fitBounds([[-79.0565, 35.8975], [-79.0365, 35.9160]], { padding: fitPadding(), duration: 800, pitch: is3d ? 50 : 0 });
  }
  function openLot(id) {
    if (NAV) return;
    S.prevView = S.view === 'lot' ? S.prevView : S.view;
    S.lotId = id; S.view = 'lot';
    if (C && C.byId[id]) { S.sel = id; S.selManual = true; update({ routes: true }); }
    else update();
    if (map && !(C && C.byId[id])) map.easeTo({ center: [LOTS[id].ll[1], LOTS[id].ll[0]], zoom: Math.max(map.getZoom(), 15.4), duration: 700, padding: fitPadding() });
    if (isMobile()) setSheet('mid');
  }
  function back() {
    if (S.view === 'lot' || S.view === 'homeset') {
      S.view = S.place ? 'place' : 'home'; S.lotId = null;
      update();
    }
  }
  function select(id, fit = true) {
    S.sel = id; S.selManual = true;
    update({ routes: true, fit });
  }
  function toggleFav() {
    const p = S.place; if (!p) return;
    const i = store.favs.findIndex(f => f.id === p.id);
    if (i >= 0) { store.favs.splice(i, 1); toast('Removed from Favorites'); }
    else { store.favs.push(slim(p)); toast(`Added ${p.short || p.name} to Favorites`); }
    save(); renderPanel();
  }
  function setHome(h) {
    store.home = h; save();
    S.usingGeo = false; S.start = h.ll; $('#btnLocate').classList.remove('on');
    toast('Home updated. Trips now start there.');
    if (S.view === 'homeset') S.view = S.place ? 'place' : 'home';
    update({ routes: true, fit: !!S.place });
  }

  pbody.addEventListener('change', e => { if (e.target.id === 'permitSel') setPermit(e.target.value); });
  pbody.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const id = b.dataset.id, act = b.dataset.act;
    switch (act) {
      case 'open': case 'res': {
        const p = PLACES[id] || store.favs.find(f => f.id === id) || store.recents.find(f => f.id === id) || S.results.find(f => f.id === id);
        if (p) openPlace(p);
        break;
      }
      case 'res-ext': openPlace(S.ext[+b.dataset.k]); break;
      case 'lot': case 'res-lot': clearSearch(false); openLot(id); break;
      case 'close': closePlace(); break;
      case 'close-lot': S.place ? back() : (S.view = 'home', S.lotId = null, update()); break;
      case 'back': back(); break;
      case 'fav': toggleFav(); break;
      case 'focus': qEl.focus(); if (isMobile()) setSheet('full'); toast('Search for a place, then tap the star to save it.'); break;
      case 'clear-recents': store.recents = []; save(); renderPanel(); break;
      case 'sel': select(id); break;
      case 'profile': S.profile = id; store.profile = id; save(); S.selManual = false; update({ routes: true, fit: true }); break;
      case 'permit': setPermit(id); break;
      case 'go': startNav(); break;
      case 'golot': {
        if (S.place && C && C.byId[S.lotId]) { S.sel = S.lotId; S.selManual = true; recompute(); startNav(); }
        else { const lot = LOTS[S.lotId]; openPlace({ id: 'lot:' + lot.id, name: lot.name, short: lot.short, sub: lot.pay, ll: lot.ll, cat: 'Parking', lots: [lot.id] }, { recent: false }); setTimeout(startNav, 50); }
        break;
      }
      case 'heat': S.day = +b.dataset.d; S.t = +b.dataset.t; update(); break;
      case 'now': setNow(); break;
      case 'homeset': S.view = 'homeset'; update(); if (isMobile()) setSheet('mid'); break;
      case 'home-geo': locate(true); break;
      case 'home-pick': startPick(); break;
      case 'home-reset': store.home = null; save(); S.usingGeo = false; S.start = MP.DEFAULT_HOME.ll; $('#btnLocate').classList.remove('on'); toast('Back to the demo start'); S.view = S.place ? 'place' : 'home'; update({ routes: true, fit: !!S.place }); break;
    }
  });

  /* ───────── search ───────── */
  let extTimer = null, extCtl = null;
  function runSearch() {
    const q = S.q.trim().toLowerCase();
    const toks = q.split(/\s+/).filter(Boolean);
    const hit = s => toks.every(t => s.toLowerCase().includes(t));
    S.results = Object.values(PLACES).filter(p => hit(`${p.name} ${p.short} ${p.sub} ${p.cat}`)).slice(0, 8);
    S.resLots = Object.values(LOTS).filter(l => hit(`${l.name} ${l.short} ${l.pay} parking deck lot`)).slice(0, 4);
    S.ext = []; S.active = (S.results.length || S.resLots.length) ? 0 : -1;
    clearTimeout(extTimer); if (extCtl) extCtl.abort();
    S.extLoading = q.length >= 3 && S.results.length < 3;
    if (S.extLoading) extTimer = setTimeout(() => searchExt(q), 450);
  }
  async function searchExt(q) {
    extCtl = new AbortController();
    const finish = () => { if (S.q.trim().toLowerCase() === q) { S.extLoading = false; if (S.view === 'results') renderPanel(); } };
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&bounded=1&viewbox=-79.09,35.94,-78.99,35.88&q=${encodeURIComponent(q)}`;
      const r = await fetch(url, { signal: extCtl.signal, headers: { 'Accept-Language': 'en' } });
      const j = await r.json();
      if (S.q.trim().toLowerCase() !== q) return;
      S.ext = j.map(x => {
        const parts = x.display_name.split(',').map(s => s.trim());
        return { id: 'osm:' + x.osm_id, name: x.name || parts[0], short: (x.name || parts[0]).slice(0, 28), sub: parts.slice(1, 3).join(', '), ll: [+x.lat, +x.lon], cat: 'Pin' };
      }).filter(x => !S.results.some(p => distM(p.ll, x.ll) < 60));
      finish();
    } catch (e) { if (e.name !== 'AbortError') finish(); }
  }
  function clearSearch(restore = true) {
    qEl.value = ''; S.q = ''; sbox.classList.remove('has');
    clearTimeout(extTimer); S.ext = [];
    if (restore && S.view === 'results') { S.view = S.prevSearch || (S.place ? 'place' : 'home'); update(); }
  }
  qEl.addEventListener('input', () => {
    S.q = qEl.value; sbox.classList.toggle('has', !!S.q);
    if (S.q.trim()) { if (S.view !== 'results') S.prevSearch = S.view; S.view = 'results'; runSearch(); renderPanel(); }
    else { S.view = S.prevSearch || (S.place ? 'place' : 'home'); update(); }
  });
  qEl.addEventListener('focus', () => { if (isMobile()) setSheet('full'); });
  qEl.addEventListener('keydown', e => {
    const rows = $$('[data-i]', pbody).filter(r => r.dataset.i !== '');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!rows.length) return;
      S.active = clamp(S.active + (e.key === 'ArrowDown' ? 1 : -1), 0, rows.length - 1);
      rows.forEach(r => r.classList.toggle('act', +r.dataset.i === S.active));
      rows[S.active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const r = rows.find(r => +r.dataset.i === S.active) || rows[0];
      if (r) r.click();
    } else if (e.key === 'Escape') { clearSearch(); qEl.blur(); }
  });
  $('#qclr').addEventListener('click', () => { clearSearch(); qEl.focus(); });

  /* ───────── time bar ───────── */
  const tr = $('#trange'), tout = $('#tout'), tday = $('#tday');
  tday.innerHTML = DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join('');
  tday.addEventListener('change', () => { S.day = +tday.value; update(); });
  tr.addEventListener('input', () => { S.t = +tr.value; update(); });
  function updateTimebar() {
    tr.value = S.t; tr.style.setProperty('--p', ((S.t - 420) / 720 * 100) + '%');
    tout.textContent = fmtT(S.t);
    tout.title = S.place && C ? `Leave ${fmtT(S.t)} · arrive ${fmtT(C.byId[S.sel].classAt)}` : `Leave ${fmtT(S.t)}`;
    tday.value = String(S.day);
  }
  function setNow() {
    const d = new Date(), wd = d.getDay();
    let t = Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5, msg = '';
    if (wd === 0 || wd === 6) { S.day = 0; msg = 'Weekends aren’t modeled. Showing Monday.'; } else S.day = wd - 1;
    if (t < 420 || t > 1140) { msg = (msg ? msg + ' ' : '') + 'Only 7 AM–7 PM is modeled.'; t = clamp(t, 420, 1140); }
    S.t = t; update();
    toast(msg || `Leaving now: ${DAYS[S.day]} ${fmtT(S.t)}`);
  }
  $('#tnow').addEventListener('click', setNow);

  /* ───────── map controls ───────── */
  let is3d = false;
  $('#btn3d').addEventListener('click', () => {
    is3d = !is3d; $('#btn3d').setAttribute('aria-pressed', is3d);
    map && map.easeTo({ pitch: is3d ? 55 : 0, duration: 700 });
  });
  const compass = $('#compass');
  compass.addEventListener('click', () => map && map.easeTo({ bearing: 0, pitch: is3d ? 55 : 0, duration: 600 }));
  const pop = $('#layersPop'), btnL = $('#btnLayers');
  btnL.addEventListener('click', e => { e.stopPropagation(); pop.hidden = !pop.hidden; btnL.setAttribute('aria-expanded', !pop.hidden); syncPop(); });
  document.addEventListener('click', e => {
    if (!pop.hidden && !pop.contains(e.target) && e.target !== btnL) { pop.hidden = true; btnL.setAttribute('aria-expanded', false); }
    if (!ctx.hidden && !ctx.contains(e.target)) ctx.hidden = true;
  });
  function syncPop() {
    $$('[data-theme-opt]').forEach(b => b.setAttribute('aria-checked', b.dataset.themeOpt === store.theme));
    $('#togTraffic').setAttribute('aria-checked', store.traffic);
    $('#togLabels').setAttribute('aria-checked', store.labels);
    $('#togGame').setAttribute('aria-checked', S.game);
  }
  $('#themeSeg').addEventListener('click', e => { const b = e.target.closest('[data-theme-opt]'); if (!b) return; store.theme = b.dataset.themeOpt; save(); applyTheme(); syncPop(); });
  $('#togTraffic').addEventListener('click', () => { store.traffic = !store.traffic; save(); syncPop(); applyTraffic(); });
  $('#togLabels').addEventListener('click', () => { store.labels = !store.labels; save(); syncPop(); updateMarkers(); });
  $('#togGame').addEventListener('click', () => { S.game = !S.game; syncPop(); update({ routes: true, fit: true }); toast(S.game ? 'Game day on: simulated 6 PM home game' : 'Game day off'); });

  function applyTheme() {
    const want = store.theme === 'dark' || (store.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    $('meta[name=theme-color]').content = want === 'dark' ? '#000000' : '#f2f2f7';
    if (themeNow() === want) return;
    document.documentElement.dataset.theme = want;
    if (map) map.setStyle(STYLES[want], { diff: false });
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => store.theme === 'auto' && applyTheme());

  // location
  function locate(fromHomeSet = false) {
    const btn = $('#btnLocate');
    if (S.usingGeo && !fromHomeSet) {
      S.usingGeo = false; S.start = homeOf().ll; btn.classList.remove('on'); toast('Trips start from Home again');
      return update({ routes: true, fit: !!S.place });
    }
    if (!navigator.geolocation) return toast('Location isn’t available in this browser');
    toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude];
      const mi = distM(ll, EVENT_CENTER) / 1609.34;
      if (mi > 25) { toast(`You’re about ${Math.round(mi)} mi from campus, outside the demo area. Trips still start from Home.`); return; }
      S.usingGeo = true; S.start = ll; btn.classList.add('on');
      if (S.view === 'homeset') S.view = S.place ? 'place' : 'home';
      toast('Trips now start from your location');
      update({ routes: true, fit: !!S.place });
      if (!S.place && map) map.easeTo({ center: [ll[1], ll[0]], zoom: 15, duration: 800 });
    }, () => toast('Location permission was denied or timed out'), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  $('#btnLocate').addEventListener('click', () => locate(false));

  // pick Home on the map
  let picking = false;
  function startPick() {
    picking = true; document.body.classList.add('picking'); $('#pickbar').hidden = false;
    if (isMobile()) setSheet('peek');
  }
  function endPick() { picking = false; document.body.classList.remove('picking'); $('#pickbar').hidden = true; }
  $('#pickCancel').addEventListener('click', endPick);

  // context menu / long-press
  const ctx = $('#ctx');
  function showCtx(pt, lngLat) {
    if (NAV) return;
    const ll = [lngLat.lat, lngLat.lng];
    ctx.innerHTML = `<div class="ch">Dropped pin · ${ll[0].toFixed(4)}, ${ll[1].toFixed(4)}</div>
      <button data-c="dir">${ico('car')}Directions to here</button>
      <button data-c="home">${ico('home')}Set as Home</button>`;
    ctx.hidden = false;
    const r = ctx.getBoundingClientRect();
    ctx.style.left = clamp(pt.x, 8, innerWidth - r.width - 8) + 'px';
    ctx.style.top = clamp(pt.y, 8, innerHeight - r.height - 8) + 'px';
    ctx.onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      ctx.hidden = true;
      if (b.dataset.c === 'dir') openPlace({ id: `pin:${ll[0].toFixed(5)},${ll[1].toFixed(5)}`, name: 'Dropped Pin', short: 'Dropped Pin', sub: `${ll[0].toFixed(4)}, ${ll[1].toFixed(4)}`, ll, cat: 'Pin' });
      else setHome({ name: 'Home', sub: 'Custom start · set on the map', ll });
    };
  }

  /* ───────── mobile sheet ───────── */
  const panel = $('#panel');
  let sheetState = 'mid';
  function detents() { const h = innerHeight; return { peek: 148, mid: Math.round(h * .46), full: h - 56 }; }
  function sheetPx() { return isMobile() ? detents()[sheetState] : 0; }
  function setSheet(name) {
    sheetState = name;
    document.documentElement.style.setProperty('--sheet', detents()[name] + 'px');
    $('#timebar').classList.toggle('hide', isMobile() && name === 'full');
  }
  (function sheetDrag() {
    let y0 = 0, h0 = 0, drag = false, lastY = 0, lastT = 0, v = 0;
    const down = e => {
      if (!isMobile() || e.target.closest('input,button,a')) return;
      drag = true; y0 = lastY = e.clientY; lastT = performance.now(); h0 = detents()[sheetState];
      panel.classList.add('dragging'); e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = e => {
      if (!drag) return;
      const now = performance.now(); v = (e.clientY - lastY) / Math.max(1, now - lastT); lastY = e.clientY; lastT = now;
      const h = clamp(h0 - (e.clientY - y0), 110, innerHeight - 40);
      document.documentElement.style.setProperty('--sheet', h + 'px');
    };
    const up = () => {
      if (!drag) return; drag = false; panel.classList.remove('dragging');
      const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sheet'));
      const d = detents();
      let target = Object.entries(d).sort((a, b) => Math.abs(a[1] - h) - Math.abs(b[1] - h))[0][0];
      if (v < -.5) target = sheetState === 'peek' ? 'mid' : 'full';
      if (v > .5) target = sheetState === 'full' ? 'mid' : 'peek';
      setSheet(target);
    };
    ['#grab', '#searchrow'].forEach(s => { const el = $(s); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); });
  })();
  mq.addEventListener('change', () => setSheet(sheetState));
  addEventListener('resize', () => isMobile() && setSheet(sheetState));

  /* ───────── navigation (simulated playback) ───────── */
  let NAV = null;
  const navtop = $('#navtop'), navbot = $('#navbot'), recenterBtn = $('#recenter');
  const carEl = div('carpin', `<svg viewBox="0 0 24 24"><path d="M12 3l7 17-7-4-7 4z" fill="#007aff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>`);
  const carWrap = document.createElement('div'); carWrap.appendChild(carEl);
  const carMarker = mk(carWrap, homeOf().ll, { rotationAlignment: 'map', pitchAlignment: 'map' });
  function prep(coords) {
    const cum = [0];
    for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + distM([coords[i - 1][1], coords[i - 1][0]], [coords[i][1], coords[i][0]]));
    return { coords, cum, len: cum[cum.length - 1] || 1 };
  }
  function along(L, f) {
    const d = clamp(f, 0, 1) * L.len;
    let i = 1; while (i < L.cum.length - 1 && L.cum[i] < d) i++;
    const a = L.coords[i - 1], b = L.coords[i] || a, seg = (L.cum[i] - L.cum[i - 1]) || 1, k = clamp((d - L.cum[i - 1]) / seg, 0, 1);
    const pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    return { pt, i, d, bearing: brg(a, b) };
  }
  function brg(a, b) {
    const r = Math.PI / 180, y = Math.sin((b[0] - a[0]) * r) * Math.cos(b[1] * r);
    const x = Math.cos(a[1] * r) * Math.sin(b[1] * r) - Math.sin(a[1] * r) * Math.cos(b[1] * r) * Math.cos((b[0] - a[0]) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  async function startNav() {
    if (!S.place || !C) return;
    const p = C.byId[S.sel];
    if (!p.usable) return toast('That option isn’t available in this scenario');
    ctx.hidden = true; pop.hidden = true;
    toast('Starting…');
    const g = await legGeoms(p);
    const legs = [{ k: 'drive', label: 'Drive', min: p.drive, L: prep(g.drive.coords), steps: g.drive.steps, fb: p.lot.steps, c: 'var(--blue)' },
      { k: 'search', label: 'Park', min: p.search, c: 'var(--orange)' }];
    if (p.lot.kind === 'pr') legs.push({ k: 'wait', label: 'Wait', min: p.wait, c: 'var(--teal)' }, { k: 'bus', label: 'Bus', min: p.ride, L: prep(g.bus.coords), c: 'var(--green)' });
    legs.push({ k: 'walk', label: 'Walk', min: p.walk, L: prep(g.walk.coords), c: 'var(--indigo)' });
    let acc = 0; legs.forEach(l => { l.t0 = acc; acc += l.min; });
    if (legs[0].steps) { let s = 0; legs[0].steps.forEach(st => { st.at = s; s += st.distance; }); legs[0].stepScale = legs[0].L.len / (s || 1); }
    NAV = { p, legs, total: acc, el: 0, speed: 1, follow: true, last: performance.now(), lastUi: 0, bearing: legs[0].L ? along(legs[0].L, 0.02).bearing : 0, done: false, raf: 0 };
    document.body.classList.add('navigating');
    navtop.hidden = false; navbot.hidden = false;
    renderNavBot();
    carMarker.setLngLat(legs[0].L.coords[0]).addTo(map);
    map.setPadding({ top: Math.round(innerHeight * .32), bottom: 0, left: 0, right: 0 });
    map.easeTo({ center: legs[0].L.coords[0], zoom: 16.6, pitch: 58, bearing: NAV.bearing, duration: 1200 });
    setTimeout(() => { if (NAV) { NAV.last = performance.now(); NAV.raf = requestAnimationFrame(navTick); } }, 1200);
  }
  function legAt(el) { const L = NAV.legs; for (let i = 0; i < L.length; i++) if (el < L[i].t0 + L[i].min || i === L.length - 1) return i; return L.length - 1; }
  function navTick(now) {
    if (!NAV) return;
    const dt = Math.min(.1, (now - NAV.last) / 1000); NAV.last = now;
    NAV.el = Math.min(NAV.total, NAV.el + dt * NAV.speed);
    const li = legAt(NAV.el), leg = NAV.legs[li], f = leg.min ? clamp((NAV.el - leg.t0) / leg.min, 0, 1) : 1;
    NAV.li = li; NAV.f = f;
    let pos, b = NAV.bearing;
    if (leg.L) {
      const a = along(leg.L, f); pos = a.pt;
      const ahead = along(leg.L, Math.min(1, f + 25 / leg.L.len));
      if (ahead.d - a.d > 3) b = brg(a.pt, ahead.pt);
      if (leg.k === 'drive') setG('done', line([...leg.L.coords.slice(0, a.i), a.pt]));
    } else pos = [NAV.p.lot.ll[1], NAV.p.lot.ll[0]];
    let diff = ((b - NAV.bearing + 540) % 360) - 180;
    NAV.bearing = (NAV.bearing + diff * Math.min(1, dt * 4) + 360) % 360;
    carMarker.setLngLat(pos).setRotation(NAV.bearing);
    carEl.className = 'carpin' + (leg.k === 'walk' ? ' walk' : '') + (leg.k === 'search' || leg.k === 'wait' ? ' park' : '');
    if (NAV.follow) map.jumpTo({ center: pos, bearing: NAV.bearing, zoom: leg.k === 'walk' ? 17.6 : leg.k === 'drive' ? 16.6 : 16.2, pitch: 58 });
    if (now - NAV.lastUi > 120) { NAV.lastUi = now; renderNavTop(); updateNavBot(); }
    if (NAV.el >= NAV.total) return arrive();
    NAV.raf = requestAnimationFrame(navTick);
  }
  const fmtDist = m => { const mi = m / 1609.34; return mi < .1 ? `${Math.max(50, Math.round(m * 3.281 / 50) * 50)} ft` : `${mi < 10 ? mi.toFixed(1) : Math.round(mi)} mi`; };
  const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  const dirOf = b => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(((b || 0) % 360) / 45) % 8];
  function instr(s) {
    const on = s.name ? ` onto ${s.name}` : '', m = s.modifier || '', side = m.replace(/^(slight|sharp) /, '');
    switch (s.type) {
      case 'depart': return `Head ${dirOf(s.bearing)}${s.name ? ' on ' + s.name : ''}`;
      case 'arrive': return `Arrive at ${NAV.p.lot.short}`;
      case 'merge': return `Merge${on}`;
      case 'on ramp': return `Take the ramp${on}`;
      case 'off ramp': return `Take the exit${on}`;
      case 'fork': return `Keep ${side} at the fork${on}`;
      case 'roundabout': case 'rotary': case 'roundabout turn': case 'exit roundabout': return `At the roundabout, take the ${ord(s.exit || 1)} exit${on}`;
      case 'new name': return `Continue${on}`;
      case 'end of road': return `At the end of the road, turn ${side}${on}`;
      default:
        if (!m || m === 'straight') return `Continue straight${on}`;
        if (m === 'uturn') return 'Make a U-turn';
        if (m.startsWith('slight')) return `Bear ${side}${on}`;
        if (m.startsWith('sharp')) return `Make a sharp ${side}${on}`;
        return `Turn ${m}${on}`;
    }
  }
  function arrowSVG(s) {
    const m = s ? s.modifier || '' : 'straight', type = s ? s.type : 'depart';
    const W = 'stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    if (type === 'arrive') return `<svg viewBox="0 0 50 50"><path d="M15 44V8M15 9h20l-4 7 4 7H15" ${W}/></svg>`;
    if (/roundabout|rotary/.test(type)) return `<svg viewBox="0 0 50 50"><circle cx="25" cy="22" r="8" ${W}/><path d="M25 44V30M31 16l7-7M31 9h7v7" ${W}/></svg>`;
    let body;
    if (m === 'uturn') body = `<path d="M32 44V22a8 8 0 0 0-16 0v14M10 30l6 7 6-7" ${W}/>`;
    else if (/slight/.test(m)) body = `<path d="M18 44V28l14-14M22 12h11v11" ${W}/>`;
    else if (/sharp/.test(m)) body = `<path d="M16 8v22l16 12M22 44h11V33" ${W}/>`;
    else if (/right|left/.test(m)) body = `<path d="M16 44V26a6 6 0 0 1 6-6h16M31 12l8 8-8 8" ${W}/>`;
    else body = `<path d="M25 44V10M14 20l11-11 11 11" ${W}/>`;
    const flip = /left/.test(m) ? ' transform="translate(50 0) scale(-1 1)"' : '';
    return `<svg viewBox="0 0 50 50"><g${flip}>${body}</g></svg>`;
  }
  function renderNavTop() {
    const N = NAV, leg = N.legs[N.li], p = N.p, simT = S.t + N.el;
    const left = Math.max(0, Math.ceil(leg.t0 + leg.min - N.el));
    let cls = '', icon, md, mt, mn;
    if (leg.k === 'drive') {
      const d = leg.L.len * N.f;
      if (leg.steps) {
        const sc = leg.stepScale; let nx = leg.steps.findIndex((s, i) => i > 0 && s.at * sc > d);
        if (nx < 0) nx = leg.steps.length - 1;
        const s = leg.steps[nx], cur = leg.steps[Math.max(0, nx - 1)];
        icon = arrowSVG(s); md = fmtDist(Math.max(0, s.at * sc - d)); mt = instr(s); mn = cur.name ? `On ${cur.name}` : `${MP.trafWord(p.tf)} traffic`;
      } else {
        const k = Math.min(leg.fb.length - 1, Math.floor(N.f * leg.fb.length));
        icon = arrowSVG(null); md = fmtDist(leg.L.len * (1 - N.f)); mt = leg.fb[k]; mn = 'Approximate directions';
      }
      mn += ` · ${p.lot.short} ${pct(MP.occAt(p.lot, S.day, simT, S.game))}% full`;
    } else if (leg.k === 'search') {
      cls = 'park'; icon = `<svg viewBox="0 0 50 50"><rect x="8" y="8" width="34" height="34" rx="9" fill="#ff9f0a"/><text x="25" y="35" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="system-ui">P</text></svg>`;
      md = `~${left} min`; mt = `Find a space in ${p.lot.short}`; mn = `About ${pct(MP.occAt(p.lot, S.day, simT, S.game))}% full right now`;
    } else if (leg.k === 'wait') {
      cls = 'bus'; icon = `<svg viewBox="0 0 24 24" style="width:40px;height:40px" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC.bus}</svg>`;
      md = `Bus in ${left} min`; mt = 'Wait at the Park & Ride stop'; mn = 'Fare-free Chapel Hill Transit · simulated times';
    } else if (leg.k === 'bus') {
      cls = 'bus'; icon = `<svg viewBox="0 0 24 24" style="width:40px;height:40px" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC.bus}</svg>`;
      md = `${left} min`; mt = `Ride to ${p.stop.name}`; mn = `Get off in ${fmtDist(leg.L.len * (1 - N.f))}`;
    } else {
      cls = 'walk'; icon = `<svg viewBox="0 0 24 24" style="width:40px;height:40px" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC.walk}</svg>`;
      md = fmtDist(leg.L.len * (1 - N.f)); mt = `Walk to ${S.place.short || S.place.name}`; mn = `Arrive around ${fmtT(S.t + N.total)}`;
    }
    navtop.className = 'navtop ' + cls;
    navtop.innerHTML = `<div class="mi">${icon}</div><div><div class="md">${esc(md)}</div><div class="mt">${esc(mt)}</div><div class="mn">${esc(mn)}</div></div>`;
  }
  function renderNavBot() {
    const N = NAV;
    navbot.innerHTML = `
      <div class="nbrow">
        <div class="nbt"><div><b id="nbArr">${fmtT(S.t + N.total)}</b>arrival</div><div><b id="nbMin">${N.total}</b>min</div><div><b id="nbDist">–</b>to go</div></div>
        <button class="endbtn" id="nbEnd">End</button>
      </div>
      <div class="nblegs">${N.legs.map((l, i) => `<div style="--w:${Math.max(l.min, 1)};--c:${l.c}"><div class="bar"><i id="nbl${i}"></i></div><span>${l.label} ${l.min}m</span></div>`).join('')}</div>
      <div class="nbfoot"><span>Simulated trip · to ${esc(S.place.short || S.place.name)}</span>
        <div class="speed" role="radiogroup" aria-label="Playback speed">${[[.5, '½×'], [1, '1×'], [3, '3×'], [8, '8×']].map(([v, l]) => `<button role="radio" data-sp="${v}" aria-checked="${N.speed === v}">${l}</button>`).join('')}</div>
      </div>`;
    $('#nbEnd').onclick = () => endNav();
    $('.speed', navbot).onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; NAV.speed = +b.dataset.sp; $$('[data-sp]', navbot).forEach(x => x.setAttribute('aria-checked', x === b)); };
  }
  function updateNavBot() {
    const N = NAV;
    $('#nbMin').textContent = Math.max(0, Math.ceil(N.total - N.el));
    let rem = 0;
    N.legs.forEach((l, i) => {
      const f = i < N.li ? 1 : i > N.li ? 0 : N.f;
      const bar = $('#nbl' + i); if (bar) bar.style.width = (f * 100) + '%';
      if (l.L) rem += l.L.len * (1 - f);
    });
    $('#nbDist').textContent = fmtDist(rem);
  }
  function arrive() {
    const N = NAV; N.done = true; cancelAnimationFrame(N.raf);
    navtop.hidden = true; recenterBtn.hidden = true;
    const u = C.usual, saved = u && u.usable && u.id !== N.p.id ? u.total - N.p.total : 0;
    navbot.innerHTML = `<div class="arrived"><div class="ok">${ico('check')}</div><h2>You’ve arrived</h2>
      <p>${esc(S.place.name)} at ${fmtT(S.t + N.total)} · ${N.total} min door to door${saved >= 2 ? `<br>About ${saved} min faster than your usual ${esc(u.lot.short)}` : ''}</p>
      <button class="btn pri" style="width:100%" id="nbDone">Done</button></div>`;
    $('#nbDone').onclick = () => endNav();
    map.easeTo({ pitch: 45, zoom: 17, duration: 1000 });
  }
  function endNav(silent) {
    if (!NAV) return;
    cancelAnimationFrame(NAV.raf); NAV = null;
    carMarker.remove(); setG('done', EMPTY);
    document.body.classList.remove('navigating');
    navtop.hidden = true; navbot.hidden = true; recenterBtn.hidden = true;
    map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
    if (!silent) drawRoutes(true);
  }
  recenterBtn.addEventListener('click', () => { if (NAV) { NAV.follow = true; recenterBtn.hidden = true; } });

  /* ───────── hash (shareable links) ───────── */
  let hashT = null;
  function queueHash() {
    clearTimeout(hashT);
    hashT = setTimeout(() => {
      const h = new URLSearchParams();
      if (S.place && PLACES[S.place.id]) h.set('to', S.place.id);
      if (S.view === 'lot' && S.lotId) h.set('lot', S.lotId);
      h.set('day', DAYS[S.day].toLowerCase()); h.set('t', S.t);
      if (S.profile !== 'commuter') h.set('profile', S.profile);
      else if (S.permit !== MP.DEFAULT_PERMIT) h.set('permit', S.permit);
      if (S.game) h.set('game', '1');
      history.replaceState(null, '', '#' + h.toString());
    }, 250);
  }
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    const d = DAYS.findIndex(x => x.toLowerCase() === (h.get('day') || '').toLowerCase());
    if (d >= 0) S.day = d;
    const t = +h.get('t'); if (t >= 420 && t <= 1140) S.t = Math.round(t / 5) * 5;
    if (MP.PROFILES[h.get('profile')]) S.profile = h.get('profile');
    const pm = h.get('permit'); if (pm && LOTS[pm] && LOTS[pm].permitDeck) S.permit = pm;
    S.game = h.get('game') === '1';
    return { to: h.get('to'), lot: h.get('lot') };
  }

  /* ───────── toast ───────── */
  const toastEl = $('#toast'); let toastT = null;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2800); }

  /* ───────── keyboard ───────── */
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); qEl.focus(); }
    else if (e.key === 'Escape' && !typing) {
      if (!ctx.hidden) ctx.hidden = true;
      else if (!pop.hidden) pop.hidden = true;
      else if (picking) endPick();
      else if (NAV) endNav();
      else if (S.view === 'lot' || S.view === 'homeset') back();
      else if (S.place) closePlace();
    }
  });

  /* ───────── map events ───────── */
  if (map) {
    map.on('style.load', () => { addLayers(); applyTraffic(); });
    map.on('error', e => { if (e && e.error && /style/i.test(String(e.error.message))) console.warn(e.error); });
    map.on('rotate', () => { const b = map.getBearing(); compass.classList.toggle('hide', Math.abs(b) < 1); $('svg', compass).style.transform = `rotate(${-b}deg)`; });
    map.on('zoom', () => $('#map').classList.toggle('zhi', map.getZoom() >= 15.4));
    map.on('click', 'mp-alt-line', e => { if (!NAV && e.features[0]) { select(e.features[0].properties.id, false); } });
    map.on('mouseenter', 'mp-alt-line', () => map.getCanvas().style.cursor = 'pointer');
    map.on('mouseleave', 'mp-alt-line', () => map.getCanvas().style.cursor = '');
    map.on('click', e => {
      if (picking) { endPick(); setHome({ name: 'Home', sub: 'Custom start · set on the map', ll: [e.lngLat.lat, e.lngLat.lng] }); }
    });
    map.on('contextmenu', e => { e.preventDefault && e.preventDefault(); showCtx(e.point, e.lngLat); });
    let lp = null;
    const clearLp = () => clearTimeout(lp);
    map.on('touchstart', e => { clearLp(); if (e.points && e.points.length === 1) lp = setTimeout(() => showCtx(e.point, e.lngLat), 550); });
    ['touchend', 'touchcancel', 'movestart', 'zoomstart'].forEach(ev => map.on(ev, clearLp));
    map.on('dragstart', () => { ctx.hidden = true; if (NAV && !NAV.done) { NAV.follow = false; recenterBtn.hidden = false; } });
    map.on('load', () => $('#map').classList.toggle('zhi', map.getZoom() >= 15.4));
  }

  /* ───────── boot ───────── */
  function fromHash() {
    const h = readHash();
    syncPop();
    if (h.to && PLACES[h.to]) {
      openPlace(PLACES[h.to], { recent: false });
      if (h.lot && LOTS[h.lot]) openLot(h.lot);
    } else if (h.lot && LOTS[h.lot]) openLot(h.lot);
    else update();
  }
  setSheet('mid');
  fromHash();
  addEventListener('hashchange', fromHash);
  if (!store.tipped) {
    store.tipped = true; save();
    setTimeout(() => toast(`Tip: drag the time slider, or ${isMobile() ? 'long-press' : 'right-click'} the map to drop a pin`), 1500);
  }
})();
