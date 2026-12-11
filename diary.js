/* =========================================================
   diary.js — 사진 일기 (APPLICATIONS 의 Diary 아이콘 → 홈페이지 안 창으로 열려요)
   - 일기 내용은 diary.json, 사진은 diary/ 폴더에 저장돼요.
   - 쓰기 · 수정 · 삭제는 ?owner (제작자 모드) 에서만 보여요. 저장은 홈페이지와 같은 GitHub 토큰을 써요.
   - 디자인 : purewith.me PairShot 에디터 느낌 (유리 카드 · № 번호 · 검은 알약 · 사선 빈 칸)
   ========================================================= */
(() => {
  const GH = { owner: '10293810', repo: 'offtherecord', branch: 'main', api: 'https://api.github.com' };
  const RAW = `https://raw.githubusercontent.com/${GH.owner}/${GH.repo}/${GH.branch}/`;
  const IS_OWNER = (() => { try { return localStorage.getItem('syOwner') === '1'; } catch (e) { return false; } })();
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const KD = ['일', '월', '화', '수', '목', '금', '토'], ED = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pd = s => { const [y, m, d] = (s || today()).split('-').map(Number); return { y, m, d, w: new Date(y, m - 1, d).getDay() }; };
  const say = t => { try { toast({ title: 'DIARY', text: t, icon: 'diary' }); } catch (e) { console.log(t); } };
  const EMO = {
    '기분': '😊 😆 🥰 😍 🤭 😌 😎 🥹 😭 😤 😴 🤔 🫠 🥳 😇 🤤 🙃 😳 🫶',
    '하트': '❤️ 🩷 🧡 💛 💚 🩵 💙 💜 🤍 🖤 💕 💞 💗 💖 💘 💝 💌',
    '음식': '🍰 🎂 🧁 🍩 🍪 🍫 🍓 🍑 🍒 🍋 🍉 🍞 🍜 🍣 🍕 🍔 🍟 🌮 🍙 🍡 🧋 ☕ 🍦 🥤 🍺 🍷',
    '자연': '🌸 🌷 🌹 🌻 🌼 🍀 🌿 🍁 🍂 🌊 🏖️ ⛰️ 🌈 🐶 🐱 🐰 🐻 🐥 🦋 🐳',
    '날씨': '☀️ 🌤️ ⛅ 🌧️ ⛈️ ❄️ ☃️ 🌙 ⭐ 🌟 ✨ 💫 ☁️',
    '데코': '🎀 🎈 🎉 🎁 📌 📎 🖍️ 📷 🎧 🎵 🎶 🎮 📚 ✏️ 💡 👑 💎 🫧 ✅ 💯 🔥',
    '장소': '🏠 🏫 🏛️ 🏯 🎡 🎢 🗼 🚌 🚆 ✈️ 🚲 🚗 🏕️ 🛍️ 🏪'
  };

  /* ---------- 디자인 ---------- */
  const st = document.createElement('style');
  st.textContent = `
.win.dywin .win-b{padding:0!important;background:#EEEFF2;background-image:radial-gradient(60% 30% at 0% 0%,rgba(92,214,190,.18),transparent 70%),radial-gradient(50% 26% at 100% 70%,rgba(92,214,190,.12),transparent 70%),radial-gradient(circle,rgba(22,32,42,.09) 1px,transparent 1.4px);background-size:auto,auto,16px 16px}
.dy{font-family:'Pretendard','Noto Sans JP',-apple-system,'Apple SD Gothic Neo',sans-serif;color:#16202A;letter-spacing:-.03em;padding:14px 14px 22px;font-size:13px;line-height:1.55}
.dy *{box-sizing:border-box;min-width:0}
.dy button{font:inherit;color:inherit;letter-spacing:inherit;cursor:pointer;border:0;background:none}
.dy input,.dy textarea{font:inherit;color:inherit;letter-spacing:inherit}
.dy-chip{display:flex;align-items:center;justify-content:space-between;height:34px;padding:0 4px 0 12px;border-radius:999px;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),inset 0 0 0 1px rgba(22,32,42,.07);font-size:10.5px;font-weight:700;color:#6A7079}
.dy-chip span{display:flex;align-items:center;gap:7px}.dy-chip span::before{content:"";width:6px;height:6px;border-radius:50%;background:#5CD6BE;box-shadow:0 0 0 3px rgba(92,214,190,.25)}
.dy-chip b{height:26px;padding:0 10px;border-radius:999px;background:#16202A;color:#fff;display:grid;place-items:center;font-size:10.5px;font-weight:900}
.dy-tt{margin:16px 4px 0;font-size:20px;font-weight:900;letter-spacing:-.06em}
.dy-tt em{font-style:normal;background:#16202A;color:#fff;padding:1px 6px;border-radius:4px}
.dy-rl{height:11px;margin:12px 2px 14px;opacity:.45;background:repeating-linear-gradient(90deg,#8B919A 0 1px,transparent 1px 8px) bottom/100% 5px no-repeat,repeating-linear-gradient(90deg,#16202A 0 1px,transparent 1px 40px) bottom/100% 10px no-repeat}
.dy-tabs{display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:999px;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(22,32,42,.07)}
.dy-tabs button{min-height:40px;border-radius:999px;font-size:12.5px;font-weight:800;color:#6A7079}
.dy-tabs button.on{background:#16202A;color:#fff;box-shadow:0 8px 16px -10px rgba(22,32,42,.7)}
.dy-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 2px}
.dy-seg{display:flex;padding:3px;border-radius:999px;background:rgba(255,255,255,.65);box-shadow:inset 0 0 0 1px rgba(22,32,42,.07)}
.dy-seg button,.dy-seg span{min-height:30px;padding:0 11px;border-radius:999px;font-size:11.5px;font-weight:800;color:#6A7079;display:flex;align-items:center;white-space:nowrap}
.dy-seg button.on{background:#16202A;color:#fff}
.dy-pc{margin-top:12px;padding:14px 14px 15px;border-radius:20px;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),0 20px 40px -30px rgba(22,32,42,.45);counter-increment:dysec}
.dy-panes{counter-reset:dysec}
.dy-pct{display:flex;align-items:center;gap:6px;padding-bottom:10px;font-size:13px;font-weight:900;letter-spacing:-.05em}
.dy-pct::before{content:"✦";color:#309181}
.dy-pct::after{content:"№ " counter(dysec,decimal-leading-zero);margin-left:auto;font-size:10px;font-weight:800;color:#8B919A;letter-spacing:0}
.dy-lab{display:block;font-size:11px;font-weight:800;margin:10px 0 5px}
.dy-in{width:100%;min-height:40px;border:0;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px rgba(22,32,42,.09);padding:8px 12px;font-size:14px;outline:none}
.dy-in:focus{box-shadow:inset 0 0 0 1.5px #5CD6BE}
textarea.dy-in{min-height:100px;resize:vertical;line-height:1.65}
.dy-note{margin:10px 2px 0;font-size:11px;color:#6A7079}
.dy-pill{min-height:32px;padding:0 13px;border-radius:999px;background:#16202A!important;color:#fff!important;font-size:11.5px;font-weight:800;box-shadow:0 8px 16px -10px rgba(22,32,42,.7);display:inline-flex;align-items:center;gap:5px}
.dy-mini{min-height:28px;padding:0 10px;border-radius:999px;background:#fff!important;box-shadow:inset 0 0 0 1px rgba(22,32,42,.09);color:#6A7079;font-size:11px;font-weight:700}
.dy-tag{height:20px;padding:0 8px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgba(22,32,42,.14);color:#8B919A;font-size:10px;font-weight:800;display:inline-flex;align-items:center;white-space:nowrap}
.dy-tag.on{background:#99EEDD;box-shadow:none;color:#16202A}
.dy-add{width:100%;min-height:40px;margin-top:10px;border-radius:999px;border:1.5px dashed rgba(22,32,42,.25)!important;font-weight:800;font-size:12px}
.dy-slots{display:grid;gap:8px}
.dy-slot{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;padding:8px;border-radius:14px;background:rgba(255,255,255,.5);border:1.5px dashed rgba(22,32,42,.2)}
.dy-slot.full{border-color:transparent;box-shadow:inset 0 0 0 1px rgba(22,32,42,.08)}
.dy-slot.drag{border-color:#309181;background:rgba(92,214,190,.15)}
.dy-th{width:58px;height:58px;border-radius:10px;background:repeating-linear-gradient(135deg,#EEF0F3 0 6px,#F7F8FA 6px 12px)!important;box-shadow:inset 0 0 0 1px rgba(22,32,42,.06);display:grid;place-items:center;color:#8B919A;font-size:20px;overflow:hidden;position:relative;padding:0}
.dy-th img{width:100%;height:100%;object-fit:cover}
.dy-th i{position:absolute;right:3px;bottom:2px;font-style:normal;font-size:15px}
.dy-stop{display:flex;align-items:center;gap:6px}.dy-stop b{font-size:12.5px;font-weight:900}.dy-stop .dy-tag{margin-left:auto}
.dy-slot .dy-in{min-height:34px;padding:6px 10px;font-size:13px;margin-top:5px;border-radius:10px}
.dy-sb{display:flex;gap:4px;margin-top:5px;flex-wrap:wrap}
.dy-sw{display:flex;justify-content:center;margin:-1px 0}
.dy-stk{display:flex;flex-wrap:wrap;gap:5px}
.dy-stk .s{width:38px;height:38px;border-radius:12px;background:#fff!important;box-shadow:inset 0 0 0 1px rgba(22,32,42,.09);font-size:19px}
.dy-save{width:100%;min-height:46px;margin-top:14px;border-radius:999px;background:#16202A!important;color:#fff!important;font-size:13.5px;font-weight:800;box-shadow:0 14px 26px -14px rgba(22,32,42,.7)}
.dy-save:disabled{opacity:.55}
.dy-err{color:#D2546E;font-size:11.5px;font-weight:700;margin:8px 4px 0;min-height:1em}
.dy-feed{display:grid;gap:18px;margin-top:12px}
.dy-sh{background:#fff;border-radius:6px;padding:14px;box-shadow:0 1px 0 rgba(22,32,42,.06),0 26px 50px -34px rgba(22,32,42,.5)}
.dy-hd{display:flex;gap:11px;align-items:flex-start;padding:0 2px 12px}
.dy-d b{display:block;font-size:28px;font-weight:900;letter-spacing:-.06em;line-height:1}
.dy-d small{display:inline-flex;margin-top:6px;height:20px;padding:0 8px;border-radius:999px;background:#99EEDD;color:#16202A;font-size:10px;font-weight:900;align-items:center;letter-spacing:.04em}
.dy-m{flex:1;padding-top:2px}.dy-m h3{margin:0;font-size:16px;font-weight:900;letter-spacing:-.05em;line-height:1.3;overflow-wrap:anywhere}
.dy-m p{margin:2px 0 0;font-size:11px;color:#8B919A;font-weight:600}
.dy-ss{display:flex;flex-wrap:wrap;gap:2px;margin-top:6px;font-size:17px;line-height:1}
.dy-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.dy-g.one{grid-template-columns:minmax(0,1fr)}.dy-g.odd>figure:first-child{grid-column:1/-1}
.dy-g figure{margin:0}
.dy-pic{position:relative;display:block;width:100%;padding:0;border-radius:3px;overflow:hidden;aspect-ratio:4/5;background:repeating-linear-gradient(135deg,#EEF0F3 0 6px,#F7F8FA 6px 12px)!important;box-shadow:inset 0 0 0 1px rgba(22,32,42,.08)}
.dy-g.one .dy-pic,.dy-g.odd>figure:first-child .dy-pic{aspect-ratio:4/3}
.dy-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dy-pic .em{position:absolute;left:7px;top:7px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;font-size:16px;box-shadow:0 4px 12px -4px rgba(22,32,42,.4)}
.dy-pic .ph0{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:5px}
.dy-pic .ph0 b{width:26px;height:26px;border-radius:50%;background:#16202A;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:900}
.dy-pic .ph0 small{font-size:10.5px;font-weight:800}
.dy-g figcaption{margin-top:5px;font-size:12px;line-height:1.45;color:#5E6B78;overflow-wrap:anywhere;white-space:pre-wrap;padding:0 2px}
.dy-c{margin:12px 0 0;padding:12px 13px;border-radius:10px;background:#F2F4F7;font-size:13px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}
.dy-ft{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;font-size:9.5px;font-weight:800;color:#98A3AE;letter-spacing:.06em}
.dy-empty{text-align:center;padding:34px 14px}
.dy-empty .eb{width:58px;height:58px;margin:0 auto;border-radius:18px;background:#99EEDD;display:grid;place-items:center;color:#16202A}
.dy-empty .eb svg{width:26px;height:26px}
.dy-empty h3{font-size:17px;font-weight:900;margin:12px 0 4px}.dy-empty p{margin:0 0 14px;color:#6A7079;font-size:12.5px}
.dy-cap{text-align:center;font-size:11px;color:#6A7079;margin:10px 0 0}
.dy-lb,.dy-pk{position:fixed;inset:0;z-index:99990;display:none}
.dy-lb{background:rgba(11,16,21,.92);flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}
.dy-lb.on,.dy-pk.on{display:flex}
.dy-lb img{max-width:100%;max-height:80vh;border-radius:8px}
.dy-lb p{margin:0;color:#ECF0F4;font:500 14px 'Pretendard',sans-serif;text-align:center;white-space:pre-wrap}
.dy-lb button{position:absolute;top:16px;right:16px;min-height:36px;padding:0 14px;border-radius:999px;border:0;background:#fff;color:#16202A;font:800 12px 'Pretendard',sans-serif;cursor:pointer}
.dy-pk{background:rgba(22,32,42,.25);align-items:flex-end;justify-content:center}
.dy-pb{width:min(520px,100%);margin:0 8px 8px;border-radius:22px;padding:12px;background:rgba(255,255,255,.88);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 -10px 40px -10px rgba(22,32,42,.35);font-family:'Pretendard',sans-serif;color:#16202A}
.dy-pb button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.dy-ph{display:flex;justify-content:space-between;align-items:center;padding:0 4px 8px}.dy-ph b{font-size:13.5px;font-weight:900}
.dy-pt{display:flex;gap:4px;overflow-x:auto;padding-bottom:8px}
.dy-pt button{flex:none;min-height:30px;padding:0 11px;border-radius:999px;font-size:11.5px;font-weight:800;color:#6A7079;background:#fff;box-shadow:inset 0 0 0 1px rgba(22,32,42,.09)}
.dy-pt button.on{background:#16202A;color:#fff;box-shadow:none}
.dy-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));max-height:220px;overflow:auto}
.dy-pg button{font-size:25px;min-height:46px;border-radius:12px}
`;
  document.head.appendChild(st);

  /* ---------- 저장 (GitHub) ---------- */
  const tokenOf = ask => { let t = ''; try { t = localStorage.getItem('gh-token') || ''; } catch (e) {}
    if (!t || ask) { t = (prompt('GitHub 토큰을 붙여 넣어 주세요.\n(홈페이지 저장할 때 쓰는 토큰과 같아요)') || '').trim(); if (t) try { localStorage.setItem('gh-token', t); } catch (e) {} } return t; };
  const H = t => ({ Authorization: 'Bearer ' + t, Accept: 'application/vnd.github+json' });
  const cURL = p => `${GH.api}/repos/${GH.owner}/${GH.repo}/contents/${p}`;
  const b64 = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = c => new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g, '')), ch => ch.charCodeAt(0)));
  const put = (t, path, content, msg) => fetch(cURL(path) + '?ref=' + GH.branch + '&t=' + Date.now(), { headers: H(t), cache: 'no-store' })
    .then(r => r.ok ? r.json() : (r.status === 404 ? null : Promise.reject(Object.assign(new Error('HTTP ' + r.status), { status: r.status }))))
    .then(cur => fetch(cURL(path), { method: 'PUT', headers: H(t), body: JSON.stringify(Object.assign({ message: msg, content, branch: GH.branch }, cur && cur.sha ? { sha: cur.sha } : {})) }))
    .then(r => r.ok ? r.json() : Promise.reject(Object.assign(new Error('HTTP ' + r.status), { status: r.status })));
  const toB64 = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  const shrink = file => (async () => { try { const bm = await createImageBitmap(file, { imageOrientation: 'from-image' }); const k = Math.min(1, 1400 / Math.max(bm.width, bm.height));
    const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .86)); } catch (e) { return file; } })();
  // 불러오기 : 제작자는 GitHub 에서 바로 (방금 저장한 것까지) · 손님은 홈페이지에 올라간 diary.json
  const load = () => {
    let t = ''; try { t = localStorage.getItem('gh-token') || ''; } catch (e) {}
    const pub = () => fetch('diary.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : { entries: [] });
    const p = IS_OWNER && t ? fetch(cURL('diary.json') + '?ref=' + GH.branch + '&t=' + Date.now(), { headers: H(t), cache: 'no-store' })
      .then(r => r.ok ? r.json().then(j => JSON.parse(unb64(j.content))) : (r.status === 404 ? { entries: [] } : pub())).catch(pub) : pub();
    return p.then(j => (j && Array.isArray(j.entries)) ? j.entries : []).catch(() => []);
  };

  /* ---------- 상태 ---------- */
  let S = { entries: [], loaded: false, mode: 'view', order: 'new', draft: null, pickFor: null, cat: '기분', slotFor: null, busy: false, delAsk: false };
  let B = null;   // 창 안 (win-b)
  const src = p => p ? (p.temp || p.src || '') : '';
  const imgTag = (s, alt) => s ? `<img src="${E(s)}" alt="${E(alt)}" loading="lazy"${/^diary\//.test(s) ? ` onerror="this.onerror=null;this.src='${RAW}${E(s)}'"` : ''}>` : '';
  const sorted = () => S.entries.slice().sort((a, b) => { const c = (a.date || '').localeCompare(b.date || '') || (a.updated || 0) - (b.updated || 0); return S.order === 'new' ? -c : c; });

  const sheet = (e, pre) => { const { y, m, d, w } = pd(e.date), ps = e.photos || [];
    const cells = ps.map((p, i) => { const s = src(p);
      const inner = (s ? imgTag(s, p.cap || '일기 사진') : `<span class="ph0"><b>${i + 1}</b><small>비어 있는 칸</small></span>`) + (p.emo ? `<span class="em">${E(p.emo)}</span>` : '');
      return `<figure>${s && !pre ? `<button class="dy-pic" data-dz="${E(s)}" data-cap="${E(p.cap || '')}">${inner}</button>` : `<span class="dy-pic">${inner}</span>`}${p.cap ? `<figcaption>${E(p.cap)}</figcaption>` : ''}</figure>`; }).join('');
    return `<article class="dy-sh"><div class="dy-hd"><div class="dy-d"><b>${m}.${p2(d)}</b><small>${ED[w]}</small></div>
      <div class="dy-m">${e.title ? `<h3>${E(e.title)}</h3>` : ''}<p>${y}년 ${m}월 ${d}일 ${KD[w]}요일</p>${(e.stickers || []).length ? `<div class="dy-ss">${e.stickers.map(s => `<span>${E(s)}</span>`).join('')}</div>` : ''}</div></div>
      ${cells ? `<div class="dy-g${ps.length === 1 ? ' one' : ps.length % 2 ? ' odd' : ''}">${cells}</div>` : ''}
      ${(e.comment || '').trim() ? `<p class="dy-c">${E(e.comment.trim())}</p>` : ''}
      <div class="dy-ft"><span>OFF THE RECORD · DIARY</span>${pre ? '<span>PREVIEW</span>' : IS_OWNER ? `<button class="dy-mini" data-ed="${E(e.id)}">수정</button>` : ''}</div></article>`; };

  const EMPTY = `<div class="dy-sh dy-empty"><div class="eb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13.5" r="3.5"/></svg></div><h3>아직 일기가 없어요</h3><p>${IS_OWNER ? '사진 여러 장과 한마디, 이모지로 오늘을 남겨요.' : '곧 채워질 거예요.'}</p>${IS_OWNER ? '<button class="dy-pill" data-new>+ 첫 일기 쓰기</button>' : ''}</div>`;

  function draw() {
    if (!B) return;
    const head = `<div class="dy-chip"><span>DIARY · Photo Log</span><b>OTR</b></div>
      <div class="dy-tt">나의 <em>사진일기</em> 기록장</div><div class="dy-rl"></div>
      ${IS_OWNER ? `<div class="dy-tabs"><button data-tab="view" class="${S.mode === 'view' ? 'on' : ''}">모아 보기</button><button data-tab="write" class="${S.mode === 'write' ? 'on' : ''}">일기 쓰기</button></div>` : ''}`;
    if (S.mode === 'write' && S.draft) { B.innerHTML = `<div class="dy">${head}${editorHTML()}</div>`; drawSlots(); drawStk(); drawPreview(); return; }
    const n = S.entries.length, np = S.entries.reduce((a, e) => a + (e.photos || []).length, 0);
    B.innerHTML = `<div class="dy">${head}
      <div class="dy-bar"><div class="dy-seg"><button data-ord="new" class="${S.order === 'new' ? 'on' : ''}">최신순</button><button data-ord="old" class="${S.order === 'old' ? 'on' : ''}">오래된순</button></div><div class="dy-seg"><span>${n}개 · 사진 ${np}장</span></div></div>
      <div class="dy-feed">${!S.loaded ? '<p class="dy-cap">불러오는 중…</p>' : n ? sorted().map(e => sheet(e, false)).join('') : EMPTY}</div></div>`;
  }
  const editorHTML = () => `<div class="dy-panes">
    <section class="dy-pc"><div class="dy-pct">날짜 · 제목</div>
      <label class="dy-lab">날짜</label><input class="dy-in" type="date" data-f="date" value="${E(S.draft.date)}">
      <label class="dy-lab">제목 <span style="color:#8B919A;font-weight:600">(선택)</span></label><input class="dy-in" data-f="title" maxlength="60" placeholder="예: 바다 보고 온 날" value="${E(S.draft.title || '')}"></section>
    <section class="dy-pc"><div class="dy-pct">사진 칸</div><div class="dy-slots"></div>
      <button class="dy-add" data-addslot>+ 사진 칸 추가</button><p class="dy-note">💬 칸을 눌러 사진 고르기 · 여러 장 한 번에 · 끌어다 놓기 · Ctrl+V</p></section>
    <section class="dy-pc"><div class="dy-pct">코멘트</div><textarea class="dy-in" data-f="comment" maxlength="2000" placeholder="오늘 있었던 일, 하고 싶은 말…">${E(S.draft.comment || '')}</textarea></section>
    <section class="dy-pc"><div class="dy-pct">이모지 스티커</div><div class="dy-stk"></div><p class="dy-note">붙인 스티커는 한 번 더 누르면 떼져요.</p></section>
    <section class="dy-pc"><div class="dy-pct">미리 보기</div><div class="dy-pv"></div></section>
    <p class="dy-err"></p>
    <button class="dy-save" data-save ${S.busy ? 'disabled' : ''}>${S.busy ? '저장하는 중…' : '일기 저장하기'}</button>
    <div style="display:flex;justify-content:center;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="dy-mini" data-cancel>취소하고 나가기</button>${S.draft.isNew ? '' : `<button class="dy-mini" data-del style="color:#D2546E">${S.delAsk ? '정말 지울까요? 한 번 더 누르기' : '이 일기 지우기'}</button>`}</div></div>`;
  function drawSlots() { const box = B && B.querySelector('.dy-slots'); if (!box) return; const ps = S.draft.photos;
    box.innerHTML = ps.map((p, i) => { const s = src(p);
      return (i ? `<div class="dy-sw"><button class="dy-pill" data-swap="${i}">⇄ 순서 변경</button></div>` : '') +
      `<div class="dy-slot${s ? ' full' : ''}" data-slot="${i}"><button class="dy-th" data-pf="${i}" aria-label="${i + 1}번 칸 사진 고르기">${s ? imgTag(s, '') : '+'}${p.emo ? `<i>${E(p.emo)}</i>` : ''}</button>
      <div><div class="dy-stop"><b>${i + 1}번 칸</b><span class="dy-tag${s ? ' on' : ''}">${s ? '● 채워짐' : '○ 비어 있음'}</span></div>
      ${s ? `<input class="dy-in" data-cap="${i}" value="${E(p.cap || '')}" maxlength="80" placeholder="이 사진에 한마디">
      <div class="dy-sb"><button class="dy-mini" data-emo="${i}">${p.emo ? E(p.emo) + ' 바꾸기' : '☺︎ 이모지'}</button><button class="dy-mini" data-pf="${i}">사진 바꾸기</button><button class="dy-mini" data-clr="${i}">비우기</button>${ps.length > 1 ? `<button class="dy-mini" data-rm="${i}">칸 삭제</button>` : ''}</div>`
      : `<div class="dy-note" style="margin:3px 0 0">클릭 · 끌어다 놓기 · Ctrl+V</div>${ps.length > 1 ? `<div class="dy-sb"><button class="dy-mini" data-rm="${i}">칸 삭제</button></div>` : ''}`}</div></div>`; }).join('');
    drawPreview(); }
  function drawStk() { const box = B && B.querySelector('.dy-stk'); if (!box) return;
    box.innerHTML = S.draft.stickers.map((s, i) => `<button class="s" data-us="${i}">${E(s)}</button>`).join('') + '<button class="dy-pill" data-addstk style="min-height:38px">+ 스티커 붙이기</button>'; drawPreview(); }
  function drawPreview() { const box = B && B.querySelector('.dy-pv'); if (box && S.draft) box.innerHTML = sheet(S.draft, true); }

  /* ---------- 쓰기 동작 ---------- */
  function edit(e) { S.draft = e ? JSON.parse(JSON.stringify(e)) : { id: uid(), date: today(), title: '', comment: '', photos: [{}, {}], stickers: [], isNew: true };
    if (!S.draft.photos.length) S.draft.photos = [{}]; S.delAsk = false; S.mode = 'write'; draw(); if (B) B.scrollTop = 0; }
  function leave() { if (S.draft) S.draft.photos.forEach(p => p.temp && URL.revokeObjectURL(p.temp)); S.draft = null; S.mode = 'view'; draw(); }
  function putFiles(files, at) { files = [...files].filter(f => /^image\//.test(f.type)); if (!files.length || !S.draft) return; const ps = S.draft.photos;
    let i = at != null ? at : ps.findIndex(p => !src(p)); if (i < 0) i = ps.length;
    files.forEach((f, n) => { if (n > 0) while (i < ps.length && src(ps[i])) i++; const old = ps[i] || {}; if (old.temp) URL.revokeObjectURL(old.temp);
      ps[i] = { cap: old.cap || '', emo: old.emo || '', temp: URL.createObjectURL(f), file: f }; i++; });
    drawSlots(); }
  async function save() {
    const d = S.draft; if (S.busy) return; const err = t => { const x = B && B.querySelector('.dy-err'); if (x) x.textContent = t; };
    const photos = d.photos.filter(p => src(p));
    if (!photos.length && !(d.comment || '').trim() && !d.title && !d.stickers.length) return err('사진이나 글을 하나라도 넣어 주세요.');
    const tok = tokenOf(); if (!tok) return err('GitHub 토큰이 있어야 저장할 수 있어요.');
    S.busy = true; const btn = B.querySelector('[data-save]'); if (btn) { btn.disabled = true; btn.textContent = '저장하는 중…'; } err('');
    try {
      const out = [];
      for (let i = 0; i < photos.length; i++) { const p = photos[i];
        if (p.file) { if (btn) btn.textContent = `사진 올리는 중… (${i + 1}/${photos.length})`;
          const blob = await shrink(p.file), path = `diary/${d.id}-${uid()}.jpg`;
          await put(tok, path, await toB64(blob), '일기 사진 올리기: ' + path); p.src = path; }
        out.push({ src: p.src, cap: (p.cap || '').trim(), emo: p.emo || '' }); }
      const rec = { id: d.id, date: d.date || today(), title: (d.title || '').trim(), comment: (d.comment || '').trim(), stickers: d.stickers, photos: out, updated: Date.now() };
      if (btn) btn.textContent = '일기 저장하는 중…';
      const fresh = await load(); const next = fresh.filter(x => x.id !== rec.id).concat(rec);
      await put(tok, 'diary.json', b64(JSON.stringify({ entries: next }, null, 1)), '일기 저장: ' + rec.date);
      S.entries = next; S.busy = false; photos.forEach(p => { if (p.temp) URL.revokeObjectURL(p.temp); });
      S.draft = null; S.mode = 'view'; draw(); say('저장했어요! 다른 기기에는 1~10분 뒤에 보여요');
    } catch (e) { S.busy = false; if (btn) { btn.disabled = false; btn.textContent = '일기 저장하기'; }
      if (e && (e.status === 401 || e.status === 403 || e.status === 404)) { try { localStorage.removeItem('gh-token'); } catch (x) {} err('토큰이 맞지 않아요 · 다시 누르면 토큰을 새로 넣을 수 있어요'); }
      else err('저장하지 못했어요 · 인터넷 연결을 확인하고 다시 눌러 주세요'); console.warn('diary save', e); }
  }
  async function del() {
    if (!S.delAsk) { S.delAsk = true; draw(); return; }
    const tok = tokenOf(); if (!tok) return; const id = S.draft.id;
    try { const fresh = await load(); const next = fresh.filter(x => x.id !== id);
      await put(tok, 'diary.json', b64(JSON.stringify({ entries: next }, null, 1)), '일기 삭제');
      S.entries = next; S.draft = null; S.mode = 'view'; draw(); say('일기를 지웠어요');
    } catch (e) { const x = B && B.querySelector('.dy-err'); if (x) x.textContent = '지우지 못했어요 · 다시 눌러 주세요'; }
  }

  /* ---------- 이모지 · 사진 크게 ---------- */
  const lb = document.createElement('div'); lb.className = 'dy-lb'; lb.innerHTML = '<img alt=""><p></p><button>닫기</button>'; document.body.appendChild(lb);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'BUTTON') lb.classList.remove('on'); });
  const pk = document.createElement('div'); pk.className = 'dy-pk'; pk.innerHTML = '<div class="dy-pb"><div class="dy-ph"><b></b><button class="dy-pill" data-pc>완료</button></div><div class="dy-pt"></div><div class="dy-pg"></div></div>'; document.body.appendChild(pk);
  const openPick = t => { S.pickFor = t; pk.querySelector('b').textContent = t === 'stk' ? '이모지 스티커 (여러 개)' : `${t + 1}번 사진 이모지`;
    pk.querySelector('.dy-pt').innerHTML = Object.keys(EMO).map(k => `<button data-cat="${k}" class="${k === S.cat ? 'on' : ''}">${k}</button>`).join('');
    pk.querySelector('.dy-pg').innerHTML = (t !== 'stk' ? '<button data-pe="" style="font-size:11px;font-weight:800">없음</button>' : '') + EMO[S.cat].split(' ').map(e => `<button data-pe="${e}">${e}</button>`).join('');
    pk.classList.add('on'); };
  const closePick = () => { pk.classList.remove('on'); S.pickFor = null; };
  pk.addEventListener('click', e => { if (e.target === pk) return closePick(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('pc' in d) closePick(); else if (d.cat) { S.cat = d.cat; openPick(S.pickFor); }
    else if (d.pe !== undefined && S.draft) { if (S.pickFor === 'stk') { if (S.draft.stickers.length < 24) S.draft.stickers.push(d.pe); drawStk(); } else { S.draft.photos[S.pickFor].emo = d.pe; drawSlots(); closePick(); } } });
  const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.multiple = true; fileIn.hidden = true; document.body.appendChild(fileIn);
  fileIn.addEventListener('change', () => { putFiles(fileIn.files, S.slotFor); S.slotFor = null; fileIn.value = ''; });
  document.addEventListener('paste', e => { if (S.mode !== 'write' || !S.draft || !B || !document.body.contains(B)) return; const fs = [...((e.clipboardData && e.clipboardData.files) || [])]; if (fs.length) { e.preventDefault(); putFiles(fs); } });

  /* ---------- 창 열기 ---------- */
  function bind(b) {
    b.addEventListener('click', e => { const t = e.target.closest('button'); if (!t || !b.contains(t)) return; const d = t.dataset; e.stopPropagation();
      if (d.tab) { if (d.tab === 'write' && S.mode !== 'write') edit(); else if (d.tab === 'view' && S.mode !== 'view') leave(); }
      else if ('new' in d) edit();
      else if (d.ed) { const x = S.entries.find(q => q.id === d.ed); if (x) edit(x); }
      else if (d.ord) { S.order = d.ord; draw(); }
      else if (d.dz !== undefined) { const im = lb.querySelector('img'); im.onerror = /^diary\//.test(d.dz) ? () => { im.onerror = null; im.src = RAW + d.dz; } : null; im.src = d.dz; lb.querySelector('p').textContent = d.cap || ''; lb.classList.add('on'); }
      else if (d.pf !== undefined) { S.slotFor = +d.pf; fileIn.click(); }
      else if ('addslot' in d) { if (S.draft.photos.length < 20) { S.draft.photos.push({}); drawSlots(); } }
      else if (d.clr !== undefined) { const p = S.draft.photos[+d.clr]; if (p.temp) URL.revokeObjectURL(p.temp); S.draft.photos[+d.clr] = {}; drawSlots(); }
      else if (d.rm !== undefined) { const p = S.draft.photos.splice(+d.rm, 1)[0]; if (p && p.temp) URL.revokeObjectURL(p.temp); drawSlots(); }
      else if (d.swap !== undefined) { const i = +d.swap, a = S.draft.photos; [a[i - 1], a[i]] = [a[i], a[i - 1]]; drawSlots(); }
      else if (d.emo !== undefined) openPick(+d.emo);
      else if ('addstk' in d) openPick('stk');
      else if (d.us !== undefined) { S.draft.stickers.splice(+d.us, 1); drawStk(); }
      else if ('save' in d) save();
      else if ('cancel' in d) leave();
      else if ('del' in d) del();
    });
    b.addEventListener('input', e => { if (!S.draft) return; const t = e.target;
      if (t.dataset.f) { S.draft[t.dataset.f] = t.value; drawPreview(); }
      else if (t.dataset.cap !== undefined) { S.draft.photos[+t.dataset.cap].cap = t.value; drawPreview(); } });
    b.addEventListener('dragover', e => { const s = e.target.closest('.dy-slot'); if (!s) return; e.preventDefault(); s.classList.add('drag'); });
    b.addEventListener('dragleave', e => { const s = e.target.closest('.dy-slot'); if (s) s.classList.remove('drag'); });
    b.addEventListener('drop', e => { const s = e.target.closest('.dy-slot'); if (!s) return; e.preventDefault(); s.classList.remove('drag'); putFiles(e.dataTransfer.files, +s.dataset.slot); });
  }
  window.openDiary = (X, openWin, wins) => {
    if (typeof openWin !== 'function') return;
    const was = wins && wins.has('x-diary');
    const rec = openWin('x-diary', { icon: 'diary', title: (X && X.name) || 'Diary', sub: 'OFF THE RECORD / DIARY', task: 'Diary', cls: 'xwin dywin', x: 360, y: 60, w: 460, h: 640,
      render(b) { B = b; bind(b); draw(); } });
    if (rec && rec.body) B = rec.body;
    if (!was || !S.loaded) load().then(list => { S.entries = list; S.loaded = true; if (S.mode === 'view') draw(); });
    return rec;
  };
})();
