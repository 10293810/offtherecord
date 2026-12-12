/* =========================================================
   diary.js — 다꾸 다이어리 (APPLICATIONS 의 Diary 아이콘 → 홈페이지 안 큰 창)
   - 왼쪽 : 다이어리 한 장 (날짜·요일·날씨 머리말 + 모눈 종이)
            사진(폴라로이드)·스티커·마스킹테이프·글씨를 마음대로 붙이고 끌고 돌리고 키워요
   - 오른쪽 : 꾸미기 도구 (페이지 · 사진 · 스티커 · 테이프 · 글씨)
   - 저장 : diary.json (일기) + diary/ 폴더 (사진) — 꾸미기는 ?owner 모드에서만, 손님은 보기만
   ========================================================= */
(() => {
  const GH = { owner: '10293810', repo: 'offtherecord', branch: 'main', api: 'https://api.github.com' };
  const RAW = `https://raw.githubusercontent.com/${GH.owner}/${GH.repo}/${GH.branch}/`;
  const IS_OWNER = (() => { try { return localStorage.getItem('syOwner') === '1'; } catch (e) { return false; } })();
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pd = s => { const [y, m, d] = (s || today()).split('-').map(Number); return { y, m, d, w: new Date(y, m - 1, d).getDay() }; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const say = t => { try { toast({ title: 'DIARY', text: t, icon: 'diary' }); } catch (e) { console.log(t); } };
  const WK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], KD = ['일', '월', '화', '수', '목', '금', '토'];
  const WEATHER = ['☀️', '⛅', '☁️', '☔', '⛄'];
  const PAPERS = [['grid', '모눈'], ['line', '줄'], ['dot', '점'], ['plain', '무지']];
  const EMO = {
    '기분': '😊 😆 🥰 😍 🤭 😌 😎 🥹 😭 😤 😴 🤔 🫠 🥳 😇 🤤 🙃 😳 🫶 👍 ✌️',
    '하트': '❤️ 🩷 🧡 💛 💚 🩵 💙 💜 🤍 🖤 💕 💞 💗 💖 💘 💝 💌 ❣️',
    '반짝': '✨ ⭐ 🌟 💫 ⚡ 🫧 💎 🎀 🎈 🎉 🎁 👑 💯 🔥 ✅ ❗ ❓ 💤',
    '음식': '🍰 🎂 🧁 🍩 🍪 🍫 🍓 🍑 🍒 🍋 🍉 🍞 🍜 🍣 🍕 🍔 🍟 🌮 🍙 🍡 🧋 ☕ 🍦 🥤 🍺 🍷',
    '자연': '🌸 🌷 🌹 🌻 🌼 🍀 🌿 🍁 🍂 🌊 🌈 🌙 ☃️ ❄️ 🐶 🐱 🐰 🐻 🐥 🦋 🐳 🐾',
    '물건': '📷 🎧 🎵 🎶 🎸 🎤 🎮 📚 ✏️ 🖍️ 📌 📎 ✂️ 💡 🕯️ 🧸 💌 🎫 🛍️ 🧺',
    '장소': '🏠 🏫 🏛️ 🏯 🎡 🎢 🗼 🚌 🚆 ✈️ 🚲 🚗 🏕️ 🏖️ ⛰️ 🗻'
  };
  const TAPES = [
    ['mint', '민트', 'rgba(153,238,221,.78)'], ['sky', '하늘', 'rgba(170,214,250,.78)'], ['lav', '라벤더', 'rgba(210,196,246,.8)'],
    ['pink', '핑크', 'rgba(250,200,214,.8)'], ['butter', '버터', 'rgba(250,234,170,.82)'], ['gray', '그레이', 'rgba(205,210,218,.82)'],
    ['check', '깅엄', 'repeating-linear-gradient(0deg,rgba(153,238,221,.55) 0 5px,transparent 5px 10px),repeating-linear-gradient(90deg,rgba(153,238,221,.55) 0 5px,rgba(255,255,255,.55) 5px 10px)'],
    ['dots', '도트', 'radial-gradient(circle,rgba(255,255,255,.95) 1.6px,transparent 2px) 0 0/9px 9px,rgba(170,214,250,.8)'],
    ['stripe', '스트라이프', 'repeating-linear-gradient(-45deg,rgba(210,196,246,.85) 0 6px,rgba(255,255,255,.7) 6px 12px)'],
    ['star', '별', 'radial-gradient(circle,rgba(250,234,170,1) 1.4px,transparent 1.8px) 0 0/8px 8px,rgba(153,238,221,.7)']
  ];
  const TAPE = Object.fromEntries(TAPES.map(t => [t[0], t[2]]));
  const FONTS = [['hand', '손글씨', "'Gaegu',cursive"], ['pen', '펜글씨', "'Nanum Pen Script',cursive"], ['gothic', '고딕', "'Pretendard',sans-serif"]];
  const FONT = Object.fromEntries(FONTS.map(f => [f[0], f[2]]));
  const INKS = ['#2B2F36', '#309181', '#4E8FD6', '#8A72D6', '#E0708E', '#9AA0AA'];
  const STYLES = [['plain', '그냥'], ['memo', '메모지'], ['label', '라벨'], ['bubble', '말풍선']];

  /* ---------- 글꼴 · 디자인 ---------- */
  if (!document.getElementById('dk-font')) { const l = document.createElement('link'); l.id = 'dk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Nanum+Pen+Script&display=swap'; document.head.appendChild(l); }
  const st = document.createElement('style'); st.id = 'dk-css';
  st.textContent = `
.dkwin .win-b{padding:0!important;overflow:hidden}
.dk{display:flex;height:100%;font-family:'Pretendard',-apple-system,'Apple SD Gothic Neo',sans-serif;color:#2B2F36;letter-spacing:-.02em}
:where(.dk) *{box-sizing:border-box;min-width:0}
:where(.dk) button{font:inherit;color:inherit;letter-spacing:inherit;cursor:pointer;border:0;background:none}
:where(.dk) :is(input,textarea){font:inherit;color:inherit}
.dk-view{flex:1 1 auto;display:flex;flex-direction:column;position:relative;background:#EEEFF2;background-image:radial-gradient(38% 34% at 22% 14%,rgba(92,214,190,.2),transparent 70%),radial-gradient(32% 30% at 86% 74%,rgba(92,214,190,.14),transparent 70%),radial-gradient(circle,rgba(14,15,18,.09) 1px,transparent 1.4px);background-size:auto,auto,16px 16px}
.dk-cross{position:absolute;width:18px;height:18px;pointer-events:none;opacity:.35}
.dk-cross::before,.dk-cross::after{content:"";position:absolute;background:#16202A}.dk-cross::before{left:8.5px;top:0;width:1px;height:18px}.dk-cross::after{top:8.5px;left:0;height:1px;width:18px}
.dk-vtx{position:absolute;right:8px;bottom:22px;writing-mode:vertical-rl;font-size:9.5px;font-weight:700;color:#8B919A;letter-spacing:.02em;pointer-events:none}
.dk-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 0;flex-wrap:wrap;position:relative;z-index:3}
.dk-gp{display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),0 12px 28px -18px rgba(14,15,18,.4);backdrop-filter:blur(18px) saturate(1.5);-webkit-backdrop-filter:blur(18px) saturate(1.5)}
.dk-gp button{height:32px;min-width:32px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:800;color:#6A7079;white-space:nowrap}
.dk-gp button.on{background:#16202A;color:#fff}
.dk-gp button:disabled{opacity:.3;cursor:default}
.dk-gp b{min-width:96px;text-align:center;font-size:12.5px;font-weight:900;letter-spacing:-.04em}
.dk-gp i{width:1px;height:16px;background:rgba(14,15,18,.1);margin:0 2px}
.dk-stage{flex:1 1 auto;display:grid;place-items:center;padding:12px;min-height:0;position:relative}
.dk-acts{display:flex;justify-content:center;padding:0 14px 16px;position:relative;z-index:3}
.dk-acts .dk-gp button.mint{background:#99EEDD;color:#16202A}
/* 다이어리 종이 */
.dk-page{position:relative;width:var(--pw,420px);aspect-ratio:3/4;background:#FFFEFB;border-radius:4px 14px 14px 4px;box-shadow:0 2px 0 #E9E6DF,0 4px 0 #F6F4EF,0 6px 0 #E9E6DF,0 30px 50px -24px rgba(40,50,60,.45);overflow:hidden;--u:calc(var(--pw,420px)/100);user-select:none;-webkit-user-select:none}
.dk-page.dk-edit{touch-action:none}
.dk-page::before{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--u)*5);background:repeating-linear-gradient(180deg,transparent 0 calc(var(--u)*3.2),#D8DCE2 calc(var(--u)*3.2) calc(var(--u)*3.9),transparent calc(var(--u)*3.9) calc(var(--u)*6));opacity:.9;z-index:1}
.dk-paper{position:absolute;left:calc(var(--u)*7);right:calc(var(--u)*4);top:calc(var(--u)*24);bottom:calc(var(--u)*4)}
.dk-paper.grid{background-image:linear-gradient(rgba(122,205,190,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(122,205,190,.28) 1px,transparent 1px);background-size:calc(var(--u)*4.4) calc(var(--u)*4.4)}
.dk-paper.line{background-image:linear-gradient(transparent calc(var(--u)*5.6 - 1px),rgba(122,180,205,.4) calc(var(--u)*5.6 - 1px));background-size:100% calc(var(--u)*5.6)}
.dk-paper.dot{background-image:radial-gradient(circle,rgba(120,130,145,.35) 1px,transparent 1.4px);background-size:calc(var(--u)*4.4) calc(var(--u)*4.4)}
.dk-hd{position:absolute;left:calc(var(--u)*7);right:calc(var(--u)*4);top:calc(var(--u)*4);height:calc(var(--u)*18);border-bottom:1.5px dashed #DADDE3;font-family:'Gaegu',cursive;color:#2B2F36}
.dk-date{position:absolute;left:0;top:0;font-size:calc(var(--u)*9);font-weight:700;line-height:1;letter-spacing:-.02em}
.dk-date small{font-size:calc(var(--u)*4.4);color:#9AA0AA;margin-left:calc(var(--u)*1)}
.dk-wk{position:absolute;left:0;top:calc(var(--u)*10.6);display:flex;gap:calc(var(--u)*1.2);font-family:'Pretendard',sans-serif;font-size:calc(var(--u)*2.6);font-weight:800;color:#B4B9C2}
.dk-wk i{font-style:normal;width:calc(var(--u)*4.4);height:calc(var(--u)*4.4);display:grid;place-items:center;border-radius:50%}
.dk-wk i:first-child{color:#E8A0B2}
.dk-wk i.on{color:#1F3A35;background:#99EEDD}
.dk-we{position:absolute;right:0;top:calc(var(--u)*.4);display:flex;gap:calc(var(--u)*.6);font-size:calc(var(--u)*4.2)}
.dk-we span{opacity:.22;filter:grayscale(1)}.dk-we span.on{opacity:1;filter:none}
.dk-title{position:absolute;right:0;top:calc(var(--u)*8.4);max-width:62%;text-align:right;font-size:calc(var(--u)*5);font-weight:700;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dk-title.ph{color:#C9CDD3;font-weight:400}
.dk-items{position:absolute;inset:0;z-index:2}
.dk-it{position:absolute;transform:translate(-50%,-50%) rotate(var(--r,0deg))}
.dk-edit .dk-it{cursor:grab;touch-action:none}
.dk-it.dk-on{outline:1.5px dashed #309181;outline-offset:calc(var(--u)*1)}
.dk-pol{background:#fff;padding:calc(var(--u)*2) calc(var(--u)*2) 0;box-shadow:0 calc(var(--u)*.8) calc(var(--u)*2.4) rgba(40,50,60,.22);cursor:zoom-in}
.dk-pol img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:#EEF0F3;pointer-events:none}
.dk-pol p{margin:0;min-height:calc(var(--u)*7);padding:calc(var(--u)*1.2) calc(var(--u)*.6) calc(var(--u)*1.6);font-family:'Gaegu',cursive;font-size:calc(var(--u)*3.6);line-height:1.15;color:#3A3E46;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere}
.dk-pol.dk-sq{padding-bottom:calc(var(--u)*2)}.dk-pol.dk-sq p{display:none}
.dk-emo{line-height:1;filter:drop-shadow(0 calc(var(--u)*.4) calc(var(--u)*.6) rgba(40,50,60,.25))}
.dk-tape{height:calc(var(--u)*5.2);clip-path:polygon(0 8%,3% 0,6% 10%,9% 0,100% 0,97% 12%,100% 25%,97% 38%,100% 50%,97% 62%,100% 75%,97% 88%,100% 100%,9% 100%,6% 90%,3% 100%,0 92%,3% 80%,0 66%,3% 52%,0 38%,3% 24%)}
.dk-txt{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.25}
.dk-txt.dk-s-memo{background:#F3FBF8;padding:calc(var(--u)*2.4) calc(var(--u)*2.6);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.6) rgba(40,50,60,.15)}
.dk-txt.dk-s-label{background:#2E3138;color:#fff!important;padding:calc(var(--u)*.8) calc(var(--u)*2.2);border-radius:calc(var(--u)*.6)}
.dk-txt.dk-s-bubble{background:#fff;border:1.5px solid currentColor;padding:calc(var(--u)*1.6) calc(var(--u)*2.4);border-radius:calc(var(--u)*5)}
.dk-h{position:absolute;width:30px;height:30px;border-radius:50%;background:#2E3138;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:5;touch-action:none;transform:translate(-50%,-50%)}
.dk-h.rot{background:#99EEDD;color:#1F3A35;cursor:nwse-resize}
.dk-empty{position:absolute;left:12%;right:12%;top:56%;transform:translateY(-50%);text-align:center;font-family:'Gaegu',cursive;color:#B4B9C2;font-size:calc(var(--u)*5);line-height:1.3;z-index:1;pointer-events:none}
/* 도구 (PairShot 에디터 느낌) */
.dk-side{flex:0 0 360px;display:flex;flex-direction:column;min-height:0;background:#EEEFF2;background-image:radial-gradient(70% 30% at 0% 0%,rgba(92,214,190,.18),transparent 70%),radial-gradient(60% 26% at 100% 60%,rgba(92,214,190,.1),transparent 70%),radial-gradient(circle,rgba(14,15,18,.09) 1px,transparent 1.4px);background-size:auto,auto,16px 16px;box-shadow:8px 0 40px -24px rgba(14,15,18,.3);position:relative;z-index:2;letter-spacing:-.03em}
.dk-pane{flex:1 1 auto;overflow:auto;padding:14px 14px 18px}
.dk-chiprow{display:flex;align-items:center;justify-content:space-between;height:36px;padding:0 4px 0 13px;border-radius:999px;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),inset 0 0 0 1px rgba(14,15,18,.08);font-size:10.5px;font-weight:700;color:#6A7079}
.dk-chiprow span{display:flex;align-items:center;gap:7px}.dk-chiprow span::before{content:"";width:6px;height:6px;border-radius:50%;background:#5CD6BE;box-shadow:0 0 0 3px rgba(92,214,190,.25)}
.dk-chiprow b{height:28px;padding:0 11px;border-radius:999px;background:#16202A;color:#fff;display:grid;place-items:center;font-size:10.5px;font-weight:900}
.dk-etitle{margin:18px 4px 0;font-size:21px;font-weight:900;letter-spacing:-.06em}
.dk-etitle em{font-style:normal;background:#16202A;color:#fff;padding:1px 6px;border-radius:4px}
.dk-ruler{height:11px;margin:12px 2px 14px;opacity:.45;background:repeating-linear-gradient(90deg,#8B919A 0 1px,transparent 1px 8px) bottom/100% 5px no-repeat,repeating-linear-gradient(90deg,#16202A 0 1px,transparent 1px 40px) bottom/100% 10px no-repeat}
.dk-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:4px;border-radius:999px;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),inset 0 0 0 1px rgba(14,15,18,.08)}
.dk-tabs button{height:38px;border-radius:999px;font-size:12px;font-weight:800;color:#6A7079}
.dk-tabs button.on{background:#16202A;color:#fff;box-shadow:0 8px 16px -10px rgba(14,15,18,.7)}
.dk-cards{counter-reset:dkn}
.dk-pc{margin-top:12px;padding:15px 15px 16px;border-radius:22px;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),inset 0 1px 0 #fff,0 22px 44px -32px rgba(14,15,18,.4);backdrop-filter:blur(20px) saturate(1.5);-webkit-backdrop-filter:blur(20px) saturate(1.5);counter-increment:dkn}
.dk-pc.mintc{background:rgba(234,250,246,.75)}
.dk-pct{display:flex;align-items:center;gap:6px;padding-bottom:11px;font-size:13.5px;font-weight:900;letter-spacing:-.05em}
.dk-pct::before{content:"✦";color:#309181;font-size:14px}
.dk-pct::after{content:"№ " counter(dkn,decimal-leading-zero);margin-left:auto;font-size:10.5px;font-weight:800;color:#8B919A;letter-spacing:0}
.dk-lab{display:block;font-size:11.5px;font-weight:800;margin:10px 0 6px}.dk-lab:first-of-type{margin-top:0}
.dk-in{width:100%;border:0;border-radius:14px;padding:10px 13px;font-size:16px;font-weight:600;background:#fff;box-shadow:inset 0 0 0 1px rgba(14,15,18,.08);outline:none}
.dk-in:focus{box-shadow:inset 0 0 0 1.5px #5CD6BE}
textarea.dk-in{min-height:84px;resize:vertical;line-height:1.5}
.dk-seg{display:flex;flex-wrap:wrap;gap:2px;padding:4px;border-radius:22px;background:rgba(255,255,255,.5);box-shadow:inset 0 0 0 1px rgba(14,15,18,.08)}
.dk-seg button{flex:1 0 auto;height:36px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:800;color:#3A3E46}
.dk-seg button.on{background:#16202A;color:#fff;box-shadow:0 8px 16px -10px rgba(14,15,18,.7)}
.dk-we2 button{font-size:20px}
.dk-big{width:100%;height:46px;border-radius:999px;background:#16202A;color:#fff;font-size:13.5px;font-weight:800;box-shadow:0 14px 26px -14px rgba(14,15,18,.7)}
.dk-big.mint{background:#99EEDD;color:#16202A;box-shadow:0 14px 26px -16px rgba(48,145,129,.6)}
.dk-big.line{background:rgba(255,255,255,.8);color:#3A3E46;box-shadow:inset 0 0 0 1px rgba(14,15,18,.1)}
.dk-big:disabled{opacity:.55}
.dk-tip{display:flex;gap:5px;margin:11px 2px 0;font-size:11.5px;line-height:1.5;color:#6A7079}
.dk-tip b{color:#16202A}
.dk-eg{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:2px;margin-top:10px}
.dk-eg button{height:42px;border-radius:12px;font-size:24px}
.dk-eg button:hover{background:#fff}
.dk-tg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.dk-tg button{height:44px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1px rgba(14,15,18,.08);display:flex;align-items:center;gap:10px;padding:0 10px;font-size:12px;font-weight:800;color:#3A3E46}
.dk-tg button i{flex:1;height:16px;clip-path:polygon(0 10%,4% 0,100% 0,96% 25%,100% 50%,96% 75%,100% 100%,4% 100%,0 90%,4% 70%,0 50%,4% 30%)}
.dk-inks{display:flex;gap:9px;padding:2px}
.dk-inks button{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.7)}
.dk-inks button.on{outline:2px solid #16202A;outline-offset:2px}
.dk-row{display:flex;align-items:center;gap:8px;margin-top:9px;font-size:11.5px;font-weight:800;color:#16202A}
.dk-row input[type=range]{flex:1;accent-color:#16202A}
.dk-mini{height:30px;padding:0 11px;border-radius:999px;background:rgba(255,255,255,.85);font-size:11.5px;font-weight:700;color:#6A7079;box-shadow:inset 0 0 0 1px rgba(14,15,18,.08)}
.dk-mini.del{color:#D2546E}
.dk-minis{display:flex;flex-wrap:wrap;gap:5px;margin-top:11px}
.dk-list{display:grid;gap:8px}
.dk-li{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;padding:9px 10px 9px 9px;border-radius:16px;background:rgba(255,255,255,.45);border:1.5px dashed rgba(14,15,18,.2)}
.dk-li.on{border:1.5px solid #16202A;background:rgba(255,255,255,.75)}
.dk-li b{font-family:'Gaegu',cursive;font-size:21px;font-weight:700;line-height:1}
.dk-li span{font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dk-li small{height:22px;padding:0 9px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgba(14,15,18,.14);color:#8B919A;font-size:10.5px;font-weight:800;display:inline-flex;align-items:center;white-space:nowrap}
.dk-foot{padding:12px 14px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dk-foot em{width:100%;font-style:normal;font-size:11.5px;color:#D2546E;font-weight:700;text-align:center}
.dk-foot em:empty{display:none}
.dk-lb{position:fixed;inset:0;z-index:99990;background:rgba(11,16,21,.92);display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}
.dk-lb.on{display:flex}
.dk-lb img{max-width:100%;max-height:80vh;border-radius:6px}
.dk-lb p{margin:0;color:#fff;font:400 22px 'Gaegu',cursive;text-align:center;white-space:pre-wrap}
.dk-lb button{position:absolute;top:16px;right:16px;height:36px;padding:0 14px;border-radius:999px;border:0;background:#fff;color:#2E3138;font:800 12px 'Pretendard',sans-serif;cursor:pointer}
@media (max-width:720px){.dk{flex-direction:column;overflow:auto}.dk-view{flex:none;order:-1}.dk-stage{flex:none}.dk-side{flex:none;box-shadow:none}.dk-pane{overflow:visible}.dk-vtx,.dk-cross{display:none}}
`;
  if (!document.getElementById('dk-css')) document.head.appendChild(st);

  /* ---------- 저장 (GitHub) ---------- */
  const tokenOf = () => { let t = ''; try { t = localStorage.getItem('gh-token') || ''; } catch (e) {}
    if (!t) { t = (prompt('GitHub 토큰을 붙여 넣어 주세요.\n(홈페이지 저장할 때 쓰는 토큰과 같아요)') || '').trim(); if (t) try { localStorage.setItem('gh-token', t); } catch (e) {} } return t; };
  const H = t => ({ Authorization: 'Bearer ' + t, Accept: 'application/vnd.github+json' });
  const cURL = p => `${GH.api}/repos/${GH.owner}/${GH.repo}/contents/${p}`;
  const b64 = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = c => new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g, '')), ch => ch.charCodeAt(0)));
  const fail = r => Promise.reject(Object.assign(new Error('HTTP ' + r.status), { status: r.status }));
  const put = (t, path, content, msg) => fetch(cURL(path) + '?ref=' + GH.branch + '&t=' + Date.now(), { headers: H(t), cache: 'no-store' })
    .then(r => r.ok ? r.json() : (r.status === 404 ? null : fail(r)))
    .then(cur => fetch(cURL(path), { method: 'PUT', headers: H(t), body: JSON.stringify(Object.assign({ message: msg, content, branch: GH.branch }, cur && cur.sha ? { sha: cur.sha } : {})) }))
    .then(r => r.ok ? r.json() : fail(r));
  const toB64 = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  const shrink = file => (async () => { try { const bm = await createImageBitmap(file, { imageOrientation: 'from-image' }); const k = Math.min(1, 1200 / Math.max(bm.width, bm.height));
    const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .86)); } catch (e) { return file; } })();
  const load = () => {
    let t = ''; try { t = localStorage.getItem('gh-token') || ''; } catch (e) {}
    const pub = () => fetch('diary.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : { entries: [] });
    const p = IS_OWNER && t ? fetch(cURL('diary.json') + '?ref=' + GH.branch + '&t=' + Date.now(), { headers: H(t), cache: 'no-store' })
      .then(r => r.ok ? r.json().then(j => JSON.parse(unb64(j.content))) : (r.status === 404 ? { entries: [] } : pub())).catch(pub) : pub();
    return p.then(j => (j && Array.isArray(j.entries)) ? j.entries.filter(e => e && e.id) : []).catch(() => []);
  };

  /* ---------- 상태 ---------- */
  const S = { entries: [], loaded: false, cur: null, edit: false, draft: null, dirty: false, sel: null, tab: 'page', cat: '기분', font: 'hand', ink: INKS[0], tstyle: 'plain', busy: false, delAsk: false };
  let B = null, ro = null;
  const blank = () => ({ id: uid(), date: today(), title: '', weather: '', paper: 'grid', items: [], isNew: true });
  const sorted = () => S.entries.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.updated || 0) - (b.updated || 0));
  const page = () => S.edit && S.draft ? S.draft : (S.entries.find(e => e.id === S.cur) || null);
  const srcOf = it => it.temp || it.src || '';
  const imgTag = it => { const s = srcOf(it); return `<img src="${E(s)}" alt=""${/^diary\//.test(s) ? ` onerror="this.onerror=null;this.src='${RAW}${E(s)}'"` : ''}>`; };
  const touch = () => { S.dirty = true; const f = B && B.querySelector('.dk-foot em'); if (f) f.textContent = '저장 안 됨'; };

  /* ---------- 그리기 ---------- */
  const itemHTML = it => {
    const pos = `left:${it.x}%;top:${it.y}%;--r:${it.r || 0}deg;z-index:${it.z || 1};`;
    const sel = S.edit && S.sel === it.id ? ' dk-on' : '';
    if (it.t === 'photo') return `<div class="dk-it dk-pol${it.cap ? '' : ' dk-sq'}${sel}" data-id="${it.id}" style="${pos}width:${it.w}%">${imgTag(it)}<p>${E(it.cap || '')}</p></div>`;
    if (it.t === 'emo') return `<div class="dk-it dk-emo${sel}" data-id="${it.id}" style="${pos}font-size:calc(var(--u)*${it.s})">${E(it.v)}</div>`;
    if (it.t === 'tape') return `<div class="dk-it dk-tape${sel}" data-id="${it.id}" style="${pos}width:${it.w}%;background:${TAPE[it.c] || TAPE.mint}"></div>`;
    if (it.t === 'text') return `<div class="dk-it dk-txt dk-s-${E(it.st || 'plain')}${sel}" data-id="${it.id}" style="${pos}width:${it.w}%;font-family:${FONT[it.f] || FONT.hand};font-size:calc(var(--u)*${it.s});color:${E(it.c || INKS[0])};text-align:${it.st === 'label' || it.st === 'bubble' ? 'center' : 'left'}">${E(it.v)}</div>`;
    return '';
  };
  const pageHTML = p => {
    if (!p) return `<div class="dk-page"><div class="dk-paper grid" style="top:6%"></div><div class="dk-empty">${S.loaded ? (IS_OWNER ? '아직 일기가 없어요<br>「＋ 새 페이지」로 첫 장을 채워 볼까요?' : '아직 일기가 없어요') : '불러오는 중…'}</div></div>`;
    const { y, m, d, w } = pd(p.date);
    return `<div class="dk-page${S.edit ? ' dk-edit' : ''}">
      <div class="dk-hd"><div class="dk-date">${p2(m)}. ${p2(d)}<small>${y}</small></div>
        <div class="dk-wk">${WK.map((k, i) => `<i class="${i === w ? 'on' : ''}">${k}</i>`).join('')}</div>
        <div class="dk-we">${WEATHER.map(x => `<span class="${p.weather === x ? 'on' : ''}">${x}</span>`).join('')}</div>
        <div class="dk-title${p.title ? '' : ' ph'}">${p.title ? E(p.title) : (S.edit ? '오늘의 제목' : '')}</div></div>
      <div class="dk-paper ${E(p.paper || 'grid')}"></div>
      <div class="dk-items">${(p.items || []).slice().sort((a, b) => (a.z || 1) - (b.z || 1)).map(itemHTML).join('')}</div>
      ${S.edit && !(p.items || []).length ? '<div class="dk-empty">사진 · 스티커 · 테이프 · 글씨를<br>골라 붙여 보세요 ✏️</div>' : ''}
    </div>`;
  };
  function fit() { const stg = B && B.querySelector('.dk-stage'); if (!stg) return; const pg = stg.querySelector('.dk-page'); if (!pg) return;
    const W = stg.clientWidth - 24, Hh = stg.clientHeight - 24; const mob = matchMedia('(max-width:720px)').matches;
    const pw = Math.floor(mob ? Math.min(W, 520) : Math.min(W, Hh * .75)); pg.style.setProperty('--pw', Math.max(220, pw) + 'px'); drawHandles(); }
  function drawPage() { const stg = B && B.querySelector('.dk-stage'); if (!stg) return; stg.innerHTML = pageHTML(page()); fit(); }
  function drawHandles() {
    const stg = B && B.querySelector('.dk-stage'); if (!stg) return; stg.querySelectorAll('.dk-h').forEach(h => h.remove());
    if (!S.edit || !S.sel) return; const el = stg.querySelector(`.dk-it[data-id="${S.sel}"]`); if (!el) return;
    const sr = stg.getBoundingClientRect(), r = el.getBoundingClientRect();
    const mk = (cls, txt, x, y, lab, k) => { const h = document.createElement('button'); h.className = 'dk-h ' + cls; h.textContent = txt; h.dataset.h = k; h.setAttribute('aria-label', lab);
      h.style.left = clamp(x - sr.left, 16, sr.width - 16) + 'px'; h.style.top = clamp(y - sr.top, 16, sr.height - 16) + 'px'; stg.appendChild(h); };
    mk('rot', '↻', r.right + 4, r.bottom + 4, '돌리고 크기 바꾸기', 'rot');
    mk('x', '✕', r.right + 4, r.top - 4, '지우기', 'del');
  }
  const navHTML = () => { const L = sorted(), p = page(), i = p ? L.findIndex(e => e.id === p.id) : -1;
    const lab = p ? (() => { const { m, d, w } = pd(p.date); return `${m}월 ${d}일 (${KD[w]})`; })() : '—';
    return `<div class="dk-gp"><button data-go="-1" ${S.edit || i <= 0 ? 'disabled' : ''} aria-label="이전 장">‹</button><b>${lab}</b><button data-go="1" ${S.edit || i < 0 || i >= L.length - 1 ? 'disabled' : ''} aria-label="다음 장">›</button></div>`; };
  const HEAD = `<div class="dk-chiprow"><span>DIARY · Scrapbook</span><b>OTR</b></div><div class="dk-etitle">나의 <em>다꾸</em> 다이어리</div><div class="dk-ruler"></div>`;
  function draw() {
    if (!B) return;
    const tabs = S.edit ? `<div class="dk-tabs">${[['page', '페이지'], ['photo', '사진'], ['emo', '스티커'], ['tape', '테이프'], ['text', '글씨']].map(([k, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : '';
    const side = `<aside class="dk-side"><div class="dk-pane"><div class="dk-phead">${HEAD}${tabs}</div><div class="dk-body"></div></div>
      ${S.edit ? `<div class="dk-foot"><em>${S.dirty ? '● 저장 안 된 꾸미기가 있어요' : ''}</em><button class="dk-big line" data-act="cancel" style="flex:0 0 92px">나가기</button><button class="dk-big" data-act="save" style="flex:1" ${S.busy ? 'disabled' : ''}>${S.busy ? '저장하는 중…' : '저장하기'}</button></div>` : ''}</aside>`;
    const acts = S.edit ? `<div class="dk-gp"><button class="mint" data-act="addphoto">＋ 사진</button><button data-tab="emo">스티커</button><button data-tab="tape">테이프</button><button data-tab="text">글씨</button></div>`
      : (IS_OWNER ? `<div class="dk-gp"><button class="on" data-act="new">＋ 새 페이지</button>${page() ? '<button data-mode="edit">이 페이지 꾸미기</button>' : ''}</div>` : '');
    B.innerHTML = `<div class="dk">${side}<div class="dk-view"><i class="dk-cross" style="left:12px;top:60px"></i><i class="dk-cross" style="right:12px;top:60px"></i><i class="dk-cross" style="left:12px;bottom:12px"></i><span class="dk-vtx">@offtherecord — DIARY EDITOR</span>
      <div class="dk-top">${navHTML()}${IS_OWNER ? `<div class="dk-gp"><button data-mode="view" class="${S.edit ? '' : 'on'}">보기</button><button data-mode="edit" class="${S.edit ? 'on' : ''}">꾸미기</button></div>` : ''}</div>
      <div class="dk-stage"></div><div class="dk-acts">${acts}</div></div></div>`;
    drawPage(); drawPane();
    if (ro) ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(B.querySelector('.dk-stage'));
  }
  const card = (title, html, cls) => `<section class="dk-pc${cls ? ' ' + cls : ''}"><div class="dk-pct">${title}</div>${html}</section>`;
  const seg = (items, cur, key, extra) => `<div class="dk-seg${extra || ''}">${items.map(([k, l, st]) => `<button data-${key}="${E(k)}" class="${cur === k ? 'on' : ''}"${st ? ` style="${st}"` : ''}>${l}</button>`).join('')}</div>`;
  function drawPane() {
    const pane = B && B.querySelector('.dk-body'); if (!pane) return; const p = page();
    if (!S.edit) {
      const L = sorted().reverse();
      pane.innerHTML = `<div class="dk-cards">${card(`일기 목록 <span style="color:#8B919A;font-weight:700;font-size:11.5px">${L.length}장</span>`, L.length ? `<div class="dk-list">${L.map(e => { const { m, d, w } = pd(e.date); return `<button class="dk-li${e.id === (p || {}).id ? ' on' : ''}" data-open="${E(e.id)}"><b>${p2(m)}.${p2(d)}</b><span>${E(e.title || KD[w] + '요일의 일기')}</span><small>${e.weather ? e.weather + ' ' : ''}📷 ${(e.items || []).filter(x => x.t === 'photo').length}</small></button>`; }).join('')}</div>` : `<p class="dk-tip" style="margin:0">${S.loaded ? '아직 쓴 일기가 없어요.' : '불러오는 중…'}</p>`)}</div>
      ${IS_OWNER ? '<p class="dk-tip">💬 페이지를 고르고 <b>꾸미기</b>를 누르면 사진·스티커·테이프·글씨를 붙일 수 있어요.</p>' : ''}`;
      return;
    }
    const it = S.sel && (p.items || []).find(x => x.id === S.sel);
    let out = '';
    if (it) {
      const name = { photo: '사진', emo: '스티커', tape: '테이프', text: '글씨' }[it.t];
      const size = it.t === 'emo' || it.t === 'text'
        ? `<div class="dk-row">크기<input type="range" min="${it.t === 'emo' ? 4 : 2.6}" max="${it.t === 'emo' ? 30 : 12}" step=".2" value="${it.s}" data-p="s"></div>${it.t === 'text' ? `<div class="dk-row">너비<input type="range" min="10" max="90" step="1" value="${it.w}" data-p="w"></div>` : ''}`
        : `<div class="dk-row">크기<input type="range" min="${it.t === 'tape' ? 8 : 18}" max="${it.t === 'tape' ? 80 : 90}" step="1" value="${it.w}" data-p="w"></div>`;
      out += card(`선택한 ${name}`, `${it.t === 'photo' ? `<input class="dk-in" data-p="cap" maxlength="40" placeholder="사진 밑 한마디 (비우면 사진만)" value="${E(it.cap || '')}">` : ''}${it.t === 'text' ? `<textarea class="dk-in" data-p="v" maxlength="300">${E(it.v)}</textarea>` : ''}
        ${size}<div class="dk-row">회전<input type="range" min="-45" max="45" step="1" value="${it.r || 0}" data-p="r"></div>
        <div class="dk-minis"><button class="dk-mini" data-act="front">맨 앞으로</button><button class="dk-mini" data-act="back">맨 뒤로</button><button class="dk-mini" data-act="dup">복사</button><button class="dk-mini del" data-act="del">지우기</button></div>`, 'mintc');
    }
    if (S.tab === 'page') out += card('날짜 · 제목', `<label class="dk-lab">날짜</label><input class="dk-in" type="date" data-pg="date" value="${E(p.date)}"><label class="dk-lab">제목 <span style="color:#8B919A;font-weight:600">(선택)</span></label><input class="dk-in" data-pg="title" maxlength="24" placeholder="예: 바다 보고 온 날" value="${E(p.title || '')}">`)
      + card('오늘 날씨', seg(WEATHER.map(x => [x, x]), p.weather, 'wx', ' dk-we2'))
      + card('종이', seg(PAPERS, p.paper || 'grid', 'paper'))
      + (p.isNew ? '' : card('이 페이지', `<button class="dk-big line" data-act="delpage" style="color:#D2546E">${S.delAsk ? '정말 지울까요? 한 번 더 누르기' : '이 페이지 지우기'}</button>`));
    if (S.tab === 'photo') out += card('사진 붙이기', `<button class="dk-big mint" data-act="addphoto">＋ 사진 고르기 (여러 장 가능)</button><p class="dk-tip">💬 폴라로이드로 붙어요 · 끌어서 옮기기 · <b>↻</b> 끌면 돌리기+크기 · Ctrl+V</p>`);
    if (S.tab === 'emo') out += card('이모지 스티커', `${seg(Object.keys(EMO).map(k => [k, k]), S.cat, 'cat')}<div class="dk-eg">${EMO[S.cat].split(' ').map(x => `<button data-emo="${x}">${x}</button>`).join('')}</div><p class="dk-tip">💬 누르면 종이에 붙어요. 여러 번 눌러도 돼요.</p>`);
    if (S.tab === 'tape') out += card('마스킹테이프', `<div class="dk-tg">${TAPES.map(([k, l, bg]) => `<button data-tape="${k}"><i style="background:${bg}"></i>${l}</button>`).join('')}</div><p class="dk-tip">💬 사진 모서리에 비스듬히 붙이면 예뻐요.</p>`);
    if (S.tab === 'text') out += card('글씨 쓰기', `<textarea class="dk-in" id="dkT" maxlength="300" placeholder="오늘 있었던 일, 하고 싶은 말…"></textarea><button class="dk-big" data-act="addtext" style="margin-top:10px">＋ 종이에 붙이기</button>`)
      + card('모양 · 글씨체 · 색', `<span class="dk-lab">모양</span>${seg(STYLES, S.tstyle, 'ts')}<span class="dk-lab" style="margin-top:12px">글씨체</span>${seg(FONTS.map(([k, l, f]) => [k, l, `font-family:${f};font-size:${k === 'gothic' ? 12 : 16}px`]), S.font, 'font')}<span class="dk-lab" style="margin-top:12px">색</span><div class="dk-inks">${INKS.map(c => `<button data-ink="${c}" class="${S.ink === c ? 'on' : ''}" style="background:${c}" aria-label="글씨 색"></button>`).join('')}</div>`);
    pane.innerHTML = `<div class="dk-cards">${out}</div>`;
  }

  /* ---------- 꾸미기 동작 ---------- */
  const maxZ = () => Math.max(1, ...(S.draft.items || []).map(x => x.z || 1));
  const add = it => { it.id = uid(); it.z = maxZ() + 1; S.draft.items.push(it); S.sel = it.id; touch(); drawPage(); drawPane(); };
  const spot = () => ({ x: rnd(30, 70), y: rnd(42, 72), r: Math.round(rnd(-8, 8)) });
  function startEdit(newPage) {
    const cur = S.entries.find(e => e.id === S.cur);
    S.draft = newPage || !cur ? blank() : JSON.parse(JSON.stringify(cur)); if (!S.draft.items) S.draft.items = [];
    S.edit = true; S.dirty = !!(newPage || !cur); S.sel = null; S.delAsk = false; S.tab = newPage || !cur ? 'page' : 'photo'; draw();
  }
  function stopEdit(force) {
    if (!force && S.dirty && !confirm('저장하지 않은 꾸미기가 있어요. 그래도 나갈까요?')) return;
    ((S.draft && S.draft.items) || []).forEach(it => it.temp && URL.revokeObjectURL(it.temp));
    S.edit = false; S.draft = null; S.sel = null; S.dirty = false; if (!S.entries.find(e => e.id === S.cur)) S.cur = (sorted().slice(-1)[0] || {}).id || null; draw();
  }
  function addFiles(files) { files = [...files].filter(f => /^image\//.test(f.type)); if (!files.length || !S.draft) return;
    const n0 = S.draft.items.filter(x => x.t === 'photo').length;
    files.forEach((f, i) => { const k = n0 + i, sp = spot(); add({ t: 'photo', temp: URL.createObjectURL(f), file: f, cap: '', w: 38, x: k % 2 ? 68 : 32, y: clamp(44 + (Math.floor(k / 2) % 3) * 20 + rnd(-3, 3), 40, 85), r: sp.r }); });
    S.tab = 'photo'; draw(); }
  async function save() {
    if (S.busy || !S.draft) return; const tok = tokenOf(); if (!tok) { say('GitHub 토큰이 있어야 저장할 수 있어요'); return; }
    S.busy = true; const btn = B.querySelector('[data-act="save"]'); const lab = t => { if (btn) btn.textContent = t; }; if (btn) btn.disabled = true;
    try {
      const d = S.draft, photos = d.items.filter(x => x.t === 'photo' && x.file);
      for (let i = 0; i < photos.length; i++) { const it = photos[i]; lab(`사진 올리는 중 ${i + 1}/${photos.length}`);
        const path = `diary/${d.id}-${uid()}.jpg`; await put(tok, path, await toB64(await shrink(it.file)), '일기 사진: ' + path); it.src = path; delete it.file; }
      lab('일기 저장하는 중…');
      const rec = { id: d.id, date: d.date || today(), title: (d.title || '').trim(), weather: d.weather || '', paper: d.paper || 'grid', updated: Date.now(),
        items: d.items.map(({ temp, file, ...x }) => { const o = {}; for (const k in x) if (x[k] !== '' && x[k] != null) o[k] = typeof x[k] === 'number' ? Math.round(x[k] * 10) / 10 : x[k]; return o; }) };
      const fresh = await load(); const next = fresh.filter(x => x.id !== rec.id).concat(rec);
      await put(tok, 'diary.json', b64(JSON.stringify({ entries: next })), '일기 저장: ' + rec.date);
      // 방금 올린 사진은 홈페이지에 반영되기 전까지 내 화면의 사진으로 보여 줘요
      const keep = {}; d.items.forEach(it => { if (it.temp && it.src) keep[it.src] = it.temp; });
      S.entries = next.map(e => e.id === rec.id ? Object.assign({}, rec, { items: rec.items.map(x => keep[x.src] ? Object.assign({}, x, { temp: keep[x.src] }) : x) }) : e);
      S.cur = rec.id; S.busy = false; S.dirty = false; S.edit = false; S.draft = null; S.sel = null;
      draw(); say('저장했어요! 다른 기기에는 1~10분 뒤에 보여요');
    } catch (e) { S.busy = false; if (btn) btn.disabled = false; lab('저장하기');
      if (e && [401, 403, 404].includes(e.status)) { try { localStorage.removeItem('gh-token'); } catch (x) {} say('토큰이 맞지 않아요 · 다시 누르면 새로 넣을 수 있어요'); }
      else say('저장하지 못했어요 · 인터넷 연결을 확인하고 다시 눌러 주세요'); console.warn('diary save', e); }
  }
  async function delPage() {
    if (!S.delAsk) { S.delAsk = true; drawPane(); return; }
    const tok = tokenOf(); if (!tok) return; const id = S.draft.id;
    try { const fresh = await load(); const next = fresh.filter(x => x.id !== id);
      await put(tok, 'diary.json', b64(JSON.stringify({ entries: next })), '일기 페이지 삭제');
      S.entries = next; S.cur = (sorted().slice(-1)[0] || {}).id || null; stopEdit(true); say('페이지를 지웠어요');
    } catch (e) { say('지우지 못했어요 · 다시 눌러 주세요'); }
  }

  /* ---------- 끌기 · 돌리기 ---------- */
  let drag = null;
  function onDown(e) {
    if (!S.edit || !B) return; const h = e.target.closest('.dk-h'); const el = e.target.closest('.dk-it'); const pg = B.querySelector('.dk-page'); if (!pg) return;
    if (h && h.dataset.h === 'del') return;
    if (h && h.dataset.h === 'rot') { const it = S.draft.items.find(x => x.id === S.sel); const t = pg.querySelector(`.dk-it[data-id="${S.sel}"]`); if (!it || !t) return;
      e.preventDefault(); const r = t.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      drag = { k: 'rot', it, el: t, cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, r0: it.r || 0, w0: it.w, s0: it.s };
      try { h.setPointerCapture(e.pointerId); } catch (x) {} return; }
    if (el) { e.preventDefault(); const it = S.draft.items.find(x => x.id === el.dataset.id); if (!it) return;
      if (S.sel !== it.id) { S.sel = it.id; it.z = maxZ() + 1; el.style.zIndex = it.z; B.querySelectorAll('.dk-it.dk-on').forEach(x => x.classList.remove('dk-on')); el.classList.add('dk-on'); drawPane(); }
      const pr = pg.getBoundingClientRect(); drag = { k: 'move', it, el, pr, sx: e.clientX, sy: e.clientY, x0: it.x, y0: it.y, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch (x) {} drawHandles(); return; }
    if (e.target.closest('.dk-page') && S.sel) { S.sel = null; B.querySelectorAll('.dk-it.dk-on').forEach(x => x.classList.remove('dk-on')); drawHandles(); drawPane(); }
  }
  function onMove(e) { if (!drag) return; e.preventDefault(); const it = drag.it;
    if (drag.k === 'move') { const dx = (e.clientX - drag.sx) / drag.pr.width * 100, dy = (e.clientY - drag.sy) / drag.pr.height * 100; if (Math.abs(dx) + Math.abs(dy) > .3) drag.moved = true;
      it.x = clamp(drag.x0 + dx, -5, 105); it.y = clamp(drag.y0 + dy, -5, 105); drag.el.style.left = it.x + '%'; drag.el.style.top = it.y + '%'; }
    else { const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx), k = Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0;
      it.r = Math.round(drag.r0 + (a - drag.a0) * 180 / Math.PI); drag.el.style.setProperty('--r', it.r + 'deg');
      if (it.t === 'emo' || it.t === 'text') { it.s = clamp(drag.s0 * k, 2.4, 34); drag.el.style.fontSize = `calc(var(--u)*${it.s})`; }
      else { it.w = clamp(drag.w0 * k, 8, 95); drag.el.style.width = it.w + '%'; } }
    drawHandles(); }
  function onUp() { if (!drag) return; const ch = drag.k === 'rot' || drag.moved; drag = null; if (ch) touch(); drawHandles(); drawPane(); }

  /* ---------- 사진 크게 · 파일 ---------- */
  const lb = document.createElement('div'); lb.className = 'dk-lb'; lb.innerHTML = '<img alt=""><p></p><button>닫기</button>'; document.body.appendChild(lb);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'BUTTON') lb.classList.remove('on'); });
  const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.multiple = true; fileIn.hidden = true; document.body.appendChild(fileIn);
  fileIn.addEventListener('change', () => { addFiles(fileIn.files); fileIn.value = ''; });
  const live = () => B && document.body.contains(B);
  document.addEventListener('paste', e => { if (!S.edit || !live()) return; const fs = [...((e.clipboardData && e.clipboardData.files) || [])]; if (fs.length) { e.preventDefault(); addFiles(fs); } });
  document.addEventListener('keydown', e => { if (!S.edit || !S.sel || !live()) return; if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); S.draft.items = S.draft.items.filter(x => x.id !== S.sel); S.sel = null; touch(); drawPage(); drawPane(); } });

  /* ---------- 창 ---------- */
  function bind(b) {
    b.addEventListener('pointerdown', onDown); b.addEventListener('pointermove', onMove); b.addEventListener('pointerup', onUp); b.addEventListener('pointercancel', onUp);
    b.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t || !b.contains(t)) { if (!S.edit) { const ph = e.target.closest('.dk-pol'); const p = page(); const it = ph && p && (p.items || []).find(x => x.id === ph.dataset.id);
        if (it) { lb.querySelector('img').src = ph.querySelector('img').src; lb.querySelector('p').textContent = it.cap || ''; lb.classList.add('on'); } } return; }
      const d = t.dataset; e.stopPropagation();
      if (d.h === 'del') { S.draft.items = S.draft.items.filter(x => x.id !== S.sel); S.sel = null; touch(); drawPage(); drawPane(); return; }
      if (d.mode) { if (d.mode === 'edit' && !S.edit) startEdit(false); else if (d.mode === 'view' && S.edit) stopEdit(); return; }
      if (d.go) { const L = sorted(), i = L.findIndex(x => x.id === S.cur); const n = L[i + +d.go]; if (n) { S.cur = n.id; draw(); } return; }
      if (d.open) { S.cur = d.open; draw(); return; }
      if (d.tab) { S.tab = d.tab; draw(); return; }
      if (d.act === 'new') { startEdit(true); return; }
      const p = S.draft; if (!p) return;
      if (d.wx !== undefined) { p.weather = p.weather === d.wx ? '' : d.wx; touch(); drawPage(); drawPane(); }
      else if (d.paper) { p.paper = d.paper; touch(); drawPage(); drawPane(); }
      else if (d.cat) { S.cat = d.cat; drawPane(); }
      else if (d.emo) { const sp = spot(); add({ t: 'emo', v: d.emo, s: 11, x: sp.x, y: sp.y, r: sp.r * 2 }); }
      else if (d.tape) { const sp = spot(); add({ t: 'tape', c: d.tape, w: 30, x: sp.x, y: sp.y - 10, r: Math.round(rnd(-30, 30)) }); }
      else if (d.ts) { S.tstyle = d.ts; const it = p.items.find(x => x.id === S.sel && x.t === 'text'); if (it) { it.st = d.ts; touch(); drawPage(); } drawPane(); }
      else if (d.font) { S.font = d.font; const it = p.items.find(x => x.id === S.sel && x.t === 'text'); if (it) { it.f = d.font; touch(); drawPage(); } drawPane(); }
      else if (d.ink) { S.ink = d.ink; const it = p.items.find(x => x.id === S.sel && x.t === 'text'); if (it) { it.c = d.ink; touch(); drawPage(); } drawPane(); }
      else if (d.act === 'addphoto') fileIn.click();
      else if (d.act === 'addtext') { const ta = B.querySelector('#dkT'); const v = ((ta && ta.value) || '').trim(); if (!v) { if (ta) ta.focus(); return; }
        const sp = spot(); add({ t: 'text', v, st: S.tstyle, f: S.font, c: S.ink, s: S.font === 'gothic' ? 3.6 : 5, w: S.tstyle === 'label' ? 34 : 56, x: 50, y: sp.y, r: S.tstyle === 'memo' ? Math.round(rnd(-4, 4)) : 0 }); }
      else if (['front', 'back', 'dup', 'del'].includes(d.act)) { const it = p.items.find(x => x.id === S.sel); if (!it) return;
        if (d.act === 'front') it.z = maxZ() + 1;
        else if (d.act === 'back') { p.items.forEach(x => { x.z = (x.z || 1) + 1; }); it.z = 1; }
        else if (d.act === 'dup') { const { file, ...rest } = it; const c = JSON.parse(JSON.stringify(rest)); if (file) c.file = file; add(Object.assign(c, { x: it.x + 5, y: it.y + 5 })); return; }
        else { p.items = p.items.filter(x => x.id !== it.id); S.sel = null; }
        touch(); drawPage(); drawPane(); }
      else if (d.act === 'save') save();
      else if (d.act === 'cancel') stopEdit();
      else if (d.act === 'delpage') delPage();
    });
    b.addEventListener('input', e => { const t = e.target; if (!S.edit || !S.draft) return;
      if (t.dataset.pg) { S.draft[t.dataset.pg] = t.value; touch(); drawPage();
        if (t.dataset.pg === 'date') { const n = B.querySelector('.dk-nav b'); if (n) { const { m, d, w } = pd(t.value); n.textContent = `${m}월 ${d}일 (${KD[w]})`; } } return; }
      if (t.dataset.p) { const it = S.draft.items.find(x => x.id === S.sel); if (!it) return; const k = t.dataset.p; it[k] = (k === 'cap' || k === 'v') ? t.value : +t.value; touch();
        const el = B.querySelector(`.dk-it[data-id="${it.id}"]`); if (el) { const tmp = document.createElement('div'); tmp.innerHTML = itemHTML(it); el.replaceWith(tmp.firstChild); } drawHandles(); } });
    b.addEventListener('dragover', e => { if (S.edit) e.preventDefault(); });
    b.addEventListener('drop', e => { if (!S.edit) return; e.preventDefault(); addFiles(e.dataTransfer.files); });
  }
  window.openDiary = (X, openWin) => {
    if (typeof openWin !== 'function') return;
    const rec = openWin('x-diary', { icon: 'diary', title: (X && X.name) || 'Diary', sub: 'MY DIARY', task: (X && X.name) || 'Diary', cls: 'xwin dkwin', x: 240, y: 52, w: 900, h: 660,
      render(b) { B = b; bind(b); draw(); } });
    if (!S.loaded) load().then(list => { S.entries = list; S.loaded = true; if (!S.cur) S.cur = (sorted().slice(-1)[0] || {}).id || null; if (!S.edit) draw(); });
    return rec;
  };
})();
