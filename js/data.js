/* MyPark — campus data and the simulated forecast model.
   Everything specific to one campus lives in this file: swap it to pilot elsewhere.
   Facility names come from UNC sources (see the About section on the home page).
   Every curve and number below is illustrative demo data, not a measurement. */

const MP = (() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const last = a => a[a.length - 1];
  const interp = (pts, t) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1] = pts[i];
        return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
      }
    }
    return last(pts)[1];
  };
  const fmtT = m => {
    m = Math.round(m); const h = Math.floor(m / 60) % 24, mm = m % 60;
    return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const pct = v => Math.round(v);
  // haversine, meters; points are [lat, lon]
  const distM = (a, b) => {
    const R = 6371000, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  };
  const walkMin = (a, b) => Math.max(2, Math.round(distM(a, b) * 1.35 / 75));

  const DEFAULT_HOME = { name: 'Home', sub: 'Demo start · NC 54, east of campus', ll: [35.9048, -79.0262] };
  const EVENT_CENTER = [35.9068, -79.0479]; // Kenan Stadium

  // Places you can search. The first four are verified from UNC sources; the rest are approximate pins.
  const PLACES = {
    kfbs: { name: 'Kenan-Flagler Business School', short: 'Kenan-Flagler', sub: 'McColl Building · 300 Kenan Center Dr', ll: [35.9013, -79.0474], cat: 'School', lots: ['kfbsdeck', 'ramshead', 'raleighrd', 'friday'], verified: true },
    davis: { name: 'Davis Library', short: 'Davis Library', sub: '208 Raleigh St', ll: [35.9111, -79.0478], cat: 'Library', lots: ['morehead', 'ramshead', 'raleighrd', 'friday'], verified: true },
    union: { name: 'Carolina Union', short: 'Carolina Union', sub: 'Frank Porter Graham Student Union · 209 South Rd', ll: [35.9102, -79.0481], cat: 'Student life', lots: ['ramshead', 'morehead', 'raleighrd', 'friday'], verified: true },
    hosp: { name: 'UNC Hospitals', short: 'UNC Hospitals', sub: '101 Manning Dr', ll: [35.9048, -79.0510], cat: 'Hospital', lots: ['dogwood', 'ramshead', 'friday'], verified: true },
    wilson: { name: 'Wilson Library', short: 'Wilson Library', sub: 'Polk Place', ll: [35.9093, -79.0500], cat: 'Library' },
    oldwell: { name: 'Old Well', short: 'Old Well', sub: 'McCorkle Place', ll: [35.9121, -79.0512], cat: 'Landmark' },
    belltower: { name: 'Bell Tower', short: 'Bell Tower', sub: 'Morehead-Patterson Bell Tower', ll: [35.9087, -79.0491], cat: 'Landmark' },
    kenan: { name: 'Kenan Stadium', short: 'Kenan Stadium', sub: 'Stadium Dr', ll: [35.9068, -79.0479], cat: 'Athletics' },
    dean: { name: 'Dean E. Smith Center', short: 'Smith Center', sub: 'Skipper Bowles Dr', ll: [35.8996, -79.0446], cat: 'Athletics' },
    carmichael: { name: 'Carmichael Arena', short: 'Carmichael', sub: 'South Rd', ll: [35.9093, -79.0438], cat: 'Athletics' },
    morehead: { name: 'Morehead Planetarium', short: 'Morehead', sub: '250 E Franklin St', ll: [35.9138, -79.0504], cat: 'Museum' },
    ackland: { name: 'Ackland Art Museum', short: 'Ackland', sub: '101 S Columbia St', ll: [35.9124, -79.0547], cat: 'Museum' },
    memorial: { name: 'Memorial Hall', short: 'Memorial Hall', sub: 'Cameron Ave', ll: [35.9116, -79.0518], cat: 'Arts' },
    stores: { name: 'Student Stores', short: 'Student Stores', sub: 'South Rd', ll: [35.9099, -79.0488], cat: 'Shopping' },
    lenoir: { name: 'Lenoir Dining Hall', short: 'Lenoir', sub: 'South Rd', ll: [35.9104, -79.0492], cat: 'Dining' },
    src: { name: 'Student Recreation Center', short: 'SRC', sub: 'South Rd', ll: [35.9086, -79.0466], cat: 'Recreation' },
    ramsrec: { name: 'Rams Head Recreation Center', short: 'Rams Head Rec', sub: 'Ridge Rd', ll: [35.9056, -79.0450], cat: 'Recreation' },
    sitterson: { name: 'Sitterson Hall', short: 'Sitterson', sub: 'Computer Science', ll: [35.9099, -79.0533], cat: 'Academic' },
    phillips: { name: 'Phillips Hall', short: 'Phillips', sub: 'Physics & Astronomy', ll: [35.9114, -79.0526], cat: 'Academic' },
    gsb: { name: 'Genome Sciences Building', short: 'Genome Sciences', sub: 'Bell Tower Dr', ll: [35.9075, -79.0507], cat: 'Academic' },
    law: { name: 'School of Law', short: 'Law School', sub: '160 Ridge Rd', ll: [35.9049, -79.0436], cat: 'School' },
    gillings: { name: 'Gillings School of Public Health', short: 'Gillings', sub: 'Pittsboro St', ll: [35.9062, -79.0533], cat: 'School' },
    franklin: { name: 'Franklin Street', short: 'Franklin St', sub: 'Downtown Chapel Hill', ll: [35.9131, -79.0557], cat: 'Downtown' },
  };

  const NO_VIS = 'UNC lists this as visitor parking. Its published hourly option for students and employees is Rams Head or a meter, so this profile leaves it out.';
  const PATIENT = 'UNC reserves this deck for patients and visitors. Students and employees may use it on weekdays only for medical appointments, so this profile leaves it out.';
  const NOT_VISITOR = 'Not on UNC’s visitor parking list (Rams Head, Morehead, Raleigh Road and meters), so the pay-hourly profile leaves it out.';
  // A UNC permit deck added from the campus list. Location from OpenStreetMap; fill curve is simulated.
  function permitDeck(name, short, street, ll, drive, exposure, curve, approx) {
    return {
      name, short, kind: 'deck', pay: 'Permit deck', ll, street, permitDeck: true, approxLoc: !!approx,
      drive, searchK: 1.25, exposure, eventOcc: exposure * .7, exit: exposure,
      curve,
      steps: ['Head west on NC 54 (Raleigh Rd) toward campus.', `Follow signs to ${name} on ${street}.`],
      verified: `${approx ? 'Approximate location' : 'Location'} from OpenStreetMap. UNC’s parking site doesn’t publicly list which permits this deck takes, so access here follows the permit deck you choose. Weekdays 5 p.m.–7:30 a.m., campus parking needs a permit.`,
      access: {
        commuter: { ok: false, label: 'Other permit', note: '' }, // decided by accessOf()
        pr: { ok: false, label: 'Permit deck', note: 'A park-and-ride permit doesn’t cover a campus deck in this scenario.' },
        visitor: { ok: false, label: 'Permit only', note: NOT_VISITOR },
      },
    };
  }
  const LOTS = {
    kfbsdeck: {
      name: 'Business School Parking Deck', short: 'Business School Deck', kind: 'deck', pay: 'Permit deck', ll: [35.9001, -79.0461], permitDeck: true,
      drive: 11, searchK: 1.3, exposure: .9, eventOcc: 1, exit: .9,
      curve: [[420, 22], [480, 48], [540, 70], [600, 82], [660, 89], [690, 93], [720, 97], [750, 100], [780, 99], [840, 93], [900, 84], [960, 68], [1020, 48], [1080, 32], [1140, 22]],
      steps: ['Head west on NC 54 (Raleigh Rd), then take US 15-501 South.', 'Turn right onto Manning Dr.', 'Turn left onto Skipper Bowles Dr and follow it around the Smith Center.', 'The Business School Parking Deck is ahead.'],
      verified: 'Kenan-Flagler names this deck in its visitor directions and notes that parking there is free without a pass on weekends.',
      access: {
        commuter: { ok: true, label: 'Permit', note: 'Demo assumption: this profile’s permit covers this deck.' },
        pr: { ok: false, label: 'Not in profile', note: 'A park-and-ride permit doesn’t cover a campus deck in this scenario.' },
        visitor: { ok: false, label: 'Pass needed', note: 'Kenan-Flagler says this deck is free without a pass only on weekends, so the pay-hourly profile leaves it out on weekdays.' },
      },
    },
    ramshead: {
      name: 'Rams Head Parking Deck', short: 'Rams Head Deck', kind: 'deck', pay: 'Pay hourly', ll: [35.90609, -79.045837],
      drive: 10, searchK: 1.15, exposure: 1, eventOcc: 1, exit: 1, eventReserve: true,
      curve: [[420, 15], [480, 30], [540, 50], [600, 66], [660, 75], [720, 82], [780, 90], [840, 92], [900, 84], [960, 68], [1020, 50], [1080, 36], [1140, 28]],
      steps: ['Head west on NC 54 (Raleigh Rd) toward campus.', 'Turn left onto Country Club Rd.', 'Turn right onto Ridge Rd.', 'Rams Head Parking Deck is on the right.'],
      verified: 'UNC Transportation and Parking lists Rams Head as visitor hourly parking, and says students and employees may also park here at the hourly rate.',
      access: {
        commuter: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC names Rams Head as the short-term option for students and employees.' },
        pr: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC names Rams Head as the short-term option for students and employees.' },
        visitor: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC lists Rams Head for campus visitors.' },
      },
    },
    morehead: {
      name: 'Morehead Planetarium Lot', short: 'Morehead Lot', kind: 'lot', pay: 'Pay hourly', ll: [35.914478, -79.050949],
      drive: 12, searchK: 1, exposure: .35, eventOcc: .4, exit: .35,
      curve: [[420, 10], [480, 30], [540, 58], [600, 78], [660, 88], [720, 94], [780, 93], [840, 86], [900, 72], [960, 55], [1020, 38], [1080, 30], [1140, 25]],
      steps: ['Head west on NC 54 (Raleigh Rd) toward campus.', 'Turn right onto Raleigh St.', 'Continue toward Franklin St.', 'The lot is on the left, in front of Morehead Planetarium.'],
      verified: 'UNC Transportation and Parking lists this as visitor hourly parking when it isn’t reserved for a department or University event.',
      access: {
        commuter: { ok: false, label: 'Visitor lot', note: NO_VIS },
        pr: { ok: false, label: 'Visitor lot', note: NO_VIS },
        visitor: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC lists this lot for campus visitors.' },
      },
    },
    raleighrd: {
      name: 'Raleigh Road Lot', short: 'Raleigh Road Lot', kind: 'lot', pay: 'Pay hourly', ll: [35.91143, -79.039917],
      drive: 8, searchK: 1, exposure: .6, eventOcc: .8, exit: .6,
      curve: [[420, 12], [480, 28], [540, 45], [600, 58], [660, 66], [720, 72], [780, 74], [840, 68], [900, 58], [960, 44], [1020, 30], [1080, 20], [1140, 15]],
      steps: ['Head west on NC 54 (Raleigh Rd) toward campus.', 'Raleigh Road Lot is on the right, just before Country Club Rd.'],
      verified: 'UNC Transportation and Parking lists this as visitor hourly parking when it isn’t reserved for a department or University event.',
      access: {
        commuter: { ok: false, label: 'Visitor lot', note: NO_VIS },
        pr: { ok: false, label: 'Visitor lot', note: NO_VIS },
        visitor: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC lists this lot for campus visitors.' },
      },
    },
    dogwood: {
      name: 'Dogwood Parking Deck', short: 'Dogwood Deck', kind: 'deck', pay: 'Pay hourly', ll: [35.9029, -79.0500],
      drive: 11, searchK: 1.15, exposure: .7, eventOcc: .3, exit: .7,
      curve: [[420, 35], [480, 62], [540, 82], [600, 92], [660, 95], [720, 90], [780, 91], [840, 89], [900, 80], [960, 64], [1020, 46], [1080, 36], [1140, 30]],
      steps: ['Head west on NC 54 (Raleigh Rd), then take US 15-501 South.', 'Turn right onto Manning Dr.', 'Dogwood Parking Deck is ahead on the left, across from UNC Hospitals.'],
      verified: 'UNC Transportation and Parking lists the Dogwood Deck for UNC Health patients and visitors.',
      access: {
        commuter: { ok: false, label: 'Patients & visitors', note: PATIENT },
        pr: { ok: false, label: 'Patients & visitors', note: PATIENT },
        visitor: { ok: true, label: 'Hourly', note: 'Pay hourly. UNC lists Dogwood for UNC Health patients and visitors.' },
      },
    },
    belltower: permitDeck('Bell Tower Parking Deck', 'Bell Tower Deck', 'South Rd', [35.90672, -79.05009], 12, .9,
      [[420, 30], [480, 60], [540, 82], [600, 92], [660, 95], [720, 96], [780, 95], [840, 92], [900, 85], [960, 70], [1020, 45], [1080, 28], [1140, 20]]),
    cardinal: permitDeck('Cardinal Parking Deck', 'Cardinal Deck', '3 West Dr', [35.90275, -79.05253], 12, .6,
      [[420, 45], [480, 72], [540, 88], [600, 94], [660, 96], [720, 95], [780, 94], [840, 92], [900, 86], [960, 72], [1020, 52], [1080, 40], [1140, 34]]),
    cobb: permitDeck('Cobb Parking Deck', 'Cobb Deck', '365 Paul Green Dr', [35.9118, -79.04538], 10, .6,
      [[420, 40], [480, 55], [540, 70], [600, 80], [660, 85], [720, 86], [780, 86], [840, 83], [900, 78], [960, 68], [1020, 55], [1080, 48], [1140, 45]]),
    craige: permitDeck('Craige Parking Deck', 'Craige Deck', 'Manning Dr', [35.903, -79.0467], 10, .8,
      [[420, 55], [480, 60], [540, 68], [600, 74], [660, 78], [720, 79], [780, 80], [840, 78], [900, 74], [960, 68], [1020, 62], [1080, 60], [1140, 60]]),
    jackson: permitDeck('Jackson Parking Deck', 'Jackson Deck', 'Jackson Cir', [35.90189, -79.05033], 12, .6,
      [[420, 38], [480, 66], [540, 85], [600, 93], [660, 96], [720, 95], [780, 95], [840, 93], [900, 84], [960, 66], [1020, 44], [1080, 32], [1140, 26]]),
    mccauley: permitDeck('McCauley Parking Deck', 'McCauley Deck', '301 Pittsboro St', [35.9079, -79.0545], 13, .5,
      [[420, 25], [480, 50], [540, 72], [600, 84], [660, 90], [720, 91], [780, 90], [840, 86], [900, 78], [960, 62], [1020, 42], [1080, 30], [1140, 24]], true),
    sog: permitDeck('School of Government Parking Deck', 'Government Deck', 'South Rd', [35.90996, -79.04264], 9, .8,
      [[420, 18], [480, 40], [540, 62], [600, 74], [660, 80], [720, 82], [780, 81], [840, 77], [900, 68], [960, 52], [1020, 34], [1080, 22], [1140, 16]], true),
    friday: {
      name: 'Friday Center Park & Ride', short: 'Friday Center P&R', kind: 'pr', pay: 'Park & ride', ll: [35.8995, -79.0135],
      drive: 4, searchK: 1, exposure: 0, eventOcc: .6, exit: .25,
      curve: [[420, 30], [480, 55], [540, 68], [600, 72], [660, 73], [720, 72], [780, 70], [840, 66], [900, 58], [960, 44], [1020, 28], [1080, 16], [1140, 10]],
      steps: ['Head west on NC 54 (Raleigh Rd).', 'Turn into the Friday Center Park & Ride, off NC 54 east of campus.'],
      verified: 'A UNC park-and-ride lot served by fare-free Chapel Hill Transit. UNC says its park-and-ride lots are for commuting students and employees.',
      access: {
        commuter: { ok: true, label: 'Daily permit', note: 'Demo assumption: you buy a daily park-and-ride permit.' },
        pr: { ok: true, label: 'Permit', note: 'Demo assumption: you hold a UNC park-and-ride permit.' },
        visitor: { ok: false, label: 'Commuters only', note: 'UNC says its park-and-ride lots are for commuting students and employees, so the visitor profile leaves it out.' },
      },
    },
  };
  for (const k in LOTS) LOTS[k].id = k;
  for (const k in PLACES) PLACES[k].id = k;

  // Approximate bus stops served from the park & ride (simulated)
  const STOPS = [
    { name: 'Manning Dr at Skipper Bowles', ll: [35.9028, -79.0456] },
    { name: 'South Rd at the Union', ll: [35.9097, -79.0474] },
    { name: 'Manning Dr at the Hospitals', ll: [35.9038, -79.0512] },
    { name: 'Raleigh St at Cameron Ave', ll: [35.9122, -79.0464] },
  ];

  const USUAL = {
    commuter: { kfbs: 'kfbsdeck', davis: 'ramshead', union: 'ramshead', hosp: 'ramshead' },
    pr: { kfbs: 'friday', davis: 'friday', union: 'friday', hosp: 'friday' },
    visitor: { kfbs: 'ramshead', davis: 'morehead', union: 'ramshead', hosp: 'dogwood' },
  };
  const PROFILES = { commuter: 'Commuter permit', pr: 'Park & ride', visitor: 'Pay hourly' };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], DAYS_L = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const DAY_OCC = [.97, 1, .98, 1, .84], DAY_TRAF = [.98, 1, 1, 1.02, .96];
  const TRAFFIC = [[420, 1.08], [465, 1.32], [510, 1.42], [570, 1.18], [630, 1.06], [690, 1.12], [735, 1.20], [795, 1.14], [870, 1.08], [960, 1.28], [1035, 1.48], [1095, 1.22], [1140, 1.06]];
  const EVENT = { // simulated weekday home game; not a real announcement
    kickoff: 1080, reserveFrom: 780,
    traffic: [[600, 0], [660, .05], [720, .20], [840, .45], [960, .75], [1080, .75], [1140, .5]],
    occ: [[600, 0], [660, 4], [720, 10], [840, 18], [1140, 18]],
    exit: [[600, 0], [660, 2], [720, 6], [840, 14], [960, 24], [1050, 30], [1260, 30]],
  };
  const STAY = 120, REROUTE = 12, DAY_A = 420, DAY_B = 1140;

  /* ── access ── */
  const DEFAULT_PERMIT = 'kfbsdeck';
  const PERMIT_DECKS = () => Object.values(LOTS).filter(l => l.permitDeck);
  // st: { profile, permit }. Permit decks are only open to a commuter whose permit is for that deck.
  function accessOf(lot, st) {
    if (st.profile === 'commuter' && lot.permitDeck) {
      return lot.id === (st.permit || DEFAULT_PERMIT)
        ? { ok: true, label: 'Your permit', note: 'This is your permit deck. UNC ties each daytime permit to one parking location.' }
        : { ok: false, label: 'Other permit', note: 'UNC ties each daytime permit to one parking location. Make this your permit deck to plan with it.' };
    }
    return lot.access[st.profile];
  }

  /* ── place helpers ── */
  function lotsFor(place, st) {
    st = st || { profile: 'commuter' };
    let ids;
    if (place.lots) ids = place.lots.slice();
    else {
      const byDist = Object.values(LOTS).filter(l => l.kind !== 'pr').sort((a, b) => distM(a.ll, place.ll) - distM(b.ll, place.ll));
      ids = byDist.filter(l => accessOf(l, st).ok).slice(0, 3).map(l => l.id);
      const near = byDist[0]; // also show the closest deck, even when it isn't open to you
      if (near && !ids.includes(near.id) && distM(near.ll, place.ll) < 400) ids.push(near.id);
      ids.push('friday');
    }
    if (st.profile === 'commuter' && !ids.includes(st.permit || DEFAULT_PERMIT) && !(place.lots && place.lots.length === 1)) ids.push(st.permit || DEFAULT_PERMIT);
    return ids;
  }
  function stopFor(place) {
    return STOPS.slice().sort((a, b) => distM(a.ll, place.ll) - distM(b.ll, place.ll))[0];
  }
  function usualFor(place, st) {
    const profile = st.profile;
    if (profile === 'commuter') { // your own permit deck, if it's a reasonable walk
      const mine = LOTS[st.permit || DEFAULT_PERMIT];
      if (mine && walkMin(mine.ll, place.ll) <= 15) return mine.id;
    }
    const u = USUAL[profile][place.id];
    if (u && accessOf(LOTS[u], st).ok) return u;
    if (profile === 'pr') return 'friday';
    const ids = lotsFor(place, st).filter(id => accessOf(LOTS[id], st).ok && LOTS[id].kind !== 'pr');
    return ids[0] || 'friday';
  }

  /* ── forecast model (deterministic, simulated) ── */
  function occAt(lot, day, t, game) {
    const base = interp(lot.curve, t) * DAY_OCC[day];
    return clamp(base + (game ? interp(EVENT.occ, t) * lot.eventOcc : 0), 0, 100);
  }
  function trafficAt(lot, day, t, game) {
    return Math.max(1, interp(TRAFFIC, t) * DAY_TRAF[day]) + (game ? interp(EVENT.traffic, t) * lot.exposure : 0);
  }
  const searchMin = (lot, occ) => Math.max(1, Math.round(lot.searchK * (1 + 13 * Math.pow(Math.max(0, (occ - 55) / 45), 3.2))));
  const bandAt = (ahead, game) => 3 + Math.min(9, Math.max(0, ahead) * .12) + (game ? 4 : 0);
  const stOf = o => o >= 97 ? { k: 'crit', t: 'Likely full' } : o >= 93 ? { k: 'serious', t: 'Nearly full' } : o >= 85 ? { k: 'warn', t: 'Getting tight' } : o >= 70 ? { k: 'good', t: 'Space available' } : { k: 'good', t: 'Plenty of space' };
  const trafWord = f => f < 1.12 ? 'light' : f < 1.3 ? 'moderate' : f < 1.55 ? 'heavy' : 'very heavy';
  function peakOf(lot, day, game) {
    let best = { t: DAY_A, v: -1 };
    for (let t = DAY_A; t <= DAY_B; t += 5) { const v = occAt(lot, day, t, game); if (v > best.v + 1e-9) best = { t, v }; }
    return best;
  }
  // drive time scales with how far your start is from the lot, relative to the demo start
  function driveBase(lot, start) {
    const d0 = distM(DEFAULT_HOME.ll, lot.ll) / 1000, d1 = distM(start, lot.ll) / 1000;
    return lot.drive * (d1 + .6) / (d0 + .6);
  }
  function planFor(id, st, place) {
    const lot = LOTS[id], acc = accessOf(lot, st);
    const tf = trafficAt(lot, st.day, st.t, st.game);
    const drive = Math.max(1, Math.round(driveBase(lot, st.start) * tf)), arrive = st.t + drive;
    const occNow = occAt(lot, st.day, st.t, st.game), occArr = occAt(lot, st.day, arrive, st.game);
    const search = searchMin(lot, occArr);
    let wait = 0, ride = 0, walk, stop = null;
    if (lot.kind === 'pr') {
      const at = arrive + search;
      stop = stopFor(place);
      wait = (at < 570 || (at >= 930 && at < 1080)) ? 3 : 6;
      const bf = 1 + (Math.max(1, interp(TRAFFIC, at) * DAY_TRAF[st.day]) - 1) * .6 + (st.game ? interp(EVENT.traffic, at) * .5 : 0);
      const rideBase = 3.5 + 3.6 * distM(lot.ll, stop.ll) / 1000;
      ride = Math.round(rideBase * bf);
      walk = walkMin(stop.ll, place.ll);
    } else walk = walkMin(lot.ll, place.ll);
    const total = drive + search + wait + ride + walk;
    const pFull = clamp((occArr - 92) / 8, 0, .9);
    const band = Math.round(bandAt(drive, st.game) + ((occArr >= 88 && occArr < 99.5) ? 2 : 0));
    const conf = band <= 5 ? 3 : band <= 8 ? 2 : 1;
    let restricted = null;
    if (st.game && lot.eventReserve) {
      if (arrive >= EVENT.reserveFrom) restricted = `Reserved for event parking from ${fmtT(EVENT.reserveFrom)} (example game-day restriction).`;
      else if (arrive + search + STAY > EVENT.reserveFrom) restricted = `Reserved for event parking from ${fmtT(EVENT.reserveFrom)}, so a ${STAY / 60}-hour stay doesn’t fit (example game-day restriction).`;
    }
    const exitDelay = st.game ? Math.round(interp(EVENT.exit, arrive + search + STAY) * lot.exit) : 0;
    const usable = acc.ok && !restricted;
    const score = usable ? total + pFull * REROUTE + (st.game ? .6 * exitDelay : 0) : Infinity;
    return {
      id, lot, acc, tf, drive, arrive, occNow, occArr, search, wait, ride, walk, total, pFull, band, conf, restricted, exitDelay, usable, score, stop,
      classAt: st.t + total, peak: peakOf(lot, st.day, st.game),
      searchLo: searchMin(lot, clamp(occArr - band, 0, 100)), searchHi: searchMin(lot, clamp(occArr + band, 0, 100)),
    };
  }
  function compute(st, place) {
    const plans = lotsFor(place, st).map(id => planFor(id, st, place)).sort((a, b) => (a.score - b.score) || (a.total - b.total));
    const byId = {}; plans.forEach(p => byId[p.id] = p);
    const best = plans.find(p => p.usable) || null;
    const usual = byId[usualFor(place, st)] || plans[0];
    return { place, plans, byId, best, usual };
  }
  function legsOf(p) {
    const out = [{ k: 'drive', min: p.drive, label: 'Drive' }, { k: 'search', min: p.search, label: 'Find a space' }];
    if (p.lot.kind === 'pr') out.push({ k: 'bus', min: p.wait + p.ride, label: 'Bus' });
    out.push({ k: 'walk', min: p.walk, label: 'Walk' });
    return out;
  }
  function insightOf(c, st) {
    const b = c.best, u = c.usual;
    if (!b) return 'No option in this profile is open right now. Try another profile or time.';
    const parts = [], same = u.id === b.id, o = pct(u.occArr);
    if (same) {
      if (u.lot.kind === 'pr') parts.push(`Your usual park-and-ride plan works: about ${o}% full when you arrive, and no campus parking to hunt for.`);
      else if (u.occArr >= 93) parts.push(`${u.lot.short} is tight (about ${o}% full when you arrive) but still your quickest option. Allow about ${u.search} min to find a space.`);
      else if (u.occArr >= 85) parts.push(`${u.lot.short} is getting tight (about ${o}% full at ${fmtT(u.arrive)}) but still your quickest option.`);
      else parts.push(`Your usual lot looks good: ${u.lot.short} should be about ${o}% full when you arrive at ${fmtT(u.arrive)}.`);
      const later = occAt(u.lot, st.day, u.arrive + 30, st.game);
      if (later - u.occArr >= 4) parts.push(`It reaches about ${pct(later)}% half an hour later, so leaving on time matters.`);
      if (st.game && u.exitDelay >= 6) parts.push(`Expect about ${u.exitDelay} min of event traffic when you leave.`);
    } else {
      if (!u.acc.ok) parts.push(`${u.lot.short} isn’t part of this profile.`);
      else if (u.restricted) parts.push(`Game day: ${u.lot.short} is reserved for event parking from ${fmtT(EVENT.reserveFrom)}.`);
      else if (u.occArr >= 97) parts.push(`Your usual lot is likely full by the time you get there (${u.lot.short}, about ${o}% at ${fmtT(u.arrive)}).`);
      else if (u.occArr >= 88) parts.push(`Your usual lot will be tight: ${u.lot.short} should be about ${o}% full when you arrive.`);
      else parts.push(`${u.lot.short} should have space (about ${o}% full on arrival).`);
      const saved = u.total - b.total, exitSaved = u.exitDelay - b.exitDelay;
      const how = b.lot.kind === 'pr' ? 'Park & ride plus the bus' : b.lot.short;
      if (!u.usable) parts.push(`${how} gets you there in about ${b.total} min.`);
      else if (saved >= 2) parts.push(`${how} gets you there about ${saved} min sooner${st.game && exitSaved >= 4 ? ` and skips about ${exitSaved} min of event traffic on the way out` : ''}.`);
      else if (st.game && exitSaved >= 4) parts.push(`${how} avoids about ${exitSaved} min of event traffic when you leave.`);
      else parts.push(`${how} takes about as long and is far more likely to have a space.`);
    }
    return parts.join(' ');
  }

  return {
    clamp, last, interp, fmtT, pct, distM, walkMin,
    DEFAULT_HOME, EVENT_CENTER, PLACES, LOTS, STOPS, PROFILES, DAYS, DAYS_L, EVENT, DAY_A, DAY_B, STAY, DEFAULT_PERMIT, PERMIT_DECKS,
    accessOf, lotsFor, stopFor, usualFor, occAt, trafficAt, searchMin, stOf, trafWord, peakOf, planFor, compute, legsOf, insightOf,
  };
})();
