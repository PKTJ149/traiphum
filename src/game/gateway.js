// The gateway: the page before heaven 1 where you choose heaven, the human world or hell.
// One variable, `on`, says which world is in colour. Pointing at a world (or tapping it) sets it; pressing an open world goes in.
import '@fontsource/sarabun/thai-500.css';
import logo from '../logo/small.webp?url';
import ground from '../gate/ground.svg?url';
const PIC = import.meta.glob('../gate/*.webp', { eager: true, query: '?url', import: 'default' }), pic = (n) => PIC[`../gate/${n}.webp`];
const LIST = [ // set open: true when the world can be visited, and say in main.js where it leads
  { id: 'heaven', name: 'Heaven', thai: 'สวรรค์', line: 'Six heavens, each one higher and brighter than the last.', open: true },
  { id: 'human', name: 'Human World', thai: 'โลกมนุษย์', line: 'Eight gates, eight civilisations, and a stair that climbs to heaven.', open: true },
  { id: 'hell', name: 'Hell', thai: 'นรก', line: 'Rivers of fire on the road to the palace of Yama.' },
];
export function gateway($) {
  const box = $('gate'), title = $('title'); let on = null, chosen = null, name = '', timer = 0, rows = [];
  const set = (id) => { if (on === id) return; on = id; clearTimeout(timer); rows.forEach((e, i) => { e.classList.toggle('on', LIST[i].id === id); e.classList.remove('told'); }); };
  const tell = (e) => { e.classList.remove('told'); void e.offsetWidth; e.classList.add('told'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('told'), 4000); };
  const draw = () => {
    box.innerHTML = `<img class="logo" src="${logo}" width="660" height="331" alt="Traiphum – The Three Worlds" draggable="false"><h1 id="gateAsk">Choose your world</h1>` + LIST.map((w) => `<section class="world ${w.id}">
      <div class="view"><img class="pencil" src="${pic(w.id + '-pencil')}" alt="" draggable="false"><img src="${pic(w.id)}" alt="" draggable="false"><i></i></div>${w.id === 'hell' ? `<img class="ground" src="${ground}" alt="">` : ''}
      <button class="pick" type="button" aria-label="${w.open ? 'Enter ' + w.name : w.name + ', coming soon'}"></button>
      <p class="name" aria-hidden="true"><b>${w.name}</b><small lang="th">${w.thai}</small></p>
      <div class="words"><div class="both"><h2>${w.name}</h2><small lang="th">${w.thai}</small></div><p>${w.line}</p>${w.open ? `<span class="go">Enter ${w.name}</span>` : '<span class="soon" role="status">Coming soon<span><em lang="th">เร็ว ๆ นี้</em></span></span>'}</div></section>`).join('');
    rows = [...box.querySelectorAll('.world')];
    rows.forEach((e, i) => {
      const w = LIST[i], b = e.querySelector('.pick'); let was = true; // was this world already in colour when the finger came down? The first tap only shows an open world
      b.onpointerenter = (v) => { if (v.pointerType === 'mouse') set(w.id); }; b.onpointerdown = () => { was = on === w.id; }; b.onfocus = () => set(w.id);
      b.onclick = (v) => { const first = v.detail && !was; set(w.id); was = true; if (!w.open) tell(e); else if (!first) chosen?.(w.id); };
    });
  };
  return {
    get open() { return !box.hidden; },
    show() { if (!rows.length) draw(); box.classList.remove('leaving'); box.hidden = false; title.inert = true; name = document.title; document.title = 'Traiphum – The Three Worlds'; on = null; set('heaven'); rows[0].querySelector('.pick').focus({ preventScroll: true, focusVisible: false }); },
    choice: () => new Promise((ok) => { chosen = (id) => { chosen = null; ok(id); }; }),
    leave: () => new Promise((ok) => { box.classList.add('leaving'); title.inert = false; if (name && document.title === 'Traiphum – The Three Worlds') document.title = name; /* a newly chosen world has already put its own */ setTimeout(() => { box.hidden = true; ok(); }, 960); }),
  };
}
