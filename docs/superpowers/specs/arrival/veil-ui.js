// Arrival words that belong to the view: the city itself softens and deepens behind them, no panel
window.veilText=(d)=>{const ph=innerWidth<700;document.getElementById('vt')?.remove();const v=document.createElement('section');v.id='vt';v.className=ph?'ph':'';v.setAttribute('role','note');
 v.innerHTML='<div class="hz"></div><h2 data-l>'+d.name+'</h2><h3 data-l lang="th">'+d.thai+'</h3><p data-l>'+d.en+'</p><p data-l lang="th">'+d.th.replace(/ ๆ/g,'\u00a0ๆ').split(' ').map(x=>'<span>'+x+'</span>').join(' ')+'</p>';v.style.setProperty('--tint',d.tint);document.body.append(v);
 const E=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)},L=[...v.querySelectorAll('[data-l]')],hz=v.querySelector('.hz');
 v.at=(t,T)=>{const q=E((t-T)/1.6);hz.style.opacity=E(t/1.4)*(1-q);L.forEach((e,i)=>{const a=E((t-.35-i*.28)/1.1),o=a*(1-E((t-T+.2)/1.1));e.style.opacity=o;e.style.filter=o>.995?'none':`blur(${((1-o)*7).toFixed(2)}px)`;e.style.transform=`translateY(${(1-a)*10}px)`})};return v};
window.keyChip=()=>{const c=document.createElement('button');c.id='kc';c.innerHTML='<kbd>H</kbd><span>Controls</span>';document.getElementById('hud').append(c);return c};
