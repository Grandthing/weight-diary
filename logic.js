/* logic.js — สูตรคำนวณทั้งหมด ไม่ยุ่งกับหน้าจอ จึงทดสอบแยกได้ */
(function (root) {
  'use strict';

  /* ---------- ฐานข้อมูลอาหาร (ค่าประมาณต่อ 1 หน่วย) ----------
     ชื่อ | ชื่อเรียกอื่น | หน่วย | kcal, โปรตีน, คาร์บ, ไขมัน, ไขมันอิ่มตัว, น้ำตาล */
  const RAW = `
ข้าวกะเพราไก่ไข่ดาว|กะเพราไก่ไข่ดาว|จาน|630,33,70,24,6,5
ข้าวกะเพราไก่|กะเพราไก่,ผัดกะเพราไก่|จาน|520,27,70,15,3.5,5
ข้าวกะเพราหมูสับไข่ดาว|กะเพราหมูไข่ดาว,กะเพราหมูสับไข่ดาว,กะเพราไข่ดาว|จาน|700,30,70,33,10,5
ข้าวกะเพราหมูสับ|กะเพราหมู,กะเพราหมูสับ,กะเพรา|จาน|590,24,70,24,8,5
ข้าวมันไก่ต้ม|ข้าวมันไก่|จาน|600,25,75,22,7,3
ข้าวมันไก่ทอด||จาน|700,27,82,29,8.5,4
ข้าวขาหมู|ขาหมู|จาน|680,30,75,29,10,9
ข้าวหมูแดง|หมูแดง|จาน|560,25,85,13,4,15
ข้าวผัดหมู|ข้าวผัด|จาน|600,20,80,22,5,4
ข้าวผัดกุ้ง||จาน|560,22,78,18,3.5,3
ข้าวไข่เจียว||จาน|550,18,58,27,6,1
ผัดไทยกุ้งสด|ผัดไทย,ผัดไทยกุ้ง|จาน|580,22,75,21,4,16
ผัดซีอิ๊วหมู|ผัดซีอิ๊ว,ผัดซีอิ้ว|จาน|640,24,78,26,6,10
ราดหน้าหมู|ราดหน้า|จาน|480,22,68,13,3,7
ก๋วยเตี๋ยวน้ำใสหมู|ก๋วยเตี๋ยว,ก๋วยเตี๋ยวหมู,เส้นเล็กน้ำใส|ชาม|350,20,48,9,3,4
ก๋วยเตี๋ยวเรือ||ชาม|380,22,46,12,4.5,7
ก๋วยเตี๋ยวต้มยำ|เส้นเล็กต้มยำ|ชาม|430,21,55,14,4,13
บะหมี่หมูแดงแห้ง|บะหมี่แห้ง,บะหมี่|ชาม|480,23,62,15,4.5,9
เกาเหลา||ชาม|220,22,10,10,3.5,3
สุกี้น้ำไก่|สุกี้น้ำ,สุกี้|ชาม|320,26,38,7,1.8,10
สุกี้แห้งทะเล|สุกี้แห้ง|จาน|420,26,44,15,3,11
โจ๊กหมูใส่ไข่|โจ๊ก,โจ๊กหมู|ชาม|300,18,34,10,3.2,1
ข้าวต้มปลา|ข้าวต้ม|ชาม|275,22,35,5,1,1
ต้มยำกุ้งน้ำใส|ต้มยำกุ้ง,ต้มยำน้ำใส|ถ้วย|120,17,7,3,0.6,4
ต้มยำกุ้งน้ำข้น|ต้มยำน้ำข้น|ถ้วย|220,18,10,12,5,6
ต้มข่าไก่|ต้มข่า|ถ้วย|300,20,10,20,15,6
แกงเขียวหวานไก่|แกงเขียวหวาน|ถ้วย|320,20,11,22,15,7
แกงส้ม||ถ้วย|150,16,13,4,0.8,8
แกงจืดเต้าหู้หมูสับ|แกงจืด|ถ้วย|160,15,6,8.5,2.5,2
พะแนงหมู|พะแนง|ถ้วย|380,24,12,26,14,8
ส้มตำไทย|ส้มตำ,ตำไทย|จาน|150,5,24,4,0.6,16
ส้มตำปูปลาร้า|ตำปูปลาร้า,ตำลาว|จาน|100,6,17,1,0.2,9
ไก่ย่าง|สะโพกไก่ย่าง|ชิ้น|250,27,3,14,4,2
คอหมูย่าง||100 กรัม|330,19,4,26.5,9.5,3
ลาบหมู|ลาบ|จาน|230,23,8,12,4,2
ลาบไก่||จาน|180,25,8,5,1.3,2
น้ำตกหมู|น้ำตก|จาน|260,24,8,14.5,5,3
หมูปิ้ง||ไม้|120,8,5,7.5,2.7,4
ไก่ทอด||ชิ้น|280,20,9,18,4.7,0
หมูกระทะบุฟเฟต์|หมูกระทะ,ชาบู,บุฟเฟต์,ปิ้งย่าง|มื้อ|1100,60,60,69,25,20
ผัดผักรวม|ผัดผัก|จาน|160,4,13,10,1.6,5
ผัดผักบุ้งไฟแดง|ผัดผักบุ้ง,ผักบุ้ง|จาน|180,4,10,14,2.2,4
ปลานึ่งมะนาว|ปลานึ่ง|จาน|200,32,7,5,1.3,4
ข้าวสวย 1 จาน|ข้าวสวย,ข้าวเปล่า|จาน|255,5,57,0.6,0.2,0
ข้าวสวย 1 ทัพพี|ข้าวทัพพี|ทัพพี|80,1.5,18,0.1,0,0
ข้าวกล้อง|ข้าวไรซ์เบอร์รี่|จาน|240,5.5,50,2,0.4,0.5
ข้าวเหนียว||ห่อ|170,3.5,37,0.5,0.1,0
ไข่ต้ม||ฟอง|75,6.5,0.5,5,1.6,0.3
ไข่ดาว||ฟอง|110,6.5,0.5,9,2.2,0.3
ไข่เจียว||จาน|290,13,2,25.5,5.5,1
อกไก่ต้ม/ย่าง|อกไก่,อกไก่ต้ม,อกไก่ย่าง,อกไก่นุ่ม|100 กรัม|160,31,0,3.6,1,0
แซลมอนย่าง|แซลมอน,ปลาแซลมอน|100 กรัม|210,22,0,13.5,3,0
ทูน่ากระป๋องในน้ำแร่|ทูน่า|กระป๋อง|110,25,0,1,0.3,0
สลัดอกไก่น้ำใส|สลัดอกไก่,สลัดไก่|จาน|280,30,17,10,1.8,8
สลัดผักน้ำใส|สลัด,สลัดผัก|จาน|120,3,14,6,0.9,7
เวย์โปรตีน|เวย์,whey,whey protein,โปรตีนเชค|สกู๊ป|120,24,3,1.5,1,1.5
กรีกโยเกิร์ตรสธรรมชาติ|กรีกโยเกิร์ต,โยเกิร์ต|100 กรัม|97,9,4,5,3,4
ข้าวโอ๊ต|โอ๊ต,โอ๊ตมีล|40 กรัม|155,5,27,3,0.5,0.5
ขนมปังโฮลวีต|ขนมปัง|แผ่น|80,4,14,1,0.2,1.5
อัลมอนด์|ถั่วอัลมอนด์,ถั่ว|กำ|170,6,6,14,1.1,1
กล้วยหอม|กล้วย|ลูก|115,1.3,27,0.4,0.1,14
แอปเปิล|แอปเปิ้ล|ลูก|95,0.5,24,0.3,0.1,18
ฝรั่ง||ครึ่งลูก|70,2.5,14,1,0.3,9
นมจืด|นม|กล่อง|130,6.5,10,7,4.5,10
นมถั่วเหลืองไม่หวาน|นมถั่วเหลือง|กล่อง|100,7,6,5,0.8,2
กาแฟดำ|อเมริกาโน่,อเมริกาโน|แก้ว|5,0,1,0,0,0
ลาเต้ไม่หวาน|ลาเต้|แก้ว|130,7,11,6.5,4,10
กาแฟเย็นหวาน|กาแฟเย็น,เอสเย็น|แก้ว|300,4,45,11.5,8,38
ชาเย็น|ชาไทย,ชานม|แก้ว|330,4,50,13,9,42
ชานมไข่มุก|ไข่มุก|แก้ว|420,4,76,11,8,45
น้ำอัดลม|โค้ก,เป๊ปซี่,โคล่า|กระป๋อง|140,0,35,0,0,35
น้ำอัดลมไม่มีน้ำตาล|โค้กซีโร่,ซีโร่,zero,โค้กไม่มีน้ำตาล,เป๊ปซี่ไม่มีน้ำตาล,โค้กไม่หวาน,โค้ก 0,เป๊ปซี่แม็กซ์,น้ำอัดลมซีโร่,น้ำอัดลมไม่หวาน,น้ำอัดลมไม่มีน้ำตาน|กระป๋อง|0,0,0,0,0,0
เครื่องดื่มเกลือแร่|เกลือแร่|ขวด|70,0,17,0,0,15
น้ำส้มคั้น|น้ำส้ม|แก้ว|110,1.5,26,0.2,0,21
เบียร์||กระป๋อง|140,1,11,0,0,0
บะหมี่กึ่งสำเร็จรูป|มาม่า|ห่อ|280,6,38,12,6,3
พิซซ่า||ชิ้น|280,12,33,11,5,4
แฮมเบอร์เกอร์|เบอร์เกอร์|ชิ้น|500,25,42,25.5,10,9
เฟรนช์ฟรายส์|เฟรนช์ฟราย|ถุงกลาง|340,4,43,17,2.5,0
ข้าวเหนียวมะม่วง||จาน|550,8,98,14,11,48
ไบโอวิต ซอย เบอร์รี่|ไบโอวิต,ไบโอวิทซอย,biovitt,biovitt soy,ซอยโปรตีน,โปรตีนถั่วเหลือง,soy protein,soy whey protein,soy whey,soy isolate protein,ซอยเวย์,ซอยเวย์โปรตีน,เวย์ซอย,เวย์ถั่วเหลือง,soy|ช้อนตวง|150,30,8,0,0,0
ถั่วรวม|ถั่วรวมมิตร,ถั่วผสม,ถั่วรวมอบ,มิกซ์นัท,mixed nuts,mixed nut,nuts|กำมือ|180,5,8,15,2,1
เนื้อย่าง|เนื้อวัวย่าง,สเต็กเนื้อ,สเต๊กเนื้อ,เนื้อสเต็ก,grilled beef,beef steak|100 กรัม|235,27,0,14,5.5,0`;

  const FOODS = RAW.trim().split('\n').map((l, i) => {
    const [n, a, unit, nums] = l.split('|');
    const [k, p, c, f, sf, s] = nums.split(',').map(Number);
    return { id: 'b' + i, n, a: a ? a.split(',') : [], unit, k, p, c, f, sf, s };
  });

  /* ---------- วันที่ (ใช้เวลาท้องถิ่นเสมอ) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const at = (day, t) => { const [y, m, d] = day.split('-').map(Number), [h, mi] = t.split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
  const addDays = (day, n) => { const d = at(day, '12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const monday = day => addDays(day, -((at(day, '12:00').getDay() + 6) % 7));
  const dayDiff = (a, b) => Math.round((at(b, '12:00') - at(a, '12:00')) / 864e5);
  const H = 36e5;

  /* ---------- ค้นหาเมนู + แยกประโยคที่พูด ---------- */
  const norm = s => s.toLowerCase().replace(/[๐-๙]/g, c => '๐๑๒๓๔๕๖๗๘๙'.indexOf(c))
    .replace(/กระเพรา|กะเพา|กระเพา/g, 'กะเพรา').replace(/[\s()./-]/g, '');
  const grams = s => { const g = new Set(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };
  function score(q, food) {
    let best = 0;
    for (const raw of [food.n, ...(food.a || [])]) {
      const n = norm(raw); if (!n) continue;
      let v;
      if (n === q) v = 200;
      else if (q.includes(n)) v = 100 + n.length;
      else if (n.includes(q)) v = 60 + 40 * q.length / n.length;
      else { const A = grams(q), B = grams(n); let c = 0; A.forEach(g => B.has(g) && c++); v = 90 * 2 * c / ((A.size + B.size) || 1); if (v < 45) v = 0; }
      if (v > best) best = v;
    }
    return best;
  }
  function search(text, foods, limit = 8) {
    const q = norm(text); if (!q) return [];
    return foods.map(f => ({ f, v: score(q, f) })).filter(x => x.v > 0)
      .sort((a, b) => b.v - a.v || a.f.n.length - b.f.n.length).slice(0, limit).map(x => x.f);
  }
  const WORDS = { 'ครึ่ง': 0.5, 'หนึ่ง': 1, 'สอง': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6 };
  const UNITS = 'ช้อนตวง|ช้อน|จาน|ชาม|ถ้วย|แก้ว|ฟอง|ชิ้น|ไม้|ลูก|กล่อง|กระป๋อง|ห่อ|ขวด|แผ่น|ทัพพี|สกู๊ป|กำมือ|กำ|ที่|อัน|ถุง|มื้อ';
  /* น้ำหนักที่พิมพ์ -> กรัม รับ กรัม g ก. ขีด กิโล กก. kg และ "2 ขีดครึ่ง" แต่ไม่รับ "กิโลแคล" */
  const WEIGHT = new RegExp(`(\\d+(?:\\.\\d+)?|${Object.keys(WORDS).join('|')})\\s*(กิโลกรัม|กิโล(?!แคล|จูล)|ขีด|กรัม|(?:กก\\.?|ก\\.|kg|grams?|g)(?![a-z\\u0E00-\\u0E7F]))(\\s*ครึ่ง)?`, 'i');
  const perUnit = u => /^(?:กิโล|กก|kg)/i.test(u) ? 1000 : u === 'ขีด' ? 100 : 1;
  /* เมนูที่หน่วยเป็นกรัม เช่น "100 กรัม" คืน 100 เมนูที่นับเป็นจานหรือชิ้นคืน 0 */
  const unitGrams = food => { const m = /^(\d+(?:\.\d+)?)\s*(?:กรัม|g)$/i.exec((food && food.unit) || ''); return m ? +m[1] : 0; };
  /* จำนวนหน่วยของเมนูที่เลือก ต้องคิดใหม่ทุกครั้งที่เปลี่ยนเมนู เพราะแต่ละเมนูหน่วยไม่เท่ากัน */
  const qtyOf = (seg, food) => { if (!seg) return 1; const u = unitGrams(food); return seg.g && u ? Math.max(0.01, Math.round(seg.g / u * 100) / 100) : seg.count || 1; };
  /* พิมพ์มาเป็นกรัมอย่างเดียว แต่เมนูไม่ได้นับเป็นกรัม ต้องให้ผู้ใช้ใส่จำนวนเอง */
  const cantWeigh = (seg, food) => !!(seg && seg.g && !seg.count && food && food.unit && !unitGrams(food));
  /* "ไข่ต้ม 2 ฟอง กับ ชาเย็น 35 บาท" -> 2 รายการ พร้อมจำนวนและราคา */
  function parseFood(text, foods) {
    const t = text.replace(/[๐-๙]/g, c => '๐๑๒๓๔๕๖๗๘๙'.indexOf(c));
    return t.split(/\s*(?:,|\+|\n|แล้วก็|และ|กับ(?!ข้าว))\s*/).map(x => x.trim()).filter(Boolean).map(seg => {
      let price = null, count = null, g = 0, s = seg;
      s = s.replace(/(?:ราคา\s*)?(\d+(?:\.\d+)?)\s*(?:บาท|฿)/, (_, n) => { price = +n; return ' '; });
      const w = s.match(WEIGHT);
      if (w) { g = ((WORDS[w[1]] || +w[1]) + (w[3] ? 0.5 : 0)) * perUnit(w[2]); s = s.replace(w[0], ' '); }
      const m = s.match(new RegExp(`(\\d+(?:\\.\\d+)?|${Object.keys(WORDS).join('|')})\\s*(?:${UNITS})`));
      if (m) { count = WORDS[m[1]] || +m[1] || 1; s = s.replace(m[0], ' '); }
      else { const e = s.match(/\s(\d+(?:\.\d+)?)\s*$/); if (e && +e[1] <= 10) { count = +e[1] || 1; s = s.replace(e[0], ' '); } }
      s = s.replace(/^(?:ผม|วันนี้|เพิ่ง|กิน|ทาน|ดื่ม|ได้|\s)+/, '').trim();
      const hits = search(s, foods);
      const r = { text: s || seg, g, count, price, food: hits[0] || null, hits };
      return { ...r, qty: qtyOf(r, r.food) };
    });
  }

  /* ---------- ผลรวม ---------- */
  const KEYS = ['k', 'p', 'c', 'f', 'sf', 's'];
  function total(entries, sups) {
    const o = { k: 0, p: 0, c: 0, f: 0, sf: 0, s: 0, pr: 0 };
    for (const e of entries) { for (const x of KEYS) o[x] += (+e[x] || 0) * (+e.q || 0); o.pr += +e.pr || 0; }
    for (const s of sups || []) o.k += +s.k || 0;
    return o;
  }

  /* ---------- กินได้อีกทีเมื่อไร ----------
     meals: [{time:Date, kcal}] ของเมื่อวาน+วันนี้
     cfg: {start:'10:00', end:'23:00', mode:'window'|'168', gapMeal, gapSnack}, late = วันตีแบด */
  function nextMeal(now, meals, cfg, late) {
    const day = ymd(now), list = meals.filter(m => m.kcal >= 20 && m.time <= now).sort((a, b) => a.time - b.time);
    const last = list[list.length - 1] || null;
    let gap = 0;
    if (last) {
      const sum = list.filter(m => last.time - m.time <= H).reduce((a, m) => a + m.kcal, 0);
      gap = sum < 250 || late ? cfg.gapSnack : cfg.gapMeal;   // มื้อเล็กหรือวันตีแบด เว้นสั้นกว่า
    }
    const openOf = (d, prev) => {
      let o = at(d, cfg.start);
      if (cfg.mode === '168' && prev) o = new Date(Math.max(o, +prev.time + 16 * H));
      return o;
    };
    const mine = list.filter(m => ymd(m.time) === day);
    const before = list.filter(m => ymd(m.time) < day);
    const open = openOf(day, before[before.length - 1]);
    let close = late ? at(addDays(day, 1), '00:00') : at(day, cfg.end);
    if (cfg.mode === '168' && mine.length) close = new Date(Math.min(close, +mine[0].time + 8 * H));
    const ready = last ? new Date(+last.time + gap * H) : new Date(0);
    let next = new Date(Math.max(open, ready));
    if (next >= close || now >= close) next = openOf(addDays(day, 1), last);
    return { next, can: now >= next, open, close, last, gap, fast: last ? (now - last.time) / H : null, tomorrow: ymd(next) !== day };
  }
  /* น้ำเปล่าดื่มได้ตลอด ฟังก์ชันนี้แค่กระจายแก้วที่เหลือให้ทัน 23:00 */
  function nextWater(now, times, goal) {
    const left = goal - times.length;
    if (left <= 0) return { done: true, left: 0 };
    if (!times.length) return { next: now, now: true, left };
    const end = at(ymd(now), '23:00'), last = new Date(Math.max(...times));
    const gap = Math.min(2 * H, Math.max(0.75 * H, (end - last) / left));
    const next = new Date(+last + gap);
    return { next, now: now >= next, left };
  }

  /* ---------- เวลากิน ----------
     agoTime: เวลาเมื่อ n นาทีก่อน คืน null ถ้าข้ามไปเมื่อวาน เพราะต้องไปบันทึกที่วันนั้น
     timing: สรุปเวลากินหลายวัน days: [{date, late, entries:[{t,k,q}]}] ผลลัพธ์เป็นนาทีนับจากเที่ยงคืน
     ไม่นับรายการต่ำกว่า 20 kcal (เกณฑ์เดียวกับ nextMeal) และของที่กินก่อนตี 4 นับเป็นคืนของวันก่อน */
  const agoTime = (now, mins) => { const d = new Date(now - mins * 6e4); return ymd(d) === ymd(now) ? hm(d) : null; };
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const clock = m => `${pad(Math.floor(m / 60) % 24)}:${pad(Math.round(m) % 60)}`;
  function timing(days, cfg) {
    const by = {}, late = {};
    for (const d of days) {
      late[d.date] = d.late;
      for (const e of d.entries) {
        if (e.k * e.q < 20) continue;
        const m = mins(e.t), night = m < 240, k = night ? addDays(d.date, -1) : d.date;
        (by[k] = by[k] || new Set()).add(night ? m + 1440 : m);
      }
    }
    const rows = Object.keys(by).sort().map(date => {
      const ts = [...by[date]].sort((a, b) => a - b), first = ts[0], last = ts[ts.length - 1], open = mins(cfg.start);
      let close = late[date] ? 1440 : mins(cfg.end);
      if (cfg.mode === '168') close = Math.min(close, first + 480);
      return { date, first, last, n: ts.length, out: ts.filter(t => t < open || t > close).length };
    });
    if (!rows.length) return null;
    const avg = (l, f) => Math.round(l.reduce((a, r) => a + f(r), 0) / l.length), multi = rows.filter(r => r.n > 1);
    return { days: rows.length, first: avg(rows, r => r.first), last: avg(rows, r => r.last), span: multi.length ? avg(multi, r => r.last - r.first) : null, out: rows.reduce((a, r) => a + r.out, 0), rows };
  }

  /* ---------- น้ำหนักรายสัปดาห์ ---------- */
  function weeks(weights) {
    const m = {};
    for (const [d, kg] of Object.entries(weights)) (m[monday(d)] = m[monday(d)] || []).push(+kg);
    return Object.keys(m).sort().map(w => ({ w, n: m[w].length, avg: m[w].reduce((a, b) => a + b, 0) / m[w].length }));
  }
  const band = r => r > 0.8 ? 'fast' : r > 0.7 ? 'edge' : r >= 0.4 ? 'good' : r >= 0.2 ? 'slow' : 'stall';
  const r2 = x => Math.round(x * 100) / 100;
  function review(weights, calories) {
    const ws = weeks(weights), n = ws.length;
    if (!n) return { kind: 'none', delta: 0, title: 'ยังไม่มีน้ำหนัก', text: 'ชั่งตอนเช้า หลังเข้าห้องน้ำ ก่อนกินหรือดื่ม' };
    const cur = ws[n - 1];
    if (n === 1) return { kind: 'first', cur, delta: 0, title: 'สัปดาห์แรก: เก็บฐาน', text: 'สัปดาห์หน้าจะเริ่มเทียบได้ ชั่งให้ครบ 3 เช้า' };
    const rate = i => r2((ws[i - 1].avg - ws[i].avg) / (dayDiff(ws[i - 1].w, ws[i].w) / 7));
    const r = rate(n - 1), k = band(r), prevK = n > 2 ? band(rate(n - 2)) : null;
    const twice = prevK === k, enough = cur.n >= 2;
    const o = { kind: k, cur, prev: ws[n - 2], rate: r, delta: 0, weekKey: cur.w };
    const wait = !enough ? ' ชั่งสัปดาห์นี้ยังไม่ถึง 2 ครั้ง ตัวเลขยังเชื่อไม่ได้' : !twice ? ' ยังไม่ปรับแคลตอนนี้ ถ้าสัปดาห์หน้ายังเป็นแบบนี้ค่อยปรับ' : '';
    if (k === 'fast') Object.assign(o, { title: 'ลดเร็วไป', text: 'ลดเร็วกว่า 0.8 กก./สัปดาห์ เสี่ยงเสียกล้ามเนื้อ เกณฑ์แนะนำเพิ่ม 100 kcal' + (wait ? '.' + wait : ''), delta: wait ? 0 : 100,
      items: ['เพิ่มแคลอรี 100 kcal ต่อวันจากคาร์บ', 'โปรตีนให้ถึงเป้าทุกวัน', 'เล่นเวทอย่างน้อยสัปดาห์ละ 2 ครั้ง'] });
    else if (k === 'edge') Object.assign(o, { title: 'เร็วอยู่ขอบบน', text: 'ลด 0.7–0.8 กก. ยังรับได้ คงเป้าเดิม ดูต่ออีกสัปดาห์', items: ['คงเป้าเดิม', 'โปรตีนให้ถึงเป้าทุกวัน'] });
    else if (k === 'good') Object.assign(o, { title: 'มาถูกทางแล้ว', text: 'ลดอยู่ในช่วง 0.4–0.7 กก./สัปดาห์ คงเป้าเดิม อย่าซนไปแก้ของที่ทำงานดีอยู่', items: ['คงเป้าเดิม ทำซ้ำสัปดาห์ที่แล้ว', 'น้ำตาลและไขมันอิ่มตัวอยู่ใต้เส้น'] });
    else if (k === 'slow') Object.assign(o, { title: 'ช้ากว่าเป้านิดหน่อย', text: 'ลด 0.2–0.4 กก. ยังไม่ต้องลดแคล เช็กก่อนว่าบันทึกครบทุกคำไหม', items: ['บันทึกให้ครบทุกคำ รวมเครื่องดื่มและน้ำจิ้ม', 'เดินเพิ่มวันละ 15 นาที'] });
    else {
      const cut = calories - 125 >= 1500 ? -125 : Math.min(0, 1500 - calories);
      Object.assign(o, { title: r < 0 ? 'น้ำหนักขึ้น' : 'น้ำหนักนิ่ง', text: 'เกณฑ์แนะนำลด 100–150 kcal หรือเพิ่มกิจกรรม และเช็กน้ำตาลกับไขมันอิ่มตัวย้อนหลัง 7 วัน' + (wait ? '.' + wait : cut ? '' : '. แคลต่ำพอแล้ว ให้เพิ่มกิจกรรมแทน'), delta: wait ? 0 : cut,
        items: [cut ? `ลดแคลอรี ${-cut} kcal ต่อวันจากคาร์บ` : 'เพิ่มกิจกรรมแทนการลดแคล', 'งดเครื่องดื่มหวานทั้งสัปดาห์', 'เช็กน้ำตาลและไขมันอิ่มตัวทุกวัน'] });
    }
    return o;
  }

  /* ---------- ดึง JSON จากคำตอบ AI ----------
     ไล่หา { ... } ที่วงเล็บครบทุกก้อน ซ่อมรูปแบบที่ AI ชอบพลาด แล้วเลือกก้อนที่มีคีย์ตรงมากที่สุด */
  function chunks(t) {
    const out = [];
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== '{') continue;
      let d = 0, str = false, esc = false;
      for (let j = i; j < t.length; j++) {
        const c = t[j];
        if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
        if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && --d === 0) { out.push(t.slice(i, j + 1)); break; }
      }
    }
    return out;
  }
  function loose(s) {
    const tries = [s,
      s.replace(/^\s*\/\/.*$/gm, '').replace(/([,\[{]\s*)\/\/.*$/gm, '$1').replace(/,\s*([}\]])/g, '$1'),
    ];
    tries.push(tries[1].replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/(:\s*|[\[,]\s*)'([^']*)'/g, '$1"$2"').replace(/'(\w+)'\s*:/g, '"$1":'));
    for (const x of tries) { try { return JSON.parse(x); } catch (e) { /* ลองแบบถัดไป */ } }
    return null;
  }
  const ALIAS = {
    calories: ['calories', 'calorie', 'kcal', 'cal', 'แคลอรี', 'แคลอรี่'], protein: ['protein', 'proteins', 'protein_g', 'โปรตีน'],
    carbs: ['carbs', 'carb', 'carbohydrate', 'carbohydrates', 'carbs_g', 'คาร์บ'], fat: ['fat', 'fats', 'fat_g', 'ไขมัน'],
    satfat: ['satfat', 'sat_fat', 'saturated_fat', 'ไขมันอิ่มตัว'], sugar: ['sugar', 'sugars', 'น้ำตาล'],
    advice_title: ['advice_title', 'title'], action_items: ['action_items', 'actions', 'items'],
  };
  const LIMIT = { calories: [1200, 4500], protein: [30, 350], carbs: [20, 600], fat: [15, 250], satfat: [3, 60], sugar: [3, 120] };
  const toNum = v => { if (typeof v === 'number') return v; const m = String(v == null ? '' : v).replace(/,(?=\d{3})/g, '').match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : NaN; };
  function parsePlan(text) {
    const t = String(text || '').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');
    let best = null, bestN = 0;
    for (const c of chunks(t)) {
      const o = loose(c); if (!o || typeof o !== 'object') continue;
      const low = {}; for (const k of Object.keys(o)) low[k.toLowerCase().trim()] = o[k];
      const r = {};
      for (const k in ALIAS) { const a = ALIAS[k].find(x => low[x] != null); if (a) r[k] = low[a]; }
      const n = Object.keys(r).filter(k => k in LIMIT).length * 2 + ('advice_title' in r) + ('action_items' in r);
      if (n >= bestN && n >= 2) { best = r; bestN = n; }           // เท่ากันให้เอาก้อนหลัง
    }
    if (!best) return { ok: false, error: 'ไม่เจอ JSON ในข้อความ กรอกตัวเลขเองด้านล่างได้เลย' };
    const plan = {}, warn = [];
    for (const k in LIMIT) {
      if (best[k] == null) continue;
      const v = toNum(best[k]);
      if (v >= LIMIT[k][0] && v <= LIMIT[k][1]) plan[k] = Math.round(v);
      else warn.push(`ค่า ${k} (${best[k]}) ผิดปกติ เลยไม่ใช้`);
    }
    if (best.advice_title) plan.advice_title = String(best.advice_title).slice(0, 120);
    let it = best.action_items;
    if (typeof it === 'string') it = it.split(/\n|;/);
    if (Array.isArray(it)) plan.action_items = it.map(x => String(x && typeof x === 'object' ? x.text || x.title || '' : x).replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim()).filter(Boolean).slice(0, 8);
    return { ok: true, plan, warn };
  }
  const planWarn = p => {
    const w = [], m = p.protein * 4 + p.carbs * 4 + p.fat * 9;
    if (p.calories < 1500) w.push('ต่ำกว่า 1,500 kcal ต่อวัน ควรคุยกับแพทย์หรือนักกำหนดอาหารก่อน');
    if (Math.abs(m - p.calories) > p.calories * 0.1) w.push(`สารอาหารรวมกันได้ ${Math.round(m)} kcal ไม่ตรงกับเป้า ${p.calories}`);
    return w;
  };

  /* ---------- โค้ช: ชมหรือด่าจากตัวเลขจริง ----------
     ด่าที่พฤติกรรม ไม่ด่ารูปร่าง และไม่สั่งให้อดชดเชย */
  const n0 = x => Math.round(x).toLocaleString('en-US');
  function coach(x) {
    const { t, g, hour, entries, seed = 0, isToday, streak = 0 } = x;
    const pick = a => a[Math.abs(seed) % a.length];
    const over = t.k - g.calories, top = f => entries.slice().sort((a, b) => b[f] * b.q - a[f] * a.q)[0];
    if (!entries.length) return !isToday ? { m: 'mid', s: 'วันนี้ไม่มีบันทึก', d: 'วันที่ไม่จดคือวันที่หลอกตัวเองง่ายที่สุด' }
      : hour >= 14 ? { m: 'bad', s: 'บ่ายแล้ว สมุดยังว่าง', d: 'ไม่ได้กินจริง หรือกินแล้วเงียบ? จดเดี๋ยวนี้' }
      : { m: 'mid', s: 'เริ่มวันใหม่ กินอะไร จดทันที', d: `วันนี้มีให้ใช้ ${n0(g.calories)} kcal` };
    if (over > g.calories * 0.15) { const e = top('k'); return { why: 'k', m: 'bad', s: pick([`เกินไป ${n0(over)} kcal นี่มื้ออาหารหรืองานเลี้ยง?`, `${n0(over)} kcal ที่เกินมา ไม่มีใครบังคับป้อนนะ`, `เกิน ${n0(over)} kcal แผนมีไว้ทำ ไม่ได้มีไว้ดู`]), d: `ตัวหนักสุดคือ${e.n} ${n0(e.k * e.q)} kcal พรุ่งนี้กลับมาตามแผนปกติ ห้ามอดชดเชย` }; }
    if (over > g.calories * 0.03) return { why: 'k', m: 'bad', s: pick([`เกิน ${n0(over)} kcal คำสุดท้ายนั่นจำเป็นไหม?`, `ล้ำเส้นไป ${n0(over)} kcal โค้ชเห็นนะ`]), d: 'พอแค่นี้สำหรับวันนี้ ดื่มน้ำแล้วไปทำอย่างอื่น' };
    if (t.s > g.sugar) { const e = top('s'); return { why: 's', m: 'bad', s: `น้ำตาล ${n0(t.s)}g ทะลุเพดาน ${g.sugar}g แล้ว`, d: `ตัวการคือ${e.n} อยากเห็นผลแต่ยังดื่มกินหวานอยู่ เลือกเอาสักอย่าง` }; }
    if (t.sf > g.satfat) { const e = top('sf'); return { why: 'sf', m: 'bad', s: `ไขมันอิ่มตัว ${n0(t.sf)}g เกิน ${g.satfat}g`, d: `มาจาก${e.n}เยอะสุด ตั้งใจดีอย่างเดียวไม่ช่วยนะ มื้อต่อไปเลือกปลาหรืออกไก่` }; }
    if ((hour >= 21 || !isToday) && t.k < g.calories * 0.6) return { m: 'mid', s: 'กินน้อยไป หรือจดไม่ครบ?', d: `เพิ่งได้ ${n0(t.k)} kcal อดหนักไม่ใช่วินัย เดี๋ยวก็หลุด กินให้ถึงแผน` };
    if ((hour >= 18 || !isToday) && t.p < g.protein * 0.7) return { m: 'mid', s: `โปรตีนขาดอีก ${n0(g.protein - t.p)}g`, d: 'กล้ามเนื้อไม่ได้สร้างจากความตั้งใจ จัดอกไก่ ไข่ หรือเวย์' };
    if ((hour >= 20 || !isToday) && t.p >= g.protein * 0.9) return { m: 'good', s: pick(['วันนี้ทำได้ตามแผน เก่งมาก', 'แคลอยู่ในเส้น โปรตีนถึง นี่แหละที่ต้องการ']), d: streak > 1 ? `คุมได้ ${streak} วันติดแล้ว อย่าให้ขาด` : 'พรุ่งนี้ทำซ้ำอีกวัน' };
    return { m: 'good', s: pick(['ยังอยู่ในแผน ไปต่อ', 'ดีมาก จดตรงๆ แบบนี้แหละ', 'คุมได้อยู่ อย่าเพิ่งเหลิง']), d: `เหลือ ${n0(Math.max(0, -over))} kcal โปรตีนอีก ${n0(Math.max(0, g.protein - t.p))}g` };
  }

  const okDay = (t, g) => t.k >= g.calories * 0.75 && t.k <= g.calories * 1.03;

  /* ---------- ผลเลือด (mg/dL) ----------
     [คีย์, ชื่อ, เกณฑ์, ทิศที่ดี, ต่ำสุด-สูงสุดที่รับ] เกณฑ์เป็นค่าทั่วไปในใบผล แอปแค่เทียบตัวเลข ไม่วินิจฉัย */
  const LABS = [['ldl', 'LDL', 100, 'max', 10, 500], ['hdl', 'HDL', 40, 'min', 10, 200], ['tg', 'Triglycerides', 150, 'max', 10, 5000], ['tc', 'คอเลสเตอรอลรวม', 200, 'max', 50, 800]];
  const labRef = l => l[0] === 'tc' ? 'ไม่เกิน 200' : (l[3] === 'max' ? '<' : '>') + l[2];
  const labOk = (l, v) => l[3] === 'min' ? v > l[2] : l[0] === 'tc' ? v <= l[2] : v < l[2];
  function parseLab(form, today) {
    if (!form.date) return { ok: false, error: 'ใส่วันที่ตรวจก่อน' };
    if (form.date > today) return { ok: false, error: 'วันที่ตรวจยังมาไม่ถึง' };
    const v = { date: form.date };
    for (const [k, name, , , lo, hi] of LABS) {
      const s = String(form[k] == null ? '' : form[k]).trim().replace(/,(?=\d{3}$)/, '').replace(',', '.'); if (!s) continue;
      const n = +s;
      if (!(n >= lo && n <= hi)) return { ok: false, error: `${name} ต้องเป็นตัวเลข ${lo}–${hi} หน่วย mg/dL` };
      v[k] = Math.round(n * 10) / 10;
    }
    return Object.keys(v).length > 1 ? { ok: true, v } : { ok: false, error: 'ใส่ผลอย่างน้อย 1 ค่า' };
  }
  /* ค่าล่าสุดของแต่ละตัว เพราะบางครั้งอาจตรวจไม่ครบทุกตัว */
  function latestLabs(labs) {
    const s = labs.slice().sort((a, b) => a.date < b.date ? -1 : 1);
    return LABS.map(l => { const h = s.filter(x => x[l[0]] != null), n = h.length; return n ? { l, v: h[n - 1][l[0]], date: h[n - 1].date, prev: n > 1 ? h[n - 2][l[0]] : null } : null; }).filter(Boolean);
  }
  const labText = labs => latestLabs(labs).map(x => `- ${x.l[1]}: ${x.v} (เกณฑ์ ${labRef(x.l)}, ตรวจ ${x.date}${x.prev == null ? '' : `, ครั้งก่อน ${x.prev}`})`).join('\n');

  /* ---------- ข้อความส่งให้ AI ---------- */
  function buildPrompt(d) {
    const f1 = x => x == null ? 'ยังไม่มี' : (Math.round(x * 10) / 10).toString();
    const a = d.avg;
    return `สรุปผลการลดน้ำหนักของผม (ข้อมูลจริงจากแอป)

น้ำหนัก
${d.age ? `- อายุ: ${d.age} ปี
` : ''}- ส่วนสูง: ${d.height} ซม.
- เริ่มต้น: ${f1(d.start)} กก.
- สัปดาห์ก่อน (เฉลี่ย): ${f1(d.prev)}${d.prev == null ? '' : ' กก.'}
- ล่าสุด (เฉลี่ยสัปดาห์นี้): ${f1(d.cur)}${d.cur == null ? '' : ' กก.'}
- เป้าหมาย: ${f1(d.goal)} กก.

ค่าเฉลี่ย 7 วันล่าสุด (${d.range}, มีบันทึก ${d.days} วัน)
${d.days ? `- แคลอรี: ${n0(a.k)} / เป้า ${n0(d.g.calories)} kcal
- โปรตีน: ${f1(a.p)} / เป้า ${d.g.protein} g
- คาร์บ: ${f1(a.c)} / เป้า ${d.g.carbs} g
- ไขมัน: ${f1(a.f)} / เป้า ${d.g.fat} g
- น้ำตาล: ${f1(a.s)} / ไม่เกิน ${d.g.sugar} g
- ไขมันอิ่มตัว: ${f1(a.sf)} / ไม่เกิน ${d.g.satfat} g
- วันที่คุมได้ตามเป้า: แคลอรี ${d.ok.k}, โปรตีน ${d.ok.p}, น้ำตาล ${d.ok.s}, ไขมันอิ่มตัว ${d.ok.sf} จาก ${d.days} วัน
- ค่าอาหารเฉลี่ย: ${n0(a.pr)} บาท/วัน` : '- ยังไม่มีบันทึกอาหาร'}${d.time ? `
- เวลากินเสร็จเฉลี่ย: มื้อแรก ${clock(d.time.first)}, มื้อสุดท้าย ${clock(d.time.last)}${d.time.span == null ? '' : `, ห่างกัน ${f1(d.time.span / 60)} ชม.`}
- กินนอกช่วงเวลาที่ตั้งไว้: ${d.time.out} ครั้ง` : ''}

ออกกำลังกายสัปดาห์นี้
${d.work.length ? d.work.map(w => `- ${w.date} ${w.type} ${w.games ? `${w.games} เกม (เกมละ 21 แต้ม ราว ${w.min} นาที โดยประมาณ)` : `${w.min} นาที`}`).join('\n') : '- ไม่มี'}

${d.labs && d.labs.length ? `ผลเลือดล่าสุด (mg/dL)
${labText(d.labs)}
ใช้ผลเลือดประกอบการแนะนำอาหารเท่านั้น ไม่ต้องวินิจฉัยหรือแนะนำยา

` : ''}อาหารเสริมประจำ: ${d.sups || 'ไม่มี'}
เงื่อนไข: ${d.note ? d.note + ', ' : ''}ช่วงเวลากิน ${d.window}, เป้าลด 0.4–0.7 กก./สัปดาห์

ช่วยวิเคราะห์ผลสัปดาห์นี้และแนะนำว่าสัปดาห์หน้าควรทำอะไรต่อ พร้อมแนบ JSON block รูปแบบ {"calories": 1900, "protein": 150, "carbs": 170, "fat": 60, "advice_title": "หัวข้อแผนสัปดาห์นี้", "action_items": ["ข้อ 1", "ข้อ 2", "ข้อ 3"]} เพื่อให้ผมนำกลับไปอัปเดตในแอป`;
  }

  /* ---------- รวมข้อมูลสองเครื่อง: ทุกช่องเก็บเป็น {v:ค่า, u:เวลาแก้} ใครใหม่กว่าชนะ ---------- */
  function merge(a, b) {
    const o = Object.assign({}, a); let changed = false;
    for (const k of Object.keys(b || {})) if (b[k] && typeof b[k].u === 'number' && (!o[k] || b[k].u > o[k].u)) { o[k] = b[k]; changed = true; }
    return { m: o, changed };
  }

  /* ---------- ตารางสรุปรายวัน เปิดใน Google Sheets ได้ ---------- */
  function toCSV(rows) {
    const cell = v => { let x = v == null ? '' : String(v); if (/^[=+@-]/.test(x) && typeof v !== 'number') x = "'" + x; return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const head = ['วันที่', 'แคลอรี', 'โปรตีน', 'คาร์บ', 'ไขมัน', 'ไขมันอิ่มตัว', 'น้ำตาล', 'ค่าอาหาร (บาท)', 'น้ำ (มล.)', 'น้ำหนัก (กก.)', 'ออกกำลังกาย', 'อาหารที่กิน', 'กินครั้งแรก', 'กินครั้งสุดท้าย'];
    return '\ufeff' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n');   // \ufeff ทำให้ภาษาไทยไม่เพี้ยน
  }
  const backupDue = (last, start, today) => dayDiff(last || start, today) >= 7;

  root.L = { LABS, labRef, labOk, parseLab, latestLabs, labText, agoTime, timing, clock, toCSV, backupDue, FOODS, KEYS, pad, ymd, hm, at, addDays, monday, dayDiff, norm, search, parseFood, qtyOf, cantWeigh, total, nextMeal, nextWater, weeks, review, parsePlan, planWarn, coach, okDay, buildPrompt, merge, n0, H };
})(typeof window === 'undefined' ? globalThis : window);
