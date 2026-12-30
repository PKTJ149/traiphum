// The six heavens of the sense world, lowest first. To open another one later, set open: true and load its world.
export const HEAVENS = [
  { n: 1, name: 'Catumaharajika', thai: 'จาตุมหาราชิกา', open: true,
    text: 'A fortified celestial kingdom with four distinct palaces, guardian gates, gold-and-gem architecture, rivers, lotus gardens, nāga ornaments, and strong directional identities.',
    textThai: 'เป็นอาณาจักรทิพย์ที่มีเมืองหลักสี่ทิศ อาคารมีลักษณะเหมือนพระราชวังและป้อมปราการ มีประตูผู้พิทักษ์ กำแพงทอง สวนบัว สายน้ำ และลวดลายนาคที่สื่อถึงทิศต่าง ๆ' },
  { n: 2, name: 'Tavatimsa', thai: 'ดาวดึงส์', open: true, text: 'A radiant royal capital on Mount Meru, filled with monumental gold-and-white palaces, celestial bridges, music halls, gardens, elephants, devas, and sacred architecture.',
    textThai: 'เป็นเมืองหลวงทิพย์บนยอดเขาพระสุเมรุ มีพระราชวังขนาดใหญ่ อาคารทองและหินอ่อน สะพานแก้ว สวนดอกไม้ ศาลาดนตรี ช้างเอราวัณ และสถาปัตยกรรมศักดิ์สิทธิ์' },
  { n: 3, name: 'Yama', thai: 'ยามา', open: true,
    text: 'A luminous world above the clouds, with soft ambient light, floating gardens, quiet palaces, glowing flowers, and no harsh shadows.',
    textThai: 'เป็นเมืองทิพย์เหนือชั้นเมฆ มีแสงเรืองรองจากตัวเทพเอง วิมานลอย สวนดอกไม้เรืองแสง สระบัว และบรรยากาศที่ไม่มีความมืดหรือแสงแดดรุนแรง' },
  { n: 4, name: 'Tusita', thai: 'ดุสิต', open: true,
    text: 'A serene celestial sanctuary with white marble, soft gold, lotus gardens, bodhisattva assemblies, peaceful pavilions, and warm compassionate light.',
    textThai: 'เป็นแดนศักดิ์สิทธิ์ที่สงบ อ่อนโยน และสว่างด้วยแสงทองนุ่ม ๆ มีวิมานสีขาวมุก สวนบัว ศาลาธรรม และพื้นที่รวมตัวของพระโพธิสัตว์' },
  { n: 5, name: 'Nimmanarati', thai: 'นิมมานรดี', open: true,
    text: 'A continuously transforming celestial world where palaces, gardens, bridges, flowers, and waterfalls appear through divine creation.',
    textThai: 'เป็นโลกที่ทุกสิ่งสามารถเกิดขึ้นและเปลี่ยนแปลงได้ วิมานอาจกำลังก่อตัวจากแสง อัญมณี ดอกไม้ หรือพลังทิพย์ สวนและน้ำตกสามารถปรากฏขึ้นตามใจของผู้เนรมิต' },
  { n: 6, name: 'Paranimmitavasavatti', thai: 'ปรนิมมิตวสวัตดี', open: true,
    text: 'The most luxurious and powerful sensual heaven: immense imperial palaces, endless celestial entertainment, jewel terraces, floating gardens, divine attendants, and highly refined materials.',
    textThai: 'เป็นราชธานีทิพย์ที่หรูหราและทรงอำนาจที่สุด มีพระราชวังขนาดมหึมา ระเบียงอัญมณี สวนลอย วิมานหลายชั้น เหล่าเทพบริวาร และความงดงามที่ประณีตเหนือชั้นก่อน ๆ' },
];
// A picture stands in for a heaven that is not open yet: save it as src/heavens/closed-<number>.webp (or .jpg, .png) and it appears by itself.
// All six heavens are open and show themselves in 3D, so the pattern below matches none of the pictures.
const PICTURES = Object.fromEntries(Object.entries(import.meta.glob('../heavens/closed-[1-6].{webp,jpg,png}', { eager: true, query: '?url', import: 'default' })).map(([k, url]) => [+k.match(/(\d+)\./)[1], url]));
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];

// Marks at the edge of the opening screen, one per heaven, highest on top.
// Choosing an open heaven calls pick(n), which builds it at once; `live` is the one you can see behind the words.
export function heavenPicker($, first, pick) {
  let chosen = first, live = 0, working = true, realm = null; // realm: the words of a world that is not a heaven
  const nav = $('heavens'), rows = HEAVENS.map((h) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = h.open ? 'open' : ''; b.setAttribute('aria-label', `${ORD[h.n]} heaven, ${h.name}${h.open ? '' : ', not open yet'}`);
    b.innerHTML = `<b>${h.n}</b><span>${h.name}</span><i></i>`; b.onclick = () => { if (working) return; chosen = h.n; show(); if (h.open && h.n !== live) pick(h.n); }; return b;
  });
  nav.append(...rows.slice().reverse());
  function show() {
    const h = HEAVENS[chosen - 1]; rows.forEach((b, i) => (i === chosen - 1 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    $('heaven').textContent = h.name + ' Heaven'; document.title = `Traiphum · ${h.name} Heaven`; $('heaven').classList.toggle('long', h.name.length > 16); $('thai').textContent = `ชั้นที่ ${h.n} สวรรค์ชั้น${h.thai}`;
    $('title').classList.toggle('realm', !!realm);
    if (realm) { $('heaven').textContent = realm.name; $('thai').textContent = realm.thai; $('heaven').classList.toggle('long', realm.name.length > 16); document.title = 'Traiphum · ' + realm.name; }
    const pic = !realm && !h.open && PICTURES[h.n]; if (pic) $('picture').style.backgroundImage = `url("${pic}")`; $('picture').classList.toggle('on', !!pic); $('title').classList.toggle('pictured', !!pic);
    $('enter').classList.toggle('closed', !h.open); if (working) return;
    $('enter').disabled = !realm && !h.open; $('enter').textContent = realm ? realm.enter : h.open ? 'Enter the heaven' : 'Not open yet';
  }
  show(); return { get chosen() { return realm ? realm.world : chosen; }, busy: (on) => { working = on; $('enter').disabled = true; }, ready: (n) => { live = n; working = false; show(); },
    toward(n, g) { if (HEAVENS[n - 1]) chosen = n; realm = g?.enter ? g : null; show(); if (g && !realm) { $('heaven').textContent = g.name; $('heaven').classList.toggle('long', g.name.length > 16); $('thai').textContent = g.thai; } }, // the words on the loading screen while travelling
  };
}
