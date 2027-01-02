/* app.js — หน้าจอทั้งหมด (React + htm: เขียนแท็กได้เลยโดยไม่ต้อง build) */
(function () {
  'use strict';
  const { useState, useEffect, useRef, useReducer } = React;
  const html = htm.bind(React.createElement);
  const { n0, ymd, hm, at, addDays, monday, dayDiff } = L;

  /* ---------- ค่าตั้งต้น ---------- */
  const DEF = { height: 170, start: 75, goal: 70, age: '', note: '', startDate: ymd(new Date()), winStart: '08:00', winEnd: '20:00', mode: 'window', gapMeal: 4, gapSnack: 2, glasses: 10, ml: 250, gameMin: 12,
    sups: [{ n: 'วิตามินรวม', k: 0 }, { n: 'น้ำมันปลา', k: 10 }] };
  const BASE = { id: 'base', date: '0000-01-01', src: 'ค่าเริ่มต้น', calories: 2000, protein: 120, carbs: 220, fat: 70, satfat: 20, sugar: 25, advice_title: 'สัปดาห์แรก: จดทุกคำ ไม่โกหก',
    action_items: ['บันทึกทุกมื้อ รวมเครื่องดื่มและเวย์', 'ชั่งน้ำหนัก 3 เช้าในสัปดาห์นี้', 'งดเครื่องดื่มหวาน'] };
  const MEALS = [['first', 'มื้อแรก', '11:00'], ['main', 'มื้อหลัก', '14:00'], ['dinner', 'มื้อเย็น', '19:00'], ['snack', 'ของว่าง', '16:00']];
  const MEAL = Object.fromEntries(MEALS.map(m => [m[0], m[1]]));
  const NUT = [['k', 'แคลอรี', 'kcal'], ['p', 'โปรตีน', 'g'], ['c', 'คาร์บ', 'g'], ['f', 'ไขมัน', 'g'], ['sf', 'อิ่มตัว', 'g'], ['s', 'น้ำตาล', 'g']];
  const supKey = s => 'v_' + L.norm(s.n).replace(/[^a-z0-9ก-๙]/g, '');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; };
  const r1 = x => Math.round(x * 10) / 10;
  const thDate = (d, o) => at(d, '12:00').toLocaleDateString('th-TH', o || { weekday: 'short', day: 'numeric', month: 'short' });

  /* ---------- อ่านข้อมูล ---------- */
  const settings = () => Object.assign({}, DEF, Store.get('settings'));
  const plans = () => Object.values(Store.get('plans')).sort((a, b) => a.ts - b.ts);
  const planOn = day => { const l = plans().filter(p => p.date <= day); return l[l.length - 1] || BASE; };
  function dayData(day) {
    const o = Store.get('day-' + day), d = { raw: o, entries: [], water: [], sups: [], late: !!o.late };
    for (const k in o) {
      if (k.startsWith('e_')) d.entries.push(Object.assign({ key: k }, o[k]));
      else if (k.startsWith('w_')) d.water.push([k, o[k]]);
      else if (k.startsWith('v_')) d.sups.push(o[k]);
    }
    d.entries.sort((a, b) => a.t < b.t ? -1 : 1); d.water.sort((a, b) => a[1] - b[1]);
    if (Object.values(Store.get('workouts')).some(w => w.date === day && w.type === 'แบดมินตัน')) d.late = true;
    d.t = L.total(d.entries, d.sups);
    return d;
  }
  const allFoods = () => Object.entries(Store.get('foods')).filter(([k]) => k.startsWith('c_')).map(([k, v]) => Object.assign({ id: k, own: true }, v)).concat(L.FOODS);
  function streak(today) {
    let n = 0;
    for (let i = 0; i < 400; i++) { const d = addDays(today, -i), x = dayData(d); if (x.entries.length && L.okDay(x.t, planOn(d))) n++; else if (i > 0) break; }
    return n;
  }
  const meals2 = day => [addDays(day, -1), day].flatMap(d => dayData(d).entries.map(e => ({ time: at(d, e.t), kcal: e.k * e.q })));
  const coachOf = (day, now) => { const d = dayData(day), isToday = day === ymd(now); return L.coach({ t: d.t, g: planOn(day), hour: now.getHours(), entries: d.entries, isToday, seed: d.entries.length + at(day, '12:00').getDate(), streak: isToday ? streak(day) : 0 }); };

  /* ค่าที่พิมพ์ค้างไว้ อยู่รอดเมื่อสลับแท็บ */
  const draft = {};
  const useDraft = (k, init) => { const [v, s] = useState(k in draft ? draft[k] : init); return [v, x => { draft[k] = x; s(x); }]; };

  /* ---------- ชิ้นส่วนเล็ก ---------- */
  const P = { today: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', scale: 'M4 4h16v16H4zM8 8a6 6 0 0 1 8 0l-3 3h-2z', chat: 'M4 5h16v11H11l-5 4v-4H4z', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', check: 'M5 12l5 5 9-10', copy: 'M8 8h12v12H8zM16 8V4H4v12h4', star: 'M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', whistle: 'M3 9h10l7-3v5l-3 1a5.5 5.5 0 1 1-10-1H3zM12 14.5a.5.5 0 1 0 .01 0' };
  const I = ({ n, s = 22, fill }) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill=${fill ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style=${{ flex: 'none' }}><path d=${P[n]} /></svg>`;
  const Field = ({ l, id, u, children, ...r }) => html`<label className="block" htmlFor=${id}><span className="sm block mb-1">${l}${u ? ` (${u})` : ''}</span>${children || html`<input id=${id} className="inp" ...${r} />`}</label>`;
  const Num = p => html`<${Field} inputMode="decimal" type="text" ...${p} />`;

  function Sheet({ title, close, children }) {
    const ref = useRef();
    useEffect(() => { const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); document.body.style.overflow = 'hidden'; ref.current.focus(); return () => { removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, []);
    return html`<div className="fixed inset-0 z-40 bg-black/55 flex items-end justify-center" onClick=${e => e.target === e.currentTarget && close()}>
      <section ref=${ref} tabIndex="-1" role="dialog" aria-modal="true" aria-label=${title} className="sheet bg-bg w-full max-w-xl rounded-t-3xl max-h-[92%] overflow-y-auto outline-none" style=${{ paddingBottom: 'max(20px,env(safe-area-inset-bottom))' }}>
        <header className="sticky top-0 bg-bg z-10 flex items-center justify-between pl-4 pr-2 py-2"><h2 className="h2">${title}</h2><button className="btn" aria-label="ปิด" onClick=${close}><${I} n="x" /></button></header>
        <div className="px-4">${children}</div>
      </section></div>`;
  }

  /* จานสังกะสีเคลือบ: ขอบจานคือแคลอรีที่ใช้ไป */
  function Plate({ used, goal }) {
    const over = used > goal, R = 88, C = 2 * Math.PI * R, f = Math.min(1, used / goal);
    return html`<svg viewBox="0 0 200 200" className="w-full block" role="img" aria-label=${`กินไป ${n0(used)} จาก ${n0(goal)} กิโลแคลอรี`}>
      <circle cx="100" cy="104" r="96" fill="#000" opacity=".22" /><circle cx="100" cy="100" r="98" fill="var(--plate)" />
      <circle cx="100" cy="100" r=${R} fill="none" stroke="#c9d6f3" stroke-width="13" />
      <circle cx="100" cy="100" r=${R} fill="none" stroke=${over ? '#cf2a1b' : f > 0.9 ? '#f4b41a' : '#1746a8'} stroke-width="13" stroke-linecap=${f ? 'round' : 'butt'} stroke-dasharray=${`${C * f} ${C}`} transform="rotate(-90 100 100)" style=${{ transition: 'stroke-dasharray .5s' }} />
      <circle cx="100" cy="100" r="70" fill="none" stroke="#dfe7f8" stroke-width="2" />
      <g textAnchor="middle" fill=${over ? '#b92013' : '#101a35'}><text x="100" y="72" fontSize="15" fill="#56617f">${over ? 'เกินไป' : 'เหลือ'}</text>
      <text x="100" y="114" fontSize="43" fontWeight="700">${n0(Math.abs(goal - used))}</text>
      <text x="100" y="137" fontSize="14" fill="#56617f">${n0(used)} / ${n0(goal)} kcal</text></g></svg>`;
  }

  const Bar = ({ l, v, g, lim }) => {
    const f = v / g, col = lim ? (f > 1 ? 'bg-red' : f > 0.75 ? 'bg-yel' : 'bg-ok') : (f > 1.1 ? 'bg-yel' : 'bg-link');
    const w = lim ? (f > 1 ? 'เกิน' : f > 0.75 ? 'ใกล้เต็ม' : 'ปลอดภัย') : '';
    return html`<div><div className="flex justify-between gap-2 text-[15px]"><span className="font-semibold">${l}${lim ? html` <span className=${'font-medium ' + (f > 1 ? 'text-redt' : 'text-mute')}>${w}</span>` : ''}</span><span>${r1(v)} / ${lim ? 'ไม่เกิน ' : ''}${g} g</span></div>
      <div className="h-3 rounded-full bg-soft overflow-hidden mt-1"><div className=${'h-full rounded-full ' + col} style=${{ width: Math.min(100, f * 100) + '%', transition: 'width .4s' }}></div></div></div>`;
  };

  /* ---------- หน้า "วันนี้" ---------- */
  function Today({ day, setDay, now, open, toast }) {
    const today = ymd(now), isToday = day === today, S = settings(), d = dayData(day), g = planOn(day), c = coachOf(day, now), dn = 'day-' + day;
    const cfg = { start: S.winStart, end: S.winEnd, mode: S.mode, gapMeal: S.gapMeal, gapSnack: S.gapSnack };
    const nx = L.nextMeal(now, meals2(today), cfg, d.late), goalW = S.glasses + (d.late ? 2 : 0);
    const w = L.nextWater(now, d.water.map(x => x[1]), goalW), left = g.calories - d.t.k, target = S.mode === '168' ? 16 : 24 - (parseInt(S.winEnd) - parseInt(S.winStart));
    const strip = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const setSet = p => Store.put('settings', p);
    return html`<div>
      <header className="bg-blue text-white px-4 pb-6" style=${{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}><div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between">
          <button className="btn !px-2" aria-label="วันก่อนหน้า" onClick=${() => setDay(addDays(day, -1))}><${I} n="left" /></button>
          <label className="relative font-semibold text-[17px] min-h-11 grid place-items-center">${isToday ? 'วันนี้ ' : ''}${thDate(day)}<input id="pickday" type="date" aria-label="เลือกวัน" max=${today} value=${day} className="absolute inset-0 w-full h-full opacity-0" onChange=${e => e.target.value && e.target.value <= today && setDay(e.target.value)} /></label>
          <button className="btn !px-2" aria-label="วันถัดไป" disabled=${isToday} onClick=${() => setDay(addDays(day, 1))}><${I} n="right" /></button>
        </div>
        <section aria-label="แผนสัปดาห์นี้" className="mt-1">
          <p className="text-[14px] opacity-85 m-0">แผนตอนนี้ (${g.src})</p><h1 className="text-[23px] font-bold leading-tight m-0">${g.advice_title}</h1>
          <ul className="mt-1">${g.action_items.map((a, i) => { const k = 'a_' + g.id + '_' + i, on = !!d.raw[k]; return html`<li key=${k}><button role="checkbox" aria-checked=${on} className="flex items-center gap-3 min-h-11 py-1 text-left w-full cursor-pointer" onClick=${() => Store.put(dn, { [k]: on ? null : 1 })}><span className=${'w-6 h-6 rounded-md grid place-items-center flex-none border-2 ' + (on ? 'bg-yel border-yel text-[#101a35]' : 'border-white/70')}>${on && html`<${I} n="check" s=${16} />`}</span><span className=${on ? 'opacity-70 line-through' : ''}>${a}</span></button></li>`; })}</ul>
        </section>
        <div className="grid grid-cols-[minmax(0,11fr)_minmax(0,9fr)] gap-4 items-center mt-3">
          <${Plate} used=${d.t.k} goal=${g.calories} />
          ${isToday ? html`<div className="grid gap-3">
            <div><p className="text-[14px] opacity-85">${nx.can ? 'มื้อถัดไป' : 'กินได้อีกที'}</p><p className="text-[32px] font-bold leading-none">${nx.can ? 'กินได้แล้ว' : hm(nx.next)}</p><p className="text-[14px] mt-1">${nx.can ? `ปิดครัว ${nx.close.getHours() === 0 ? '24:00' : hm(nx.close)}` : `${nx.tomorrow ? 'พรุ่งนี้ · ' : ''}อีก ${dur(nx.next - now)}`}</p></div>
            <div><p className="text-[14px] opacity-85">น้ำแก้วถัดไป</p><p className="text-[24px] font-bold leading-none">${w.done ? 'ครบแล้ว' : w.now ? 'ดื่มเลย' : hm(w.next)}</p><p className="text-[14px] mt-1">น้ำเปล่าไม่ต้องรอเวลา</p></div>
          </div>` : html`<div><p className="text-[14px] opacity-85">ค่าอาหาร</p><p className="text-[28px] font-bold">฿${n0(d.t.pr)}</p><button className="btn bg-white/15 mt-2" onClick=${() => setDay(today)}>กลับวันนี้</button></div>`}
        </div></div>
      </header>
      <section aria-label="โค้ช" aria-live="polite" className=${'px-4 py-4 ' + (c.m === 'bad' ? 'bg-red text-white' : c.m === 'good' ? 'bg-soft' : 'bg-yel text-[#101a35]')}><div className="max-w-xl mx-auto flex gap-3"><${I} n="whistle" s=${30} /><div><p className="text-[19px] font-bold leading-snug">${c.s}</p><p className="mt-0.5">${c.d}</p></div></div></section>
      <main className="max-w-xl mx-auto px-4 pt-5 grid gap-7">
        ${isToday && Store.days().length > 0 && L.backupDue(S.backup, S.startDate, today) && html`<section className="bg-soft rounded-xl p-3"><p className="font-semibold">ไม่ได้สำรองข้อมูลเกิน 7 วันแล้ว</p><button className="btn pri w-full mt-2" onClick=${() => backup(toast, true)}>สำรองไป Google Drive</button></section>`}
        <section className="grid gap-3.5"><${Bar} l="โปรตีน" v=${d.t.p} g=${g.protein} /><${Bar} l="คาร์บ" v=${d.t.c} g=${g.carbs} /><${Bar} l="ไขมัน" v=${d.t.f} g=${g.fat} /><${Bar} l="ไขมันอิ่มตัว" v=${d.t.sf} g=${g.satfat} lim /><${Bar} l="น้ำตาล" v=${d.t.s} g=${g.sugar} lim /></section>

        <section><div className="flex justify-between items-end"><h2 className="h2">น้ำเปล่า</h2><span className="sm">${n0(d.water.length * S.ml)} / ${n0(goalW * S.ml)} มล.</span></div>
          <div className="flex items-center gap-2 mt-2"><button className="btn sec !px-3.5" aria-label="ลดน้ำหนึ่งแก้ว" disabled=${!d.water.length} onClick=${() => Store.put(dn, { [d.water[d.water.length - 1][0]]: null })}><${I} n="minus" /></button>
            <div className="flex-1 flex gap-1 h-12" role="img" aria-label=${`ดื่มแล้ว ${d.water.length} จาก ${goalW} แก้ว`}>${Array.from({ length: Math.max(goalW, d.water.length) }, (_, i) => html`<span key=${i} className=${'flex-1 rounded-b-md rounded-t-[2px] border-2 border-t-0 ' + (i < d.water.length ? 'bg-link border-link' : 'border-line')}></span>`)}</div>
            <button className="btn pri !px-3.5" aria-label="ดื่มน้ำหนึ่งแก้ว" onClick=${() => Store.put(dn, { ['w_' + uid()]: isToday ? Date.now() : +at(day, '12:00') })}><${I} n="plus" /></button></div></section>

        ${isToday && html`<section><div className="flex justify-between items-end gap-2"><h2 className="h2">ช่วงอด</h2><span className="sm">${nx.last ? `คำสุดท้าย ${hm(nx.last.time)}` : 'ยังไม่มีมื้อล่าสุด'}</span></div>
          <div className="h-3 rounded-full bg-soft overflow-hidden mt-2"><div className="h-full bg-link rounded-full" style=${{ width: Math.min(100, (nx.fast || 0) / target * 100) + '%' }}></div></div>
          <p className="sm mt-1">${nx.fast == null ? `บันทึกมื้อแรกแล้วตัวจับเวลาจะเริ่ม` : `อดมาแล้ว ${dur(nx.fast * L.H)} จาก ${target} ชม.`}</p>
          <div className="flex gap-2 mt-2 flex-wrap">${[['window', `${S.winStart}–${S.winEnd}`], ['168', 'IF 16/8']].map(([m, l]) => html`<button key=${m} aria-pressed=${S.mode === m} className=${'chip ' + (S.mode === m ? 'bg-blue text-white !border-transparent' : '')} onClick=${() => setSet({ mode: m })}>${l}</button>`)}
            <button aria-pressed=${d.late} className=${'chip ' + (d.late ? 'bg-yel text-[#101a35] !border-transparent' : '')} onClick=${() => { if (d.late && !d.raw.late) toast('วันนี้มีบันทึกแบดมินตันอยู่ ลบที่แท็บชั่งก่อน'); else Store.put(dn, { late: d.late ? null : 1 }); }}>วันตีแบด</button></div>
          ${d.late && html`<p className="mt-2">ปิดครัวขยายถึงเที่ยงคืน เว้นมื้อเหลือ ${S.gapSnack} ชม. และเพิ่มน้ำ 2 แก้ว ${left > 400 ? `ก่อนลงสนามใช้ได้อีก ${n0(left - 400)} kcal กันไว้หลังเกม 400` : `เหลือ ${n0(Math.max(0, left))} kcal สำหรับหลังเกม เลือกโปรตีนก่อน`}</p>`}
          ${nx.can && left < 100 && d.entries.length > 0 && html`<p className="mt-2">เวลากินได้แล้ว แต่แคลหมดแล้ว ถ้าหิวจริงเลือกแกงจืด ผัก หรืออกไก่ชิ้นเล็ก แล้วจดด้วย</p>`}
        </section>`}

        <section><div className="flex justify-between items-end"><h2 className="h2">อาหารเสริมก่อนนอน</h2><span className="sm">${S.sups.filter(s => d.raw[supKey(s)]).length} / ${S.sups.length}</span></div>
          ${S.sups.length > 1 && !S.sups.every(s => d.raw[supKey(s)]) && html`<button className="btn pri w-full mt-2" onClick=${() => Store.put(dn, Object.fromEntries(S.sups.map(s => [supKey(s), { n: s.n, k: s.k }])))}>กินครบทุกตัวแล้ว</button>`}
          <div className="flex flex-wrap gap-2 mt-2">${S.sups.map((s, i) => { const k = supKey(s), on = !!d.raw[k]; return html`<button key=${i} role="checkbox" aria-checked=${on} className=${'chip inline-flex items-center gap-2 ' + (on ? 'bg-blue text-white !border-transparent' : '')} onClick=${() => Store.put(dn, { [k]: on ? null : { n: s.n, k: s.k } })}>${on && html`<${I} n="check" s=${16} />`}${s.n}${s.k ? ` ${s.k} kcal` : ''}</button>`; })}</div><p className="sm mt-2">วิตามินเม็ดแค่ติ๊ก ส่วนเวย์ให้บันทึกเป็นอาหาร</p></section>

        <section><div className="flex justify-between items-end"><h2 className="h2">กินอะไรไปบ้าง</h2><span className="font-semibold">฿${n0(d.t.pr)}</span></div>
          ${!d.entries.length && html`<p className="mt-2 text-mute">ยังไม่มีรายการ กดปุ่ม "บันทึกอาหาร" ด้านล่าง</p>`}
          ${MEALS.map(([m, l]) => { const es = d.entries.filter(e => e.meal === m); if (!es.length) return null; const t = L.total(es); return html`<div key=${m} className="mt-3"><div className="flex justify-between bg-soft rounded-lg px-3 py-1.5 font-semibold"><span>${l}</span><span>${n0(t.k)} kcal · ${t.pr ? '฿' + n0(t.pr) : 'ไม่ได้ใส่ราคา'}</span></div>
            ${es.map(e => html`<button key=${e.key} className="w-full text-left flex justify-between gap-3 px-3 py-2.5 border-b border-line cursor-pointer" onClick=${() => open({ edit: e })}><span><span className="font-medium">${e.n}</span>${e.q !== 1 ? ` ×${e.q}` : ''}<span className="sm block">${e.t} · โปรตีน ${r1(e.p * e.q)}g · น้ำตาล ${r1(e.s * e.q)}g</span></span><span className="text-right whitespace-nowrap">${n0(e.k * e.q)} kcal<span className="sm block">${e.pr ? '฿' + n0(e.pr) : ''}</span></span></button>`)}</div>`; })}
        </section>

        <section><h2 className="h2">7 วันล่าสุด</h2><div className="grid grid-cols-7 gap-1.5 mt-2">${strip.map(x => { const dd = dayData(x), gg = planOn(x), f = dd.t.k / gg.calories; return html`<button key=${x} aria-label=${`${thDate(x)} ${n0(dd.t.k)} กิโลแคลอรี`} aria-current=${x === day ? 'date' : undefined} className="cursor-pointer" onClick=${() => { setDay(x); scrollTo(0, 0); }}>
            <span className="flex items-end h-24 bg-soft rounded-lg overflow-hidden relative"><span className=${'w-full ' + (f > 1.03 ? 'bg-red' : 'bg-link')} style=${{ height: Math.min(100, f * 80) + '%' }}></span><span className="absolute inset-x-0 border-t-2 border-dashed border-mute" style=${{ bottom: '80%' }}></span></span>
            <span className=${'text-[14px] block ' + (x === day ? 'font-bold' : 'text-mute')}>${thDate(x, { weekday: 'narrow' })} ${+x.slice(8)}</span></button>`; })}</div><p className="sm">เส้นประคือเป้าแคลอรี แตะแท่งเพื่อดูวันนั้น</p></section>
        <${MealTime} today=${today} />
        <${Money} today=${today} />
      </main></div>`;
  }
  const dur = ms => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 60 ? `${m} นาที` : `${Math.floor(m / 60)} ชม.${m % 60 ? ` ${m % 60} น.` : ''}`; };

  /* ราคาต่อมื้อ: รวมรายการที่อยู่มื้อเดียวกันในวันเดียวกัน */
  function Money({ today }) {
    const ms = []; let month = 0, wk = 0;
    Store.days().forEach(x => { if (x > today || dayDiff(x, today) > 45) return; const d = dayData(x); if (x.slice(0, 7) === today.slice(0, 7)) month += d.t.pr;
      if (dayDiff(x, today) < 7) { wk += d.t.pr; MEALS.forEach(([m, l]) => { const t = L.total(d.entries.filter(e => e.meal === m && e.pr)); if (t.pr) ms.push({ x, l, pr: t.pr, p: t.p }); }); } });
    if (!ms.length) return html`<section><h2 className="h2">ค่าอาหาร</h2><p className="text-mute mt-1">ใส่ราคาตอนบันทึก แล้วจะเห็นค่าเฉลี่ยต่อมื้อตรงนี้</p></section>`;
    const avg = ms.reduce((a, m) => a + m.pr, 0) / ms.length, top = ms.slice().sort((a, b) => b.pr - a.pr)[0], pro = ms.reduce((a, m) => a + m.p, 0);
    return html`<section><h2 className="h2">ค่าอาหาร 7 วัน</h2><div className="flex items-end gap-3 mt-1"><p className="text-[40px] font-bold leading-none">฿${n0(avg)}</p><p className="sm">เฉลี่ยต่อมื้อ จาก ${ms.length} มื้อที่ใส่ราคา</p></div>
      <dl className="mt-3 grid gap-1.5">${[['รวม 7 วัน', '฿' + n0(wk)], ['รวมเดือนนี้', '฿' + n0(month)], ['แพงสุด', `฿${n0(top.pr)} ${top.l} ${thDate(top.x)}`], ['โปรตีน 10g ราคา', pro ? '฿' + r1(ms.reduce((a, m) => a + m.pr, 0) / pro * 10) : '–']].map(([a, b]) => html`<div key=${a} className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-mute">${a}</dt><dd className="font-semibold text-right">${b}</dd></div>`)}</dl></section>`;
  }

  /* สรุปเวลากิน: ใช้วันที่จบแล้ว 7 วัน ถ้ายังไม่มีค่อยใช้ของวันนี้ */
  const timingOf = (list, S) => L.timing(list.map(d => ({ date: d, ...dayData(d) })), { start: S.winStart, end: S.winEnd, mode: S.mode });
  function MealTime({ today }) {
    const S = settings(), past = timingOf(Array.from({ length: 7 }, (_, i) => addDays(today, i - 7)), S), r = past || timingOf([today], S);
    if (!r) return html`<section><h2 className="h2">เวลากิน</h2><p className="text-mute mt-1">บันทึกอาหารพร้อมเวลาที่กินเสร็จ แล้วจะเห็นสรุปตรงนี้</p></section>`;
    return html`<section><div className="flex justify-between items-end"><h2 className="h2">เวลากิน</h2><span className="sm">${past ? `เฉลี่ย ${r.days} วัน ไม่รวมวันนี้` : 'วันนี้'}</span></div>
      <dl className="mt-2 grid gap-1.5">${[['มื้อแรก', L.clock(r.first)], ['มื้อสุดท้าย', L.clock(r.last)], ['มื้อแรกถึงมื้อสุดท้าย', r.span == null ? '–' : dur(r.span * 6e4)], ['กินนอกช่วงที่ตั้งไว้', r.out ? `${r.out} ครั้ง` : 'ไม่มี']].map(([a, b]) => html`<div key=${a} className="flex justify-between gap-3 border-b border-line pb-1.5"><dt className="text-mute">${a}</dt><dd className="font-semibold text-right">${b}</dd></div>`)}</dl>
      <p className="sm mt-1">นับเฉพาะรายการตั้งแต่ 20 kcal ขึ้นไป</p></section>`;
  }

  /* ---------- แผ่นบันทึกอาหาร ---------- */
  const mealNow = h => h < 13 ? 'first' : h < 17 ? 'main' : 'dinner';
  function LogSheet({ day, now, edit, close, done }) {
    const isToday = day === ymd(now);
    const [text, setText] = useDraft('food', ''), [meal, setMeal] = useState(edit ? edit.meal : mealNow(now.getHours())), [sel, setSel] = useState(edit ? toForm(edit, edit) : null);
    const [rec, setRec] = useState(false), [msg, setMsg] = useState(''), recRef = useRef(), inp = useRef();
    /* when = เวลากินเสร็จ ใช้ร่วมกันทุกวิธีบันทึก ว่างแปลว่าตอนนี้ (หรือเวลาปกติของมื้อ ถ้าบันทึกย้อนหลัง) */
    const [when, setWhen] = useState(edit ? edit.t : ''), [chose, setChose] = useState(!!edit);
    const timeOf = () => when || (edit ? edit.t : isToday ? hm(new Date()) : MEALS.find(m => m[0] === meal)[2]);
    const setTime = t => { setWhen(t); setMsg(''); if (!chose) setMeal(mealNow(t ? +t.slice(0, 2) : new Date().getHours())); };
    const foods = allFoods(), F = Store.get('foods'), favs = Object.keys(F).filter(k => k.startsWith('f_')).map(k => foods.find(f => f.id === k.slice(2))).filter(Boolean);
    const segs = text.trim() ? L.parseFood(text, foods) : [], multi = segs.length > 1, hits = segs.length === 1 ? segs[0].hits : [];
    const lastPr = f => (F['p_' + f.id] || {}).pr;
    useEffect(() => () => recRef.current && recRef.current.abort(), []);

    function toForm(f, e) { return { key: e && e.key, fid: e ? e.fid : f.id, n: f.n, q: String(e ? e.q : 1), pr: e ? String(e.pr || '') : '', ...Object.fromEntries(NUT.map(([k]) => [k, String(f[k])])) }; }
    const pick = (f, seg) => { const q = L.qtyOf(seg, f); setMsg(L.cantWeigh(seg, f) ? `เมนูนี้นับเป็น${f.unit} แปลงจากกรัมให้ไม่ได้ ใส่จำนวนเองก่อนบันทึก` : ''); setSel({ ...toForm(f), q: String(q), pr: String((seg && seg.price) ?? (lastPr(f) ? r1(lastPr(f) * q) : '')) }); };
    const rowOf = (f, q, pr) => ({ fid: f.fid || f.id || null, n: f.n, meal, q, t: timeOf(), pr: pr || 0, ...Object.fromEntries(NUT.map(([k]) => [k, num(f[k])])) });
    function commit(rows) {
      if (isToday && timeOf() > hm(new Date())) return setMsg('เวลานี้ยังมาไม่ถึง ถ้ากินเมื่อคืน ให้ย้อนไปบันทึกที่วันก่อนหน้า');
      const p = {}; rows.forEach(r => { p[r.key || 'e_' + uid()] = r.row; if (r.row.pr && r.row.fid) Store.put('foods', { ['p_' + r.row.fid]: { pr: r1(r.row.pr / r.row.q) } }); });
      Store.put('day-' + day, p); setText(''); close(); done(edit ? 'แก้แล้ว' : null, null, L.total(rows.map(r => r.row)));
    }
    const saveSel = keep => {
      const q = num(sel.q); if (!sel.n.trim() || !q) return setMsg('ใส่ชื่อและจำนวนก่อน');
      const f = { ...sel, n: sel.n.trim() };
      if (isToday && timeOf() > hm(new Date())) return commit([]);
      if (keep) { const id = 'c_' + uid(); Store.put('foods', { [id]: { n: f.n, a: [], unit: 'ที่', ...Object.fromEntries(NUT.map(([k]) => [k, num(f[k])])) } }); f.fid = id; }
      commit([{ key: sel.key, row: rowOf(f, q, num(sel.pr)) }]);
    };
    const oneTap = f => commit([{ row: rowOf(f, 1, lastPr(f) || 0) }]);
    const star = id => Store.put('foods', { ['f_' + id]: F['f_' + id] ? null : 1 });

    function talk() {
      if (rec) { recRef.current.stop(); return; }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const no = 'ที่นี่ใช้ไมค์ของแอปไม่ได้ ขอโทษด้วยครับ แตะช่องพิมพ์ แล้วกดไมค์บนคีย์บอร์ด iPhone พูดแทนได้เลย';
      if (!SR) { setMsg(no); inp.current.focus(); return; }
      const r = new SR(), base = text ? text + ' ' : ''; recRef.current = r;
      r.lang = 'th-TH'; r.interimResults = true; r.continuous = false;
      r.onstart = () => { setRec(true); setMsg(''); };
      r.onresult = e => setText(base + Array.from(e.results).map(x => x[0].transcript).join(''));
      r.onerror = e => { setRec(false); if (e.error === 'no-speech') setMsg('ไม่ได้ยินเสียง ลองพูดใกล้ไมค์อีกครั้ง'); else if (e.error !== 'aborted') { setMsg(no); if (inp.current) inp.current.focus(); } };
      r.onend = () => setRec(false);
      try { r.start(); } catch (e) { setMsg(no); }
    }

    const up = (k, v) => setSel({ ...sel, [k]: v }), q = sel ? num(sel.q) : 1;
    const chips = html`<div className="flex gap-2 flex-wrap" role="group" aria-label="มื้อ">${MEALS.map(([m, l]) => html`<button key=${m} aria-pressed=${meal === m} className=${'chip ' + (meal === m ? 'bg-blue text-white !border-transparent' : '')} onClick=${() => { setMeal(m); setChose(true); }}>${l}</button>`)}</div>`;
    const quick = isToday && !edit ? [15, 30, 60].map(n => [n, L.agoTime(new Date(), n)]).filter(x => x[1]) : [];
    const timeBox = html`<div role="group" aria-label="เวลากินเสร็จ"><div className="flex items-end gap-2"><div className="flex-1 min-w-0"><${Field} l="กินเสร็จกี่โมง" id="f-t" type="time" value=${timeOf()} onChange=${e => setTime(e.target.value)} /></div>${isToday && !edit && html`<button className=${'btn ' + (when ? 'sec' : 'pri')} aria-pressed=${!when} onClick=${() => setTime('')}>ตอนนี้</button>`}</div>
      ${quick.length > 0 && html`<div className="flex gap-2 flex-wrap mt-2">${quick.map(([n]) => html`<button key=${n} className="chip" onClick=${() => setTime(L.agoTime(new Date(), n) || '')}>${n === 60 ? '1 ชม.' : n + ' นาที'}ก่อน</button>`)}</div>`}</div>`;
    if (sel) return html`<${Sheet} title=${edit ? 'แก้รายการ' : 'เช็กก่อนบันทึก'} close=${close}><div className="grid gap-3.5">${chips}
      <${Field} l="ชื่อเมนู" id="f-n" value=${sel.n} onChange=${e => up('n', e.target.value)} />
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 items-end"><button className="btn sec" aria-label="ลดจำนวน" onClick=${() => up('q', String(Math.max(0.5, q - 0.5)))}><${I} n="minus" /></button><${Num} l="จำนวน" id="f-q" value=${sel.q} onChange=${e => up('q', e.target.value)} /><button className="btn sec" aria-label="เพิ่มจำนวน" onClick=${() => up('q', String(q + 0.5))}><${I} n="plus" /></button></div>
      ${timeBox}<div><${Num} l="ราคารวม" u="บาท" id="f-pr" value=${sel.pr} placeholder="ไม่ใส่ก็ได้" onChange=${e => up('pr', e.target.value)} /></div>
      <fieldset><legend className="sm mb-1">สารอาหารต่อ 1 หน่วย (ค่าประมาณ แก้ได้)</legend><div className="grid grid-cols-3 gap-2">${NUT.map(([k, l, u]) => html`<${Num} key=${k} l=${l} u=${u} id=${'f-' + k} value=${sel[k]} onChange=${e => up(k, e.target.value)} />`)}</div></fieldset>
      <p className="bg-soft rounded-xl px-3 py-2.5 font-semibold">รวม ${n0(num(sel.k) * q)} kcal · โปรตีน ${r1(num(sel.p) * q)}g · น้ำตาล ${r1(num(sel.s) * q)}g</p>
      ${msg && html`<p role="alert" className="text-redt">${msg}</p>`}
      <button className="btn pri" onClick=${() => saveSel(false)}>บันทึก</button>
      <div className="flex gap-2 flex-wrap">${sel.fid && html`<button className="btn sec flex-1 basis-[45%]" aria-pressed=${!!F['f_' + sel.fid]} onClick=${() => star(sel.fid)}><${I} n="star" fill=${!!F['f_' + sel.fid]} />${F['f_' + sel.fid] ? 'เป็นเมนูประจำแล้ว' : 'ตั้งเป็นเมนูประจำ'}</button>`}
        <button className="btn sec flex-1 basis-[45%]" onClick=${() => saveSel(true)}>บันทึกและจำเป็นเมนูใหม่</button>
        ${edit ? html`<button className="btn flex-1 text-redt" onClick=${() => { const { key, ...v } = edit; Store.put('day-' + day, { [key]: null }); close(); done('ลบ' + edit.n + 'แล้ว', () => Store.put('day-' + day, { [key]: v })); }}><${I} n="trash" />ลบ</button>` : html`<button className="btn flex-1" onClick=${() => { setSel(null); setMsg(''); }}>ย้อนกลับ</button>`}</div>
    </div></${Sheet}>`;

    return html`<${Sheet} title=${isToday ? 'บันทึกอาหาร' : 'บันทึกย้อนหลัง ' + thDate(day)} close=${close}><div className="grid gap-4">${timeBox}${chips}
      <div><div className="flex gap-2"><input id="food-text" ref=${inp} className="inp flex-1" value=${text} placeholder="เช่น กะเพราไก่ไข่ดาว 60 บาท กับ ชาเย็น" aria-label="อาหารที่กิน" autoComplete="off" onChange=${e => setText(e.target.value)} />
        <button className=${'btn !px-3.5 ' + (rec ? 'bg-red text-white' : 'pri')} aria-label=${rec ? 'หยุดฟัง' : 'พูดชื่ออาหาร'} onClick=${talk}><${I} n="mic" /></button></div>
        ${rec && html`<p role="status" className="mt-2 flex items-center gap-2 font-semibold text-redt"><span className="rec w-3 h-3 rounded-full bg-red"></span>กำลังฟัง พูดได้เลย</p>`}${msg && html`<p role="alert" className="mt-2">${msg}</p>`}</div>
      ${!text.trim() && html`<section><h3 className="font-semibold">เมนูประจำ แตะครั้งเดียวบันทึกเลย</h3>${favs.length ? html`<div className="flex flex-wrap gap-2 mt-2">${favs.map(f => html`<button key=${f.id} className="chip bg-soft !border-transparent !whitespace-normal" onClick=${() => oneTap(f)}>${f.n} ${n0(f.k)}</button>`)}</div>` : html`<p className="sm mt-1">กดดาวข้างเมนู เพื่อเอามาไว้ตรงนี้</p>`}</section>`}
      ${multi ? html`<section><h3 className="font-semibold">แยกได้ ${segs.length} รายการ</h3>${segs.map((s, i) => html`<button key=${i} className="w-full text-left flex justify-between gap-2 py-3 border-b border-line cursor-pointer" onClick=${() => pick(s.food || { id: null, n: s.text, k: 0, p: 0, c: 0, f: 0, sf: 0, s: 0 }, s)}><span className="font-medium">${s.food ? s.food.n : s.text}${s.qty !== 1 ? ` ×${s.qty}` : ''}${L.cantWeigh(s, s.food) ? html`<span className="sm block">นับเป็น 1 ${s.food.unit} แตะเพื่อแก้จำนวน</span>` : ''}</span><span className=${s.food ? '' : 'text-redt'}>${s.food ? `${n0(s.food.k * s.qty)} kcal` : 'ไม่รู้จัก แตะเพื่อกรอก'}${s.price ? ` · ฿${s.price}` : ''}</span></button>`)}
        <button className="btn pri w-full mt-3" disabled=${segs.some(s => !s.food)} onClick=${() => commit(segs.map(s => ({ row: rowOf(s.food, s.qty, s.price ?? (lastPr(s.food) || 0) * s.qty) })))}>บันทึกทั้งหมด</button></section>`
      : html`<section>${(text.trim() ? hits : ['ไบโอวิต ซอย เบอร์รี่', 'เวย์โปรตีน', 'อกไก่ต้ม/ย่าง', 'ไข่ต้ม', 'ข้าวกะเพราไก่ไข่ดาว', 'ข้าวมันไก่ต้ม', 'ส้มตำไทย', 'กาแฟดำ'].map(n => L.FOODS.find(f => f.n === n))).map(f => html`<div key=${f.id} className="flex items-center border-b border-line"><button className="flex-1 text-left py-2.5 cursor-pointer" onClick=${() => pick(f, segs[0])}><span className="font-medium">${f.n}</span><span className="sm block">${n0(f.k)} kcal / ${f.unit} · โปรตีน ${f.p}g${lastPr(f) ? ` · ครั้งก่อน ฿${n0(lastPr(f))}` : ''}</span></button><button className=${'btn !px-3 ' + (F['f_' + f.id] ? 'text-yel' : 'text-mute')} aria-label=${'เมนูประจำ ' + f.n} aria-pressed=${!!F['f_' + f.id]} onClick=${() => star(f.id)}><${I} n="star" fill=${!!F['f_' + f.id]} /></button></div>`)}
        ${text.trim() && html`<button className="btn sec w-full mt-3" onClick=${() => pick({ id: null, n: segs[0] ? segs[0].text : text, k: 0, p: 0, c: 0, f: 0, sf: 0, s: 0 }, segs[0])}><${I} n="plus" />ไม่มีเมนูนี้ กรอกเอง</button>`}</section>`}
    </div></${Sheet}>`;
  }

  /* ---------- หน้า "ชั่ง" ---------- */
  function Chart({ weights, S, today }) {
    const box = useRef(), [w, setW] = useState(340);
    useEffect(() => { const ro = new ResizeObserver(e => setW(Math.max(260, e[0].contentRect.width))); ro.observe(box.current); return () => ro.disconnect(); }, []);
    const ds = Object.keys(weights).sort(), x0 = [S.startDate, ...ds].sort()[0], span = Math.max(56, dayDiff(x0, today) + 14), h = 250, l = 34, b = 26;
    const vals = Object.values(weights).map(Number), hi = Math.max(S.start, ...vals) + 1, lo = Math.min(S.goal, ...vals) - 1;
    const X = d => l + (w - l - 8) * (typeof d === 'number' ? d : dayDiff(x0, d)) / span, Y = v => 8 + (h - b - 8) * (hi - v) / (hi - lo), drop = r => Math.min(span, (S.start - S.goal) / r * 7);
    const line = r => [[0, S.start], [drop(r), S.start - r * drop(r) / 7]];
    const A = line(0.4), B = line(0.7), poly = [...A, ...(B[1][0] < span ? [[span, S.goal]] : []), B[1], B[0]].map(([d, v]) => `${X(d)},${Y(v)}`).join(' ');
    const ws = L.weeks(weights), pts = ws.map(k => `${X(addDays(k.w, 3) < x0 ? x0 : addDays(k.w, 3))},${Y(k.avg)}`), last = ds[ds.length - 1];
    const step = hi - lo > 9 ? 2 : 1, ticks = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
    return html`<div ref=${box}><svg width=${w} height=${h} className="block" role="img" aria-label=${`กราฟน้ำหนักจาก ${S.start} ไป ${S.goal} กก.`}>
      ${ticks.map(v => html`<g key=${v}><line x1=${l} x2=${w - 8} y1=${Y(v)} y2=${Y(v)} stroke="var(--line)" /><text x=${l - 6} y=${Y(v) + 4} textAnchor="end" fontSize="13" fill="var(--mute)">${v}</text></g>`)}
      <polygon points=${poly} fill="var(--link)" opacity=".16" /><line x1=${l} x2=${w - 8} y1=${Y(S.goal)} y2=${Y(S.goal)} stroke="var(--ok)" stroke-width="2.5" /><text x=${l + 6} y=${Y(S.goal) - 7} fontSize="13" fontWeight="600" fill="var(--ok)">เป้า ${S.goal}</text>
      ${ds.map(d => html`<circle key=${d} cx=${X(d)} cy=${Y(weights[d])} r="3.5" fill="var(--mute)" opacity=".6" />`)}
      ${pts.length > 1 && html`<polyline points=${pts.join(' ')} fill="none" stroke="var(--link)" stroke-width="3.5" stroke-linejoin="round" />`}
      ${last && html`<circle cx=${X(last)} cy=${Y(weights[last])} r="6" fill="var(--link)" stroke="var(--bg)" stroke-width="2" />`}
      ${[0, 0.5, 1].map(f => { const d = addDays(x0, Math.round(span * f)); return html`<text key=${f} x=${X(Math.round(span * f))} y=${h - 6} fontSize="13" fill="var(--mute)" textAnchor=${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}>${thDate(d, { day: 'numeric', month: 'short' })}</text>`; })}
    </svg></div>`;
  }
  function Weigh({ now, toast }) {
    const today = ymd(now), S = settings(), W = Store.get('weights'), g = planOn(today), R = L.review(W, g.calories), ws = L.weeks(W), wk = monday(today), cur = ws.find(x => x.w === wk);
    const [kg, setKg] = useDraft('kg', ''), [wd, setWd] = useState(''), [ty, setTy] = useState('แบดมินตัน'), [other, setOther] = useDraft('wother', ''), [min, setMin] = useDraft('wmin', '60'), [od, setOd] = useState(''), [gm, setGm] = useDraft('wgames', '2'), bad = ty === 'แบดมินตัน', games = Math.round(num(gm));
    const lastAvg = ws.length ? ws[ws.length - 1].avg : S.start, lost = S.start - lastAvg;
    const work = Object.entries(Store.get('workouts')).filter(([, v]) => v.date >= wk && v.date <= addDays(wk, 6)).sort((a, b) => a[1].date < b[1].date ? 1 : -1);
    const applied = plans().some(p => p.week === R.weekKey && R.weekKey), toGo = Math.max(0, lastAvg - S.goal);
    const addW = () => { const v = num(kg), d = wd || today; if (v < 40 || v > 250) return toast('น้ำหนักนี้ดูผิดปกติ เช็กอีกที'); const old = W[d]; Store.put('weights', { [d]: r1(v) }); setKg(''); setWd(''); toast(`บันทึก ${r1(v)} กก.`, () => Store.put('weights', { [d]: old ?? null })); };
    const apply = () => { const c = g.calories + R.delta; Store.put('plans', { ['p' + Date.now()]: { id: 'p' + Date.now(), ts: Date.now(), date: today, week: R.weekKey, src: 'ระบบรายสัปดาห์', calories: c, protein: g.protein, fat: g.fat, carbs: Math.max(50, Math.round(g.carbs + R.delta / 4)), satfat: g.satfat, sugar: g.sugar, advice_title: R.title, action_items: R.items } }); toast(`ใช้แผนใหม่ ${n0(c)} kcal`); };
    return html`<${Page} title="ชั่งน้ำหนัก">
      <section className="flex items-end justify-between gap-3"><div><p className="text-[52px] font-bold leading-none whitespace-nowrap">${lastAvg.toFixed(1)}<span className="text-[20px]"> กก.</span></p><p className="sm mt-1">${ws.length ? 'เฉลี่ยสัปดาห์ล่าสุด' : 'น้ำหนักเริ่มต้น'}</p></div><p className="text-right">${lost > 0 ? html`ลดไป <b>${lost.toFixed(1)}</b> กก.<br />` : ''}อีก <b>${toGo.toFixed(1)}</b> กก.<br /><span className="sm">ราว ${Math.ceil(toGo / 0.7)}–${Math.ceil(toGo / 0.4)} สัปดาห์ ถ้าลดตามเป้า</span></p></section>
      <section><${Chart} weights=${W} S=${S} today=${today} /><p className="sm">แถบสีคือทางเดินที่ลด 0.4–0.7 กก./สัปดาห์ จุดคือชั่งแต่ละวัน เส้นคือค่าเฉลี่ยสัปดาห์</p></section>
      <section><h2 className="h2">เช้านี้หนักเท่าไร</h2><p className="sm">สัปดาห์นี้ชั่งแล้ว ${cur ? cur.n : 0} จาก 3 เช้า</p><div className="grid grid-cols-2 gap-2 mt-2"><${Num} l="น้ำหนัก" u="กก." id="kg" value=${kg} placeholder=${lastAvg.toFixed(1)} onChange=${e => setKg(e.target.value)} /><${Field} l="วันที่" id="wd" type="date" max=${today} value=${wd || today} onChange=${e => setWd(e.target.value)} /></div><button className="btn pri w-full mt-2" onClick=${addW}>บันทึกน้ำหนัก</button></section>
      <section className=${'-mx-4 px-4 py-5 ' + (R.kind === 'good' ? 'bg-blue text-white' : R.kind === 'fast' || R.kind === 'stall' ? 'bg-yel text-[#101a35]' : 'bg-soft')}><h2 className="h2">${R.title}</h2>${R.rate != null && html`<p className="text-[19px] font-semibold mt-1">${R.prev.avg.toFixed(1)} → ${R.cur.avg.toFixed(1)} กก. (${R.rate >= 0 ? 'ลด' : 'ขึ้น'} ${Math.abs(R.rate).toFixed(2)} กก./สัปดาห์)</p>`}<p className="mt-1">${R.text}</p>
        ${R.items && !applied && html`<button className="btn bg-white text-[#1746a8] w-full mt-3" onClick=${apply}>${R.delta ? `ใช้แผน ${n0(g.calories + R.delta)} kcal` : 'คงแคลเดิม และใช้คำแนะนำนี้'}</button>`}${applied && html`<p className="mt-2 font-semibold">ใช้คำแนะนำสัปดาห์นี้แล้ว</p>`}</section>
      <section><h2 className="h2">ออกกำลังกายสัปดาห์นี้</h2><div className="flex flex-wrap gap-2 mt-2">${['แบดมินตัน', 'ว่ายน้ำ', 'เวทเทรนนิ่ง', 'เดิน', 'วิ่ง', 'อื่นๆ'].map(t => html`<button key=${t} aria-pressed=${ty === t} className=${'chip ' + (ty === t ? 'bg-blue text-white !border-transparent' : '')} onClick=${() => setTy(t)}>${t}</button>`)}</div>
        ${ty === 'อื่นๆ' && html`<div className="mt-2"><${Field} l="ชื่อกิจกรรม" id="wother" value=${other} onChange=${e => setOther(e.target.value)} /></div>`}
        ${bad && html`<div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 items-end mt-3"><button className="btn sec" aria-label="ลดหนึ่งเกม" onClick=${() => setGm(String(Math.max(1, games - 1)))}><${I} n="minus" /></button><${Num} l="เล่นกี่เกม (เกมละ 21 แต้ม)" id="wgames" value=${gm} onChange=${e => setGm(e.target.value)} /><button className="btn sec" aria-label="เพิ่มหนึ่งเกม" onClick=${() => setGm(String(games + 1))}><${I} n="plus" /></button></div>
          <button className="btn sec w-full mt-2" onClick=${() => setGm(String(games + 2))}>เพิ่มไป-กลับ (+2 เกม)</button><p className="sm mt-1">ราว ${n0(games * S.gameMin)} นาที คิดเกมละ ${S.gameMin} นาที แก้ได้ในตั้งค่า</p>`}
        <div className=${'grid gap-2 mt-2 ' + (bad ? '' : 'grid-cols-2')}>${!bad && html`<${Num} l="เวลา" u="นาที" id="wmin" value=${min} onChange=${e => setMin(e.target.value)} />`}<${Field} l="วันที่" id="wod" type="date" max=${today} value=${od || today} onChange=${e => setOd(e.target.value)} /></div>
        <button className="btn pri w-full mt-2" onClick=${() => { const t = ty === 'อื่นๆ' ? other.trim() : ty, m = bad ? games * S.gameMin : num(min); if (!t || !m) return toast(bad ? 'ใส่จำนวนเกมก่อน' : 'ใส่ชื่อกิจกรรมและจำนวนนาที'); const k = 'x_' + uid(); Store.put('workouts', { [k]: { date: od || today, type: t, min: Math.round(m), ...(bad ? { games } : {}) } }); setOther(''); setOd(''); toast(`${t} ${bad ? games + ' เกม' : Math.round(m) + ' นาที'} ดีมาก`, () => Store.put('workouts', { [k]: null })); }}>เพิ่มกิจกรรม</button>
        ${work.length > 0 && html`<p className="mt-3 font-semibold">รวม ${n0(work.reduce((a, x) => a + x[1].min, 0))} นาที</p>`}${work.map(([k, v]) => html`<${Row} key=${k} a=${v.type} b=${`${thDate(v.date)} · ${v.games ? `${v.games} เกม ราว ` : ''}${v.min} นาที`} del=${() => { Store.put('workouts', { [k]: null }); toast('ลบแล้ว', () => Store.put('workouts', { [k]: v })); }} />`)}</section>
      ${Object.keys(W).length > 0 && html`<details><summary className="font-semibold min-h-11 cursor-pointer">ประวัติน้ำหนัก (${Object.keys(W).length})</summary>${Object.keys(W).sort().reverse().map(d => html`<${Row} key=${d} a=${`${W[d]} กก.`} b=${thDate(d, { day: 'numeric', month: 'short', year: '2-digit' })} del=${() => { const v = W[d]; Store.put('weights', { [d]: null }); toast('ลบแล้ว', () => Store.put('weights', { [d]: v })); }} />`)}</details>`}
    </${Page}>`;
  }
  const Row = ({ a, b, del }) => html`<div className="flex items-center justify-between border-b border-line"><span><b className="font-medium">${a}</b><span className="sm"> ${b}</span></span><button className="btn !px-3 text-mute" aria-label=${'ลบ ' + a} onClick=${del}><${I} n="trash" s=${19} /></button></div>`;
  const Page = ({ title, children }) => html`<div><header className="bg-blue text-white px-4 pb-4" style=${{ paddingTop: 'calc(env(safe-area-inset-top) + 16px)' }}><h1 className="max-w-xl mx-auto text-[28px] font-bold leading-tight">${title}</h1></header><main className="max-w-xl mx-auto px-4 pt-5 grid gap-7">${children}</main></div>`;

  /* ---------- หน้า "ผลเลือด" ----------
     แยกกราฟละหนึ่งค่า เส้นประคือเกณฑ์ แตะจุดเพื่อดูค่าของวันนั้น */
  const labs = () => Object.values(Store.get('labs')).sort((a, b) => a.date < b.date ? -1 : 1);
  function Trend({ l, rows }) {
    const box = useRef(), [w, setW] = useState(340), [pick, setPick] = useState(null);
    useEffect(() => { const ro = new ResizeObserver(e => setW(Math.max(240, e[0].contentRect.width))); ro.observe(box.current); return () => ro.disconnect(); }, []);
    const [k, name, ref] = l, n = rows.length, cur = rows.find(r => r.date === pick) || rows[n - 1], ok = L.labOk(l, cur[k]);
    const vals = rows.map(r => r[k]), hi0 = Math.max(ref, ...vals), lo0 = Math.min(ref, ...vals), pad = (hi0 - lo0 || ref * 0.2) * 0.25, hi = hi0 + pad, lo = lo0 - pad;
    const h = 120, x0 = rows[0].date, span = dayDiff(x0, rows[n - 1].date), X = d => n === 1 ? w / 2 : 14 + (w - 28) * dayDiff(x0, d) / span, Y = v => 6 + (h - 30) * (hi - v) / (hi - lo);
    const short = d => thDate(d, { day: 'numeric', month: 'short', year: '2-digit' });
    return html`<section><div className="flex justify-between items-end gap-3"><div><h2 className="h2">${name}</h2><p className="sm">${short(cur.date)} · เกณฑ์ ${L.labRef(l)}</p></div><p className="text-right"><span className="text-[32px] font-bold leading-none">${cur[k]}</span><span className=${'block text-[14px] font-semibold ' + (ok ? 'text-ok' : 'text-redt')}>${ok ? 'อยู่ในเกณฑ์' : l[3] === 'min' ? 'ต่ำกว่าเกณฑ์' : 'สูงกว่าเกณฑ์'}</span></p></div>
      <div ref=${box} className="mt-2"><svg width=${w} height=${h} className="block" role="img" aria-label=${`${name} ${rows.map(r => `${short(r.date)} ${r[k]}`).join(', ')} เกณฑ์ ${L.labRef(l)}`}>
        <line x1="0" x2=${w} y1=${Y(ref)} y2=${Y(ref)} stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="5 4" />
        ${n > 1 && html`<polyline points=${rows.map(r => `${X(r.date)},${Y(r[k])}`).join(' ')} fill="none" stroke="var(--link)" stroke-width="2" stroke-linejoin="round" />`}
        ${rows.map(r => html`<g key=${r.date} onClick=${() => setPick(r.date)} style=${{ cursor: 'pointer' }}><circle cx=${X(r.date)} cy=${Y(r[k])} r="22" fill="transparent" /><circle cx=${X(r.date)} cy=${Y(r[k])} r=${r === cur ? 7 : 4.5} fill="var(--link)" stroke="var(--bg)" stroke-width="2" /></g>`)}
        ${(n === 1 ? [[rows[0], 'middle']] : [[rows[0], 'start'], [rows[n - 1], 'end']]).map(([r, a]) => html`<text key=${a} x=${a === 'start' ? 0 : a === 'end' ? w : w / 2} y=${h - 4} fontSize="13" fill="var(--mute)" textAnchor=${a}>${short(r.date)}</text>`)}
      </svg></div></section>`;
  }
  const LAB0 = { date: '', ldl: '', hdl: '', tg: '', tc: '' };
  function Labs({ now, toast }) {
    const all = labs(), [f, setF] = useDraft('lab', LAB0), [err, setErr] = useState(''), top = useRef();
    const up = k => e => { setF({ ...f, [k]: e.target.value }); setErr(''); };
    /* วันเดียวกันมีผลได้ชุดเดียว คีย์จึงเป็นวันที่ แก้วันที่แล้วจะย้ายชุดเดิมไปวันใหม่ */
    const save = () => {
      const r = L.parseLab(f, ymd(now)); if (!r.ok) return setErr(r.error);
      const W = Store.get('labs'), moved = f.from && f.from !== r.v.date;
      if (W[r.v.date] && f.from !== r.v.date) return setErr('วันนี้มีผลอยู่แล้ว แตะรายการในประวัติเพื่อแก้');
      const back = { [r.v.date]: W[r.v.date] ?? null, ...(moved ? { [f.from]: W[f.from] } : {}) };
      Store.put('labs', { ...(moved ? { [f.from]: null } : {}), [r.v.date]: r.v }); setF(LAB0); setErr(''); toast('บันทึกผลเลือดแล้ว', () => Store.put('labs', back));
    };
    const edit = r => { setF({ ...LAB0, ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)])), from: r.date }); setErr(''); top.current.scrollIntoView({ block: 'center' }); };
    return html`<${Page} title="ผลเลือด">
      <section ref=${top}><h2 className="h2">${f.from ? 'แก้ผลตรวจ' : 'เพิ่มผลตรวจ'}</h2><p className="sm">หน่วย mg/dL ช่องที่ไม่ได้ตรวจเว้นว่างได้</p>
        <div className="grid gap-2 mt-2"><${Field} l="วันที่ตรวจ" id="lab-date" type="date" max=${ymd(now)} value=${f.date} onChange=${up('date')} /><div className="grid grid-cols-2 gap-2">${L.LABS.map(([k, name]) => html`<${Num} key=${k} l=${name} id=${'lab-' + k} value=${f[k]} onChange=${up(k)} />`)}</div>
        ${err && html`<p role="alert" className="text-redt">${err}</p>`}<button className="btn pri" onClick=${save}>บันทึกผลเลือด</button>${f.from && html`<button className="btn" onClick=${() => { setF(LAB0); setErr(''); }}>ยกเลิกการแก้</button>`}</div></section>
      ${!all.length && html`<p className="text-mute">บันทึกผลแรกแล้วกราฟจะขึ้นตรงนี้ ตรวจครั้งถัดไปจะเห็นแนวโน้ม</p>`}
      ${L.LABS.map(l => { const rows = all.filter(r => r[l[0]] != null); return rows.length > 0 && html`<${Trend} key=${l[0]} l=${l} rows=${rows} />`; })}
      ${all.length > 0 && html`<section><h2 className="h2">ประวัติผลตรวจ</h2>${all.slice().reverse().map(r => html`<div key=${r.date} className="flex items-center border-b border-line"><button className="flex-1 text-left py-2.5 cursor-pointer" onClick=${() => edit(r)}><span className="font-medium">${thDate(r.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><span className="sm block">${L.LABS.filter(l => r[l[0]] != null).map(l => `${l[1]} ${r[l[0]]}`).join(' · ')}</span></button><button className="btn !px-3 text-mute" aria-label=${'ลบผลวันที่ ' + r.date} onClick=${() => { Store.put('labs', { [r.date]: null }); if (f.from === r.date) setF(LAB0); toast('ลบแล้ว', () => Store.put('labs', { [r.date]: r })); }}><${I} n="trash" s=${19} /></button></div>`)}</section>`}
      <p className="sm">เส้นประคือเกณฑ์ทั่วไป ใบผลของแต่ละแล็บอาจต่างกัน แอปแค่เทียบตัวเลข ไม่ได้วินิจฉัย ให้แพทย์เป็นผู้แปลผลและตัดสินใจเรื่องยา</p>
    </${Page}>`;
  }

  /* ---------- หน้า "โค้ช AI" ---------- */
  function promptText(now) {
    const S = settings(), today = ymd(now), g = planOn(today), ws = L.weeks(Store.get('weights'));
    let end = now.getHours() >= 20 ? today : addDays(today, -1);      // ก่อน 2 ทุ่มยังไม่นับวันนี้ เพราะกินไม่ครบวัน
    const list = e => Array.from({ length: 7 }, (_, i) => addDays(e, i - 6)).map(d => ({ d, x: dayData(d) })).filter(o => o.x.entries.length);
    let days = list(end); if (!days.length) { end = today; days = list(end); }
    const n = days.length, avg = {}; ['k', 'p', 'c', 'f', 'sf', 's', 'pr'].forEach(k => avg[k] = n ? days.reduce((a, o) => a + o.x.t[k], 0) / n : 0);
    const cnt = f => days.filter(o => f(o.x.t, planOn(o.d))).length, wk = monday(today);
    return L.buildPrompt({ age: S.age, labs: labs(), time: timingOf(days.map(o => o.d), S), height: S.height, note: S.note, start: S.start, goal: S.goal, cur: ws.length ? ws[ws.length - 1].avg : null, prev: ws.length > 1 ? ws[ws.length - 2].avg : null, days: n, avg, g, range: `${addDays(end, -6)} ถึง ${end}`,
      ok: { k: cnt(L.okDay), p: cnt((t, p) => t.p >= p.protein * 0.9), s: cnt((t, p) => t.s <= p.sugar), sf: cnt((t, p) => t.sf <= p.satfat) },
      work: Object.values(Store.get('workouts')).filter(w => w.date >= wk && w.date <= today).sort((a, b) => a.date < b.date ? -1 : 1), sups: S.sups.map(x => x.n).join(', '), window: S.mode === '168' ? 'IF 16/8' : `${S.winStart}–${S.winEnd}` });
  }
  const PK = [['calories', 'แคลอรี', 'kcal'], ['protein', 'โปรตีน', 'g'], ['carbs', 'คาร์บ', 'g'], ['fat', 'ไขมัน', 'g'], ['satfat', 'อิ่มตัวไม่เกิน', 'g'], ['sugar', 'น้ำตาลไม่เกิน', 'g']];
  const planForm = p => ({ ...Object.fromEntries(PK.map(([k]) => [k, String(p[k])])), title: p.advice_title, items: p.action_items.join('\n') });
  function Coach({ now, toast }) {
    const g = planOn(ymd(now)), txt = promptText(now), [paste, setPaste] = useDraft('paste', ''), [form, setForm] = useDraft('plan', null), [info, setInfo] = useState(null), [show, setShow] = useState(false), ta = useRef();
    const copy = async () => { try { await navigator.clipboard.writeText(txt); toast('คัดลอกแล้ว ไปวางในแชต AI ได้เลย'); } catch (e) { setShow(true); setTimeout(() => { ta.current.focus(); ta.current.select(); }, 60); toast('คัดลอกอัตโนมัติไม่ได้ เลือกข้อความแล้วกดคัดลอก'); } };
    const read = t => { setPaste(t); if (!t.trim()) { setInfo(null); return; } const r = L.parsePlan(t); setInfo(r); if (r.ok) { const p = r.plan; setForm(planForm({ ...g, advice_title: 'แผนจาก AI', ...p, action_items: p.action_items || [] })); } };
    const cur = form && { ...Object.fromEntries(PK.map(([k]) => [k, Math.round(num(form[k]))])), advice_title: form.title.trim() || 'แผนใหม่', action_items: form.items.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8) };
    const bad = cur && (cur.calories < 1200 || cur.calories > 4500 || PK.some(([k]) => !cur[k]));
    const save = p => { const id = 'p' + Date.now(); Store.put('plans', { [id]: { ...p, id, ts: Date.now(), date: ymd(now) } }); };
    const hist = plans().reverse();
    return html`<${Page} title="โค้ช AI">
      <section><h2 className="h2">1. ส่งผลให้ AI วิเคราะห์</h2><p className="mt-1">ดึงตัวเลขจริงจากแอปให้แล้ว คัดลอกไปวางใน Claude หรือ AI ตัวไหนก็ได้</p><button className="btn pri w-full mt-3" onClick=${copy}><${I} n="copy" />Copy สรุปผลส่งให้ AI วิเคราะห์</button>
        <button className="btn w-full text-link" aria-expanded=${show} onClick=${() => setShow(!show)}>${show ? 'ซ่อนข้อความ' : 'ดูข้อความก่อนส่ง'}</button>${show && html`<textarea id="prompt-out" ref=${ta} readOnly aria-label="ข้อความที่จะส่ง" className="inp py-3" rows="12" value=${txt}></textarea>`}</section>
      <section><h2 className="h2">2. นำเข้าคำแนะนำจาก AI</h2><p className="mt-1">วางคำตอบทั้งหมดได้เลย ไม่ต้องตัดข้อความอื่นออก</p><textarea id="paste-ai" aria-label="คำตอบจาก AI" className="inp py-3 mt-2" rows="5" placeholder="วางคำตอบของ AI ที่นี่" value=${paste} onChange=${e => read(e.target.value)}></textarea>
        ${info && html`<p role="status" className=${'mt-1 font-semibold ' + (info.ok ? 'text-ok' : 'text-redt')}>${info.ok ? 'เจอแผนแล้ว เช็กตัวเลขก่อนกดใช้' : info.error}</p>`}${info && info.warn && info.warn.map(w => html`<p key=${w} className="text-redt">${w}</p>`)}
        ${!form ? html`<button className="btn sec w-full mt-2" onClick=${() => setForm(planForm(g))}>กรอกหรือแก้แผนเอง</button>` : html`<div className="grid gap-3 mt-3"><${Field} l="หัวข้อแผน" id="pl-title" value=${form.title} onChange=${e => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">${PK.map(([k, l, u]) => html`<${Num} key=${k} l=${l} u=${u} id=${'pl-' + k} value=${form[k]} onChange=${e => setForm({ ...form, [k]: e.target.value })} />`)}</div>
          <${Field} l="สิ่งที่ต้องทำ (บรรทัดละ 1 ข้อ)" id="pl-items"><textarea id="pl-items" className="inp py-3" rows="4" value=${form.items} onChange=${e => setForm({ ...form, items: e.target.value })}></textarea></${Field}>
          ${bad ? html`<p className="text-redt">ใส่ตัวเลขให้ครบ และแคลอรีต้องอยู่ระหว่าง 1,200–4,500</p>` : L.planWarn(cur).map(w => html`<p key=${w} className="bg-yel text-[#101a35] rounded-xl px-3 py-2">${w}</p>`)}
          <button className="btn pri" disabled=${bad} onClick=${() => { save({ ...cur, src: info && info.ok ? 'AI' : 'ตั้งเอง' }); setForm(null); setPaste(''); setInfo(null); toast('ใช้แผนใหม่แล้ว ดูได้ที่หน้าวันนี้'); }}>Apply แผนนี้</button><button className="btn" onClick=${() => { setForm(null); setPaste(''); setInfo(null); }}>ยกเลิก</button></div>`}</section>
      <section><h2 className="h2">ประวัติแผน</h2>${[...hist, BASE].map((p, i) => html`<details key=${p.id} className="border-b border-line py-2"><summary className="min-h-11 cursor-pointer"><b>${p.advice_title}</b><span className="sm block">${p === BASE ? 'ตั้งต้น' : thDate(p.date)} · ${p.src} · ${n0(p.calories)} kcal${i === 0 ? ' · ใช้อยู่' : ''}</span></summary><p>โปรตีน ${p.protein}g คาร์บ ${p.carbs}g ไขมัน ${p.fat}g</p><ul className="list-disc pl-5">${p.action_items.map((a, j) => html`<li key=${j}>${a}</li>`)}</ul>${i > 0 && html`<button className="btn sec mt-2" onClick=${() => { const { week, ...q } = p; save({ ...q, src: p.src }); toast('กลับไปใช้แผนนี้แล้ว'); }}>ใช้แผนนี้อีกครั้ง</button>`}</details>`)}</section>
    </${Page}>`;
  }

  /* ---------- สำรองข้อมูล ----------
     iPhone: เปิดหน้าแชร์ แล้วเลือก Google Drive หรือ "บันทึกไปยังไฟล์" / เครื่องอื่น: ดาวน์โหลดตรง
     .json ใช้ Import กลับ, .csv ไว้อ่านใน Google Sheets */
  function dailyRows() {
    const W = Store.get('weights'), X = Object.values(Store.get('workouts')), S = settings();
    return [...new Set([...Store.days(), ...Object.keys(W), ...X.map(x => x.date)])].sort().map(d => { const o = dayData(d), t = o.t, has = o.entries.length || o.sups.length, ts = o.entries.filter(e => e.k * e.q >= 20).map(e => e.t);
      return [d, ...['k', 'p', 'c', 'f', 'sf', 's', 'pr'].map(k => has ? r1(t[k]) : ''), o.water.length * S.ml || '', W[d] || '', X.filter(x => x.date === d).map(x => x.games ? `${x.type} ${x.games} เกม` : `${x.type} ${x.min} นาที`).join('; '), o.entries.map(e => e.n + (e.q !== 1 ? ' x' + e.q : '')).join('; '), ts[0] || '', ts[ts.length - 1] || '']; });
  }
  async function backup(toast, withTable) {
    const name = `weight-diary-${ymd(new Date())}`, files = [new File([Store.export()], name + '.json', { type: 'application/json' })];
    if (withTable) files.push(new File([L.toCSV(dailyRows())], name + '.csv', { type: 'text/csv' }));
    const ok = () => { Store.put('settings', { backup: ymd(new Date()) }); toast('สำรองแล้ว'); };
    if (navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files }); return ok(); }
      catch (e) { if (e.name === 'AbortError') return toast('ยังไม่ได้สำรอง'); }
    }
    files.forEach((f, n) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }, n * 400));
    ok();
  }

  /* ---------- หน้า "ตั้งค่า" ---------- */
  function Settings({ toast }) {
    const S = settings(), [f, setF] = useDraft('set', null), v = f || Object.fromEntries(['age', 'height', 'start', 'goal', 'startDate', 'winStart', 'winEnd', 'gapMeal', 'gapSnack', 'glasses', 'ml', 'gameMin', 'note'].map(k => [k, String(S[k])]));
    const up = k => e => setF({ ...v, [k]: e.target.value }), [sn, setSn] = useDraft('sn', ''), [sk, setSk] = useDraft('sk', ''), file = useRef(), own = Object.entries(Store.get('foods')).filter(([k]) => k.startsWith('c_'));
    const st = Store.ok() ? 'เก็บอยู่ในเครื่องนี้ที่เดียว Export เก็บไว้สัปดาห์ละครั้ง' : 'เบราว์เซอร์นี้ไม่ให้เก็บข้อมูล ให้ Export ก่อนปิด';
    const save = () => { const o = {}; ['height', 'start', 'goal', 'gapMeal', 'gapSnack', 'glasses', 'ml', 'gameMin'].forEach(k => o[k] = num(v[k])); if (Object.values(o).some(x => !x) || o.glasses > 24 || !v.winStart || !v.winEnd || !v.startDate || v.winStart >= v.winEnd || o.goal >= o.start) return toast('เช็กตัวเลข: เป้าต้องน้อยกว่าน้ำหนักเริ่มต้น และเวลาเปิดต้องก่อนเวลาปิด'); const age = String(v.age || '').trim() ? Math.round(num(v.age)) : null; if (age != null && (age < 10 || age > 110)) return toast('เช็กอายุอีกที'); o.glasses = Math.round(o.glasses); Store.put('settings', { ...o, age, winStart: v.winStart, winEnd: v.winEnd, startDate: v.startDate, note: v.note.trim() }); setF(null); toast('บันทึกแล้ว'); };
    const exp = () => backup(toast, false), drive = () => backup(toast, true);
    const imp = async e => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; try { toast(`นำเข้าแล้ว ${Store.import(await x.text())} ชุดข้อมูล`); } catch (err) { toast('นำเข้าไม่ได้ ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอป'); } };
    const inp = (k, l, u, type) => type ? html`<${Field} key=${k} l=${l} id=${'s-' + k} type=${type} value=${v[k]} onChange=${up(k)} />` : html`<${Num} key=${k} l=${l} u=${u} id=${'s-' + k} value=${v[k]} onChange=${up(k)} />`;
    return html`<${Page} title="ตั้งค่า">
      <section className="grid gap-3"><h2 className="h2">ตัวคุณ</h2><div className="grid grid-cols-2 gap-2">${inp('height', 'ส่วนสูง', 'ซม.')}${inp('start', 'น้ำหนักเริ่ม', 'กก.')}${inp('goal', 'เป้าหมาย', 'กก.')}${inp('startDate', 'วันที่เริ่ม', '', 'date')}${inp('age', 'อายุ', 'ปี ไม่ใส่ก็ได้')}</div>${inp('note', 'เงื่อนไขสุขภาพที่อยากให้ AI รู้', '', 'text')}
        <h2 className="h2 mt-2">เวลากินและน้ำ</h2><div className="grid grid-cols-2 gap-2">${inp('winStart', 'เปิดครัว', '', 'time')}${inp('winEnd', 'ปิดครัว', '', 'time')}${inp('gapMeal', 'เว้นหลังมื้อใหญ่', 'ชม.')}${inp('gapSnack', 'เว้นหลังมื้อเล็ก', 'ชม.')}${inp('glasses', 'น้ำต่อวัน', 'แก้ว')}${inp('ml', 'ขนาดแก้ว', 'มล.')}${inp('gameMin', 'แบด 1 เกม', 'นาที')}</div><p className="sm">มื้อเล็กคือไม่ถึง 250 kcal เช่น เวย์ ระยะเว้นเป็นค่าตั้งต้นเพื่อคุมการกินจุบจิบ ไม่ใช่กฎทางการแพทย์</p><button className="btn pri" onClick=${save}>บันทึกการตั้งค่า</button><p className="sm">เป้าแคลอรีและสารอาหาร แก้ที่แท็บโค้ช AI</p></section>
      <section><h2 className="h2">วิตามินและอาหารเสริม</h2>${S.sups.map((s, i) => html`<${Row} key=${i} a=${s.n} b=${s.k ? `${s.k} kcal` : 'ไม่นับแคล'} del=${() => { const old = S.sups; Store.put('settings', { sups: old.filter((_, j) => j !== i) }); toast('ลบแล้ว', () => Store.put('settings', { sups: old })); }} />`)}
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2 mt-3"><${Field} l="ชื่อ" id="sn" value=${sn} onChange=${e => setSn(e.target.value)} /><${Num} l="kcal" id="sk" value=${sk} placeholder="0" onChange=${e => setSk(e.target.value)} /></div><button className="btn sec w-full mt-2" onClick=${() => { if (!sn.trim() || S.sups.some(s => L.norm(s.n) === L.norm(sn))) return toast('ใส่ชื่อที่ยังไม่มีในรายการ'); Store.put('settings', { sups: [...S.sups, { n: sn.trim(), k: num(sk) }] }); setSn(''); setSk(''); }}>เพิ่ม</button></section>
      ${own.length > 0 && html`<section><h2 className="h2">เมนูที่คุณเพิ่ม</h2>${own.map(([k, x]) => html`<${Row} key=${k} a=${x.n} b=${`${n0(x.k)} kcal`} del=${() => { Store.put('foods', { [k]: null }); toast('ลบแล้ว', () => Store.put('foods', { [k]: x })); }} />`)}</section>`}
      <section><h2 className="h2">ข้อมูล</h2><p className="mt-1">${st}</p><p className="sm">สำรองล่าสุด: ${S.backup ? thDate(S.backup) : 'ยังไม่เคย'}</p><button className="btn pri w-full mt-3" onClick=${drive}>สำรองไป Google Drive</button><p className="sm mt-1">เลือก Drive ในหน้าแชร์ จะได้ไฟล์ .json ไว้กู้คืน และ .csv ไว้เปิดใน Google Sheets</p><div className="grid grid-cols-2 gap-2 mt-3"><button className="btn sec" onClick=${exp}>Export JSON</button><button className="btn sec" onClick=${() => file.current.click()}>Import JSON</button></div><input ref=${file} id="importfile" type="file" accept=".json,application/json" className="hidden" onChange=${imp} /><p className="sm mt-2">ค่าอาหารในแอปเป็นค่าประมาณ แอปนี้ช่วยติดตาม ไม่แทนคำแนะนำของแพทย์</p></section>
    </${Page}>`;
  }

  /* ---------- เปิดครั้งแรก ---------- */
  function Setup() {
    const [v, setV] = useState({ height: '', start: '', goal: '', note: '' }), [err, setErr] = useState(''), file = useRef();
    const f = (k, l, u) => html`<${Num} l=${l} u=${u} id=${'i-' + k} value=${v[k]} onChange=${e => setV({ ...v, [k]: e.target.value })} />`;
    const go = () => { const h = num(v.height), s = num(v.start), g = num(v.goal); if (h < 120 || h > 230 || s < 40 || s > 250 || g < 40 || g >= s) return setErr('ใส่ให้ครบ และเป้าหมายต้องน้อยกว่าน้ำหนักตอนนี้'); if (g / (h / 100) ** 2 < 18.5) return setErr('เป้าหมายนี้ต่ำกว่าเกณฑ์น้ำหนักปกติ ตั้งให้สูงขึ้น'); Store.put('settings', { height: h, start: s, goal: g, note: v.note.trim(), startDate: ymd(new Date()) }); };
    const imp = async e => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; try { Store.import(await x.text()); if (Store.empty()) setErr('นำเข้าข้อมูลแล้ว เหลือใส่ตัวเลข 3 ช่องนี้'); } catch (er) { setErr('นำเข้าไม่ได้ ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอป'); } };
    return html`<${Page} title="สมุดลดน้ำหนัก"><section className="grid gap-3"><h2 className="h2">เริ่มจากตัวเลขจริงของคุณ</h2>${f('height', 'ส่วนสูง', 'ซม.')}${f('start', 'น้ำหนักตอนนี้', 'กก.')}${f('goal', 'เป้าหมาย', 'กก.')}<${Field} l="เงื่อนไขสุขภาพที่อยากให้ AI รู้ (ไม่ใส่ก็ได้)" id="i-note" value=${v.note} onChange=${e => setV({ ...v, note: e.target.value })} />
      ${err && html`<p role="alert" className="text-redt">${err}</p>`}<button className="btn pri" onClick=${go}>เริ่มใช้</button><button className="btn sec" onClick=${() => file.current.click()}>มีไฟล์สำรองอยู่แล้ว นำเข้า</button><input ref=${file} id="i-file" type="file" accept=".json,application/json" className="hidden" onChange=${imp} /><p className="sm">ข้อมูลอยู่ในเครื่องนี้เท่านั้น ไม่ส่งไปไหน บน iPhone ให้กดแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม" ก่อนเริ่มกรอก เพราะ Safari กับไอคอนเก็บข้อมูลแยกกัน</p></section></${Page}>`;
  }

  /* ---------- เวอร์ชันใหม่ ----------
     sw.js ตัวใหม่โหลดเสร็จแล้วจะรออยู่ แอปขึ้นแถบให้กดเอง ไม่รีเฟรชระหว่างที่กำลังกรอก */
  const Up = { reg: null, ready: false, busy: false, last: Date.now(), tell() {},
    see() { if (Up.reg.waiting && navigator.serviceWorker.controller) { Up.ready = true; Up.tell(); } },
    watch(reg) {
      Up.reg = reg; Up.see();
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => w.state === 'installed' && Up.see()); });
      /* บน iPhone แอปค้างอยู่ในเครื่องได้หลายวัน จึงเช็กทุกครั้งที่กลับมาเปิด ห่างกันอย่างน้อย 1 นาที */
      document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - Up.last > 6e4) { Up.last = Date.now(); reg.update().catch(() => {}); } });
    },
    apply() {
      if (Up.busy) return; Up.busy = true; Up.tell();
      const re = () => location.reload();
      navigator.serviceWorker.addEventListener('controllerchange', re, { once: true }); setTimeout(re, 5000);   // กันค้าง
      if (Up.reg.waiting) Up.reg.waiting.postMessage('skip'); else re();
    } };

  /* ---------- โครงแอป ---------- */
  function App() {
    const [, tick] = useReducer(x => x + 1, 0), [tab, setTab] = useDraft('tab', 'today'), [day, setDayRaw] = useState(null), [sheet, setSheet] = useState(null), [shout, setShout] = useState(null), [msg, setMsg] = useState(null), tm = useRef();
    useEffect(() => { Up.tell = tick; const u = Store.sub(tick), t = setInterval(tick, 20000), v = () => !document.hidden && tick(); document.addEventListener('visibilitychange', v); return () => { u(); clearInterval(t); document.removeEventListener('visibilitychange', v); }; }, []);
    const now = new Date(), today = ymd(now), view = day || today, setDay = d => setDayRaw(d === today ? null : d);
    const toast = (s, undo) => { clearTimeout(tm.current); setMsg({ s, undo }); tm.current = setTimeout(() => setMsg(null), undo ? 6000 : 3500); };
    const go = t => { setTab(t); scrollTo(0, 0); };
    const done = (s, undo, add) => { if (s) return toast(s, undo); const c = coachOf(view, new Date()); 
      /* ด่าเต็มจอเฉพาะเมื่อรายการที่เพิ่งกินมีส่วนทำให้เกินจริง */
      const guilty = c.m === 'bad' && add && add[c.why] >= { k: 50, s: 3, sf: 2 }[c.why];
      if (guilty) setShout(c); else toast(add && add.p >= 20 ? `โปรตีน +${n0(add.p)}g แบบนี้สิถึงจะใช่` : c.m === 'bad' ? 'บันทึกแล้ว รายการนี้ไม่ใช่ตัวปัญหา' : c.s); };
    if (Store.empty()) return html`<${Setup} />`;
    const T = [['today', 'วันนี้', 'today'], ['weigh', 'ชั่ง', 'scale'], ['labs', 'ผลเลือด', 'drop'], ['coach', 'โค้ช AI', 'chat'], ['set', 'ตั้งค่า', 'gear']];
    return html`<div style=${{ paddingBottom: `calc(${Up.ready ? 234 : 170}px + env(safe-area-inset-bottom))` }}>
      ${tab === 'today' ? html`<${Today} day=${view} setDay=${setDay} now=${now} open=${setSheet} toast=${toast} />` : tab === 'weigh' ? html`<${Weigh} now=${now} toast=${toast} />` : tab === 'labs' ? html`<${Labs} now=${now} toast=${toast} />` : tab === 'coach' ? html`<${Coach} now=${now} toast=${toast} />` : html`<${Settings} toast=${toast} />`}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-bg border-t border-line" style=${{ paddingBottom: 'env(safe-area-inset-bottom)' }}><div className="max-w-xl mx-auto">
        ${Up.ready && html`<div role="status" className="flex items-center gap-2 bg-yel text-[#101a35] pl-4 pr-2 py-2"><span className="flex-1 font-semibold">มีเวอร์ชันใหม่</span><button className="btn bg-[#101a35] text-white" disabled=${Up.busy} onClick=${Up.apply}>${Up.busy ? 'กำลังโหลด…' : 'โหลดใหม่'}</button><button className="btn !px-3" aria-label="ไว้ทีหลัง" onClick=${() => { Up.ready = false; tick(); }}><${I} n="x" /></button></div>`}
        ${tab === 'today' && html`<div className="px-4 pt-2"><button className="btn w-full bg-red text-white text-[18px] !min-h-14" onClick=${() => setSheet({})}><${I} n="plus" />บันทึกอาหาร</button></div>`}
        <nav aria-label="เมนูหลัก" className="grid grid-cols-5">${T.map(([k, l, ic]) => html`<button key=${k} aria-current=${tab === k ? 'page' : undefined} className=${'min-h-15 grid justify-items-center content-center text-[13px] cursor-pointer ' + (tab === k ? 'text-link font-bold' : 'text-mute')} onClick=${() => go(k)}><${I} n=${ic} />${l}</button>`)}</nav></div></div>
      ${sheet && html`<${LogSheet} key=${sheet.edit ? sheet.edit.key : 'new'} day=${view} now=${now} edit=${sheet.edit} close=${() => setSheet(null)} done=${done} />`}
      ${shout && html`<div role="alertdialog" aria-modal="true" aria-label="โค้ชดุ" className="fixed inset-0 z-50 bg-red text-white flex flex-col justify-end px-6" style=${{ paddingBottom: 'calc(28px + env(safe-area-inset-bottom))' }}><div className="max-w-xl w-full mx-auto"><${I} n="whistle" s=${110} /><p className="text-[40px] font-bold leading-[1.2] mt-6">${shout.s}</p><p className="text-[19px] mt-4">${shout.d}</p><button autoFocus className="btn bg-white text-[#b92013] w-full mt-8 !min-h-14 text-[18px]" onClick=${() => setShout(null)}>รับทราบโค้ช</button></div></div>`}
      ${msg && html`<div role="status" className="fixed inset-x-4 z-50 max-w-lg mx-auto bg-ink text-bg rounded-xl px-4 min-h-12 flex items-center justify-between gap-3 py-2" style=${{ bottom: `calc(${Up.ready ? 214 : 150}px + env(safe-area-inset-bottom))` }}><span>${msg.s}</span>${msg.undo && html`<button className="font-bold underline min-h-11 px-2 cursor-pointer" onClick=${() => { msg.undo(); setMsg(null); }}>เลิกทำ</button>`}</div>`}
    </div>`;
  }

  window.APP_OK = true;
  ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
  /* ทำงานออฟไลน์ + ขอให้เบราว์เซอร์ไม่ลบข้อมูลเอง */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(Up.watch).catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
