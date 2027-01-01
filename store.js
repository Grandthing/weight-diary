/* store.js — ที่เก็บข้อมูล: localStorage ในเครื่องนี้เท่านั้น
   เอกสารแยกเป็น settings, weights, workouts, plans, foods, labs และ day-YYYY-MM-DD วันละ 1 ฉบับ */
(function () {
  'use strict';
  const PRE = 'lean90:', NAME = /^(settings|weights|workouts|plans|foods|labs|day-\d{4}-\d\d-\d\d)$/;
  const docs = {}, subs = new Set();
  let localOK = true;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(PRE) && NAME.test(k.slice(PRE.length))) { try { docs[k.slice(PRE.length)] = JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { /* ข้ามรายการที่เสีย */ } }
    }
  } catch (e) { localOK = false; }

  const tell = () => subs.forEach(f => f());
  const save = n => { try { localStorage.setItem(PRE + n, JSON.stringify(docs[n])); localOK = true; } catch (e) { localOK = false; } };

  function absorb(n, m) {
    if (!NAME.test(n) || !m || typeof m !== 'object') return false;
    const r = L.merge(docs[n] || {}, m);
    if (r.changed) { docs[n] = r.m; save(n); }
    return r.changed;
  }

  window.Store = {
    get(n) { const o = {}, d = docs[n] || {}; for (const k in d) if (d[k] && d[k].v != null) o[k] = d[k].v; return o; },
    put(n, patch) {
      const d = Object.assign({}, docs[n]), now = Date.now();
      for (const k in patch) d[k] = { v: patch[k] === undefined ? null : patch[k], u: Math.max(now, ((d[k] || {}).u || 0) + 1) };
      docs[n] = d; save(n); tell();
    },
    days: () => Object.keys(docs).filter(n => n.startsWith('day-')).map(n => n.slice(4)).sort(),
    sub(f) { subs.add(f); return () => subs.delete(f); },
    empty: () => !docs.settings,
    ok: () => localOK,
    export: () => JSON.stringify({ app: 'lean90', version: 1, exported: new Date().toISOString(), docs }, null, 1),
    /* นำเข้า: ของในไฟล์ทับของเดิมที่ชื่อช่องตรงกัน ของอื่นคงไว้ */
    import(text) {
      const o = JSON.parse(text); if (!o || o.app !== 'lean90' || !o.docs) throw new Error('ไม่ใช่ไฟล์สำรองของแอปนี้');
      let c = 0; const now = Date.now();
      for (const n of Object.keys(o.docs)) {
        if (!NAME.test(n)) continue;
        const m = {};
        for (const k of Object.keys(o.docs[n])) { const x = o.docs[n][k]; if (x && 'v' in x) m[k] = { v: x.v, u: Math.max(now, (((docs[n] || {})[k] || {}).u || 0) + 1) }; }
        absorb(n, m); c++;
      }
      tell(); return c;
    },
  };
})();
