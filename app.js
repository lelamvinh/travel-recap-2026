{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const names=new Intl.DisplayNames('vi',{type:'region'}),own={HK:'Hồng Kông',MO:'Ma Cao'},land=c=>own[c]||names.of(c);
const norm=s=>s.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'');
const MODES={plane:'Máy bay',car:'Ô tô',moto:'Xe máy',bus:'Xe khách',train:'Tàu hỏa',boat:'Tàu, thuyền'};
const RIDES={moto:'Xe máy',car:'Ô tô',bus:'Xe buýt',walk:'Đi bộ'};
const KINDS={home:'Nhà',work:'Công ty',school:'Trường học',cafe:'Cà phê',gym:'Tập luyện',shop:'Mua sắm',health:'Y tế',other:'Nơi khác'};
const P=(name,cc,lat,lon)=>({name,cc,lat,lon});
const sg=P('TP. Hồ Chí Minh','VN',10.782,106.693);
const example=()=>({title:'Hành trình 2026',home:sg,shape:'tall',speed:'1',sample:true,tab:'trips',city:{id:'hcm',title:'Một năm ở Sài Gòn',ride:'moto',hide:true,sample:true,home:{kind:'home',title:'Nhà',name:'Phường Phú Nhuận',lat:10.7995,lon:106.6805},places:[
 {kind:'work',title:'Công ty',name:'Bitexco',lat:10.7717,lon:106.7044,times:250},
 {kind:'school',title:'ĐH Bách khoa',name:'ĐH Bách khoa, ĐHQG-HCM',lat:10.7733,lon:106.6596,times:104},
 {kind:'cafe',title:'Cà phê cuối tuần',name:'Hồ Con Rùa',lat:10.7827,lon:106.6959,times:52},
 {kind:'gym',title:'Chạy bộ',name:'Công viên Gia Định',lat:10.8125,lon:106.6775,times:156}]},trips:[
 {month:1,mode:'car',stops:[P('Đà Lạt','VN',11.93,108.42)]},
 {month:3,mode:'plane',stops:[P('Hà Nội','VN',21.035,105.848),P('Sa Pa','VN',22.336,103.844)]},
 {month:4,mode:'plane',stops:[P('Phú Quốc','VN',10.217,103.967)]},
 {month:6,mode:'plane',stops:[P('Bangkok','TH',13.75,100.517)]},
 {month:9,mode:'plane',stops:[P('Tokyo','JP',35.685,139.751),P('Kyoto','JP',35.012,135.768)]},
 {month:12,mode:'plane',stops:[P('Đà Nẵng','VN',16.06,108.25),P('Hội An','VN',15.88,108.338)]}]});
let st=example(),film,all=[],T=0,playing=false,last=0,ready=false,busy=false,undo=null,town=null,pick=null,doc=null,canSave=false,saving=null,touched=false;
const cv=$('film'),ctx=cv.getContext('2d',{alpha:false}),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const say=s=>$('say').textContent=s;

function legs(){const out=[];for(const t of[...st.trips].sort((a,b)=>a.month-b.month)){let a=st.home;if(!t.stops.length)continue;
 const add=(b,back)=>{const km=Film.km(a,b);if(km<1){a=b;return}const mode=t.mode=='plane'&&km<400&&a!==st.home&&!back?'car':t.mode;out.push({a,b:{...b,land:land(b.cc)},mode,month:t.month,back,km});a=b};
 t.stops.forEach(s=>add(s,false));add(st.home,true)}return out}
function stats(L){const go=L.filter(l=>!l.back),key=p=>p.name+p.cc,codes=[...new Set(go.map(l=>l.b.cc))];
 return{trips:st.trips.filter(t=>t.stops.length).length,places:new Set(go.map(l=>key(l.b))).size,lands:codes.length,codes,far:go.reduce((m,l)=>{const d=Film.km(st.home,l.b);return!m||d>m.d?{d,p:l.b}:m},null)}}
const inCity=()=>st.tab=='city',part=()=>inCity()?st.city:st;
const figure=(b,s)=>el('div',{},el('b',{textContent:b}),el('span',{textContent:s}));
function refresh(){
 document.body.dataset.tab=st.tab;for(const t of['trips','city'])$('tab-'+t).setAttribute('aria-selected',String(st.tab==t));
 const[w,h]=st.shape=='tall'?[720,1280]:[1280,720];if(cv.width!=w){cv.width=w;cv.height=h}
 $('clear').parentNode.hidden=!part().sample;playing=false;let n=0;
 if(inCity()){const c=st.city;if(!town||town.id!=c.id){film=null;const id=c.id;say('Đang tải bản đồ '+City.LIST[id]+'…');City.get(id).then(m=>{if(st.city.id!=id)return;town={id,m};say(hint);if(inCity()){const a=document.activeElement?.id;rows(a&&$('spots').contains($(a))?a:0);refresh()}}).catch(()=>say('Chưa tải được bản đồ thành phố. Thử lại sau ít giây.'))}
  else{film=City.build(town.m,{...c,title:c.title.trim()||'Một năm ở '+City.LIST[c.id],home:{...c.home,title:c.home.title.trim()||KINDS[c.home.kind]},places:c.places.map(p=>({...p,title:p.title.trim()||KINDS[p.kind]}))},+st.speed,st.shape=='tall');n=film.legs.length;
   const far=film.legs.reduce((m,l)=>!m||l.r.km>m.r.km?l:m,null),L=[...film.legs].sort((a,b)=>b.km-a.km);
   $('figs').replaceChildren(figure(Film.nf(film.total)+' km','đã đi trong thành phố năm 2026'),figure(Film.nf(film.trips),'lượt đi'),figure(n,'nơi hay đến'),figure(far?City.n1(far.r.km)+' km':'0 km','tới nơi xa nhất'));
   $('far').textContent=n?`Đi nhiều nhất vì: ${L[0].p.title}, ${Film.nf(L[0].km)} km cả năm.`:c.home.lat==null?'Chọn điểm xuất phát để tính quãng đường.':'Thêm vị trí nơi đầu tiên để xem con số của năm.';
   $('bars').replaceChildren(...L.map(l=>el('div',{},el('img',{src:Icons.url['pin-'+l.p.kind],alt:''}),el('span',{},l.p.title,el('small',{textContent:l.ward})),el('i',{style:`width:${Math.max(1,l.km/L[0].km*100)}%`}),el('b',{textContent:Film.nf(l.km)+' km'}))))}}
 else{const L=legs(),z=stats(L);n=L.length;film=Film.build({title:st.title.trim()||'Hành trình 2026',home:st.home,legs:L,speed:+st.speed,stats:z});
  $('figs').replaceChildren(figure(Film.nf(film.total)+' km','đã đi trong năm 2026'),figure(z.trips,'chuyến'),figure(z.places,'nơi đã đến'),figure(z.lands,'quốc gia, vùng'));
  $('far').textContent=z.far?`Xa nhất: ${z.far.p.name}, cách ${st.home.name} ${Film.nf(z.far.d)} km. Cả năm bằng ${(film.total/40075).toLocaleString('vi-VN',{maximumFractionDigits:2})} vòng Trái Đất.`:'Thêm chuyến đầu tiên để xem con số của năm.';
  $('months').replaceChildren(...Array.from({length:12},(_,i)=>{const g=st.trips.filter(t=>t.month==i+1).flatMap(t=>t.stops.map(s=>s.name));return el('div',{className:g.length?'go':''},el('span',{textContent:'Tháng '+(i+1)}),...g.map(x=>el('b',{textContent:x})))}));
  if(ready)Film.sharpen([st.home,...L.map(l=>l.b)]).then(paint)}
 $('mp4').disabled=$('png').disabled=$('play').disabled=!ready||!film||!n||busy||!!pick;if(film)T=still?film.dur:film.end+3;paint()}
function paint(){if(!ready||busy)return;if(pick){City.picker(ctx,pick.m,pick.c);const w=City.ward(pick.m,pick.m.ll([pick.c.x,pick.c.y]));$('pickin').textContent='Kéo bản đồ để đầu ghim trỏ đúng chỗ. '+(w?`Đang ở: ${w.name}, ${w.prov}.`:'');return}if(!film)return;film.draw(ctx,film,T);$('seek').value=T/film.dur*1000;$('clock').textContent=Math.round(film.dur)+' giây';$('play').textContent=playing?'Dừng':T>=film.dur-.05?'Xem lại':'Phát'}
function loop(n){if(!playing)return;T+=Math.min(.1,(n-last)/1000);last=n;if(T>=film.dur){T=film.dur;playing=false}paint();if(playing)requestAnimationFrame(loop)}
function play(from){if(busy||pick||!ready||!film?.legs.length)return;if(from!=null)T=from;playing=true;last=performance.now();requestAnimationFrame(loop)}
const toggle=()=>{if(pick)return;if(playing){playing=false;paint()}else play(T>=film.end?0:null)};
$('play').onclick=cv.onclick=toggle;$('seek').oninput=e=>{if(!film||pick)return;playing=false;T=e.target.value/1000*film.dur;paint()};

// place search
function search(q){const n=norm(q);if(!n)return[];const A=[],B=[],C=[];for(const p of all){if(p.k[0]===n||p.codes.includes(n))A.push(p);else if(p.k.some(k=>k.startsWith(n)))B.push(p);else if(n.length>3&&p.k.some(k=>k.includes(n)))C.push(p);if(A.length+B.length>40)break}return[...A,...B,...C].slice(0,6)}
const pick1=p=>P(p.name,p.cc,p.lat,p.lon);
function combo(id,label,value,source){const inp=el('input',{id,placeholder:label,autocomplete:'off',value});inp.setAttribute('aria-label',label);inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','false');
 const box=el('ul',{className:'opts',hidden:true}),w=el('div',{className:'find'},inp,box);let r=[],i=0;
 const shut=()=>{box.hidden=true;inp.setAttribute('aria-expanded','false')},show=q=>{r=source(q);i=0;
  box.replaceChildren(...(r.length?r.map((o,j)=>el('li',{},el('button',{type:'button',tabIndex:-1,className:j?'':'on',onpointerdown:e=>e.preventDefault(),onclick:o.go},...(o.img?[el('img',{src:o.img,alt:''})]:[]),el('span',{textContent:o.text})))):[el('li',{className:'small dim',style:'padding:10px',textContent:'Không tìm thấy. Thử tên khác gần đó.'})]));
  box.hidden=!r.length&&!q.trim();box.scrollTop=0;inp.setAttribute('aria-expanded',String(!box.hidden))};
 inp.oninput=()=>show(inp.value);inp.onfocus=()=>{inp.select();if(source('').length)show('')};inp.onblur=()=>{shut();inp.value=value};
 inp.onkeydown=e=>{if(e.key=='Escape')shut();else if(e.key=='Enter'&&r[i]&&!box.hidden){e.preventDefault();r[i].go()}else if(/^Arrow(Up|Down)$/.test(e.key)&&r.length){e.preventDefault();i=(i+(e.key=='ArrowDown'?1:-1)+r.length)%r.length;[...box.querySelectorAll('button')].forEach((b,j)=>{b.className=j==i?'on':'';if(j==i)b.scrollIntoView({block:'nearest'})})}};
 return w}
const finder=(id,label,value,done)=>combo(id,label,value,q=>search(q).map(p=>({text:p.name+', '+land(p.cc),img:Film.flagURL(p.cc),go:()=>done(pick1(p))})));
// two linked lists: province, then its wards; wards outside the drawn map are listed but cannot be chosen
function areas(p,k){const m=town?.id==st.city.id&&town.m,a=el('select',{id:'p'+k}),b=el('select',{id:'w'+k});a.setAttribute('aria-label','Tỉnh thành');b.setAttribute('aria-label','Phường xã');
 if(!m){a.disabled=b.disabled=true;a.append(el('option',{textContent:'Đang tải…'}));b.append(el('option',{textContent:'Đang tải…'}));return[a,b]}
 const now=City.ward(m,p),ps=Object.keys(m.far).sort((x,y)=>(y==City.PROV[st.city.id])-(x==City.PROV[st.city.id])||x.localeCompare(y,'vi')),pr=now?.prov||(ps.includes(p.prov)?p.prov:ps[0]),L=m.wards.filter(w=>w.prov==pr);
 a.append(...opts(ps.map(x=>[x,x]),pr));a.onchange=()=>change(()=>Object.assign(p,{prov:a.value,lat:null,lon:null,name:''}),'w'+k);
 b.append(el('option',{value:'',textContent:p.lat!=null&&!now?'Điểm đã chấm':'Chọn phường, xã',selected:!now}),...L.map((w,i)=>el('option',{value:i,textContent:w.name,selected:w==now})));
 const out=m.far[pr];if(out.length){const g=el('optgroup',{label:'Nằm ngoài bản đồ '+City.LIST[st.city.id]},...out.map(n=>el('option',{textContent:n,disabled:true})));b.append(g)}
 b.onchange=()=>{const w=L[b.value];if(w&&b.value!=='')change(()=>Object.assign(p,{prov:pr,name:w.name,lat:w.lat,lon:w.lon}),'w'+k)};return[a,b]}
// places inside the chosen city: universities first for a school, then landmarks and streets
function around(p,q,id){const m=town?.id==st.city.id&&town.m;if(!m)return[];const n=norm(q),out=[],set=(name,lat,lon,rename)=>change(()=>{Object.assign(p,{name,lat,lon});if(rename)p.title=name.slice(0,40)},id);
 if(p.kind=='school')for(const[nm,la,lo,code]of m.unis)if(!n||norm(nm).includes(n)||norm(nm.replace(/ĐH/g,'Đại học')).includes(n)||norm(code).startsWith(n))out.push({text:nm+(code?`, ${code}`:''),go:()=>set(nm,la,lo,1)});
 if(n){out.push(...spots(m,q).map(({text,x:[nm,la,lo]})=>({text,go:()=>set(nm,la,lo)})));
  const own=q.trim().slice(0,40);out.push({text:`Dùng tên "${own}" và tự chấm trên bản đồ`,go:()=>startPick(p,id,own)})}
 else if(p.kind=='school')out.push({text:'Trường khác: gõ tên rồi chấm trên bản đồ',go:()=>startPick(p,id)});
 return out}
function spots(m,q){const n=norm(q);if(!n)return[];const mid=pick?[pick.c.x,pick.c.y]:st.city.home.lat!=null?m.xy(st.city.home):[m.w/2,m.h/2],f=(a,st)=>a.map(x=>({text:st&&!/^(Đường|Phố|Xóm|Cầu|Quốc lộ|Đại lộ|Cao tốc)/.test(x[0])?'Đường '+x[0]:x[0],n:norm(st?x[0].replace(/^(Đường|Phố) /,''):x[0]),x})).filter(o=>o.n.includes(n)).map(o=>{const p={lat:o.x[1],lon:o.x[2]},[x,y]=m.xy(p);return{...o,p,d:Math.hypot(x-mid[0],y-mid[1])}});
 return[...f(m.streets,1),...f(m.spots,0)].sort((a,b)=>b.n.startsWith(n)-a.n.startsWith(n)||(b.n==n)-(a.n==n)||a.d-b.d).slice(0,15).map(o=>{const w=City.ward(m,o.p);return{...o,text:o.text+(w?', '+w.name:'')}})}
function startPick(p,id,name){if(!town||busy)return;const m=town.m,at=p.lat!=null?m.xy(p):st.city.home.lat!=null?m.xy(st.city.home):[m.w/2,m.h/2];playing=false;pick={m,p,id,name,c:{x:at[0],y:at[1],w:p.lat!=null?2200:9000}};$('pick').hidden=false;cv.classList.add('pan');$('pickfind').replaceChildren(combo('pf','Nhảy tới tên đường, địa điểm','',q=>spots(m,q).map(({text,x:[,la,lo]})=>({text,go:()=>{const[x,y]=m.xy({lat:la,lon:lo});Object.assign(pick.c,{x,y,w:2600});$('pf').blur();paint()}}))));$('mp4').disabled=$('png').disabled=$('play').disabled=true;paint();document.activeElement?.blur();cv.scrollIntoView({block:'nearest'})}
function endPick(){pick=null;$('pick').hidden=true;cv.classList.remove('pan');refresh()}
const zoom=k=>{if(pick){pick.c.w=Math.min(60000,Math.max(500,pick.c.w*k));paint()}};
$('zin').onclick=()=>zoom(.6);$('zout').onclick=()=>zoom(1.65);$('nope').onclick=endPick;
$('put').onclick=()=>{const{p,id,name,c,m}=pick;pick=null;$('pick').hidden=true;cv.classList.remove('pan');change(()=>{Object.assign(p,m.ll([c.x,c.y]),{name:name||'Điểm đã chấm'});if(name)p.title=name},id)};
{const on=new Map();let gap=0;cv.addEventListener('pointerdown',e=>{if(!pick)return;on.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}gap=0});
 cv.addEventListener('pointermove',e=>{const o=on.get(e.pointerId);if(!pick||!o)return;on.set(e.pointerId,[e.clientX,e.clientY]);if(on.size==1){const k=pick.c.w/cv.clientWidth;pick.c.x-=(e.clientX-o[0])*k;pick.c.y-=(e.clientY-o[1])*k;paint()}else{const[a,b]=[...on.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(gap/d);gap=d}});
 for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{on.delete(e.pointerId);gap=0});cv.addEventListener('wheel',e=>{if(pick){e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.18))}},{passive:false})}
const opts=(o,v)=>o.map(([k,t])=>el('option',{value:k,textContent:t,selected:k==v}));
function rows(focus){
 $('homebox').replaceChildren(finder('home','Thành phố xuất phát',st.home.name,p=>change(()=>st.home=p,'home')));
 $('trips').replaceChildren(...st.trips.map((t,i)=>{
  const m=el('select',{id:'m'+i,onchange:e=>change(()=>{t.month=+e.target.value;st.trips.sort((a,b)=>a.month-b.month)})},...opts(Array.from({length:12},(_,j)=>[j+1,'Tháng '+(j+1)]),t.month));m.setAttribute('aria-label','Tháng');
  const v=el('select',{id:'v'+i,onchange:e=>change(()=>t.mode=e.target.value)},...opts(Object.entries(MODES),t.mode));v.setAttribute('aria-label','Phương tiện');
  const s=el('div',{className:'stops'},...t.stops.map((p,j)=>{const b=el('button',{textContent:'×',onclick:()=>change(()=>t.stops.splice(j,1),'s'+i)});b.setAttribute('aria-label','Bỏ '+p.name);return el('span',{className:'chip'},el('img',{src:Film.flagURL(p.cc),alt:land(p.cc)}),p.name,b)}),
   finder('s'+i,t.stops.length?'Thêm nơi ghé':'Nơi đến','',p=>change(()=>t.stops.push(p),'s'+i)));
  const x=el('button',{className:'bare',textContent:'×',style:'font-size:22px',onclick:()=>change(()=>st.trips.splice(i,1),'add')});x.setAttribute('aria-label','Xóa chuyến tháng '+t.month);
  return el('li',{},el('div',{className:'when'},m,el('div',{className:'with'},el('img',{src:Icons.url[t.mode],alt:''}),v)),s,x)}));
 const C=st.city,spot=(p,i)=>{const k=i<0?'h':i,home=i<0,sel=el('select',{id:'k'+k,onchange:e=>change(()=>{if(!p.title.trim()||p.title==KINDS[p.kind])p.title=KINDS[e.target.value];p.kind=e.target.value},'w'+k)},...opts(Object.entries(KINDS),p.kind));sel.setAttribute('aria-label','Loại nơi');
  const name=el('input',{id:'n'+k,value:p.title,maxLength:40,placeholder:'Tên hiện trên video',oninput:e=>{touched=true;p.title=e.target.value;refresh();save()}});name.setAttribute('aria-label','Tên hiện trên video');
  const when=el('div',{className:'when'},el('div',{className:'with'},el('img',{src:Icons.url['pin-'+p.kind],alt:''}),sel));
  if(home)when.append(el('span',{className:'small dim',textContent:'Điểm xuất phát'}));else{const F=Object.entries(City.FREQ),t=el('select',{id:'t'+k,className:'often',onchange:e=>change(()=>p.times=+e.target.value,'t'+k)});t.setAttribute('aria-label','Tần suất đi');
   if(!F.some(([,o])=>o.some(f=>f[0]==p.times)))t.append(...opts([[p.times,City.often(p.times)]],p.times));t.append(...F.map(([g,o])=>el('optgroup',{label:g},...opts(o,p.times))));when.append(t)}
  const map=el('button',{textContent:p.lat!=null?'Chỉnh trên bản đồ':'Chấm trên bản đồ',disabled:town?.id!=C.id,onclick:()=>startPick(p,'n'+k)});
  const where=el('div',{className:'where'},...(p.kind=='school'?[combo('w'+k,'Tìm trường hoặc gõ tên riêng',p.lat!=null?p.name:'',q=>around(p,q,'n'+k))]:areas(p,k)),map),what=el('div',{className:'what'},name,where);
  const x=home?el('span'):el('button',{className:'bare',textContent:'×',style:'font-size:22px',onclick:()=>change(()=>C.places.splice(i,1),'addspot')});if(!home)x.setAttribute('aria-label','Xóa '+p.title);return el('li',{},when,what,x)};
 $('spots').replaceChildren(spot(C.home,-1),...C.places.map(spot));$('town').value=C.id;$('ride').value=C.ride;$('hide').checked=C.hide;
 $('title').value=part().title;$('shape').value=st.shape;$('speed').value=st.speed;undos(!undo);if(focus)$(focus)?.focus()}
const undos=h=>document.querySelectorAll('.undo').forEach(b=>b.hidden=h);
{const by={};for(const k in City.LIST)(by[City.PROV[k]]??=[]).push([k,City.LIST[k]]);const first=['TP. Hồ Chí Minh','Hà Nội','Đà Nẵng','Hải Phòng','Cần Thơ','Huế'],ks=Object.keys(by).sort((a,b)=>(first.indexOf(a)+99)%99-(first.indexOf(b)+99)%99||a.localeCompare(b,'vi'));$('town').append(...ks.map(k=>el('optgroup',{label:k},...opts(by[k],'hcm'))))}
$('ride').append(...opts(Object.entries(RIDES),'moto'));
$('town').onchange=e=>change(()=>{const c=st.city;c.id=e.target.value;c.sample=false;c.title='Một năm ở '+City.LIST[c.id];for(const p of[c.home,...c.places])Object.assign(p,{lat:null,lon:null,name:''})});
$('ride').onchange=e=>change(()=>st.city.ride=e.target.value,0,1);$('hide').onchange=e=>change(()=>st.city.hide=e.target.checked,0,1);
$('addspot').onclick=()=>change(()=>st.city.places.push({kind:'other',title:'',name:'',lat:null,lon:null,times:12}),'n'+st.city.places.length);
function go(tab){if(busy||st.tab==tab)return;if(pick)endPick();st.tab=tab;touched=true;rows();refresh();save()}
for(const t of['trips','city'])$('tab-'+t).onclick=()=>{go(t);try{history.replaceState(null,'',t=='city'?'#noi-thanh':'#du-lich')}catch{}};
const fromHash=()=>{const t={'#noi-thanh':'city','#du-lich':'trips'}[location.hash];if(t)go(t)};addEventListener('hashchange',fromHash);
function change(fn,focus,quiet){if(busy)return;undo=JSON.stringify(st);touched=true;fn();if(!quiet)rows(focus);else undos(false);refresh();save()}
$('title').oninput=e=>{const v=e.target.value;if(busy){e.target.value=part().title;return}touched=true;part().title=v;refresh();save()};
$('shape').onchange=e=>change(()=>st.shape=e.target.value,0,1);$('speed').onchange=e=>change(()=>st.speed=e.target.value,0,1);
document.querySelectorAll('.undo').forEach(b=>b.onclick=()=>{if(busy||!undo)return;st=JSON.parse(undo);undo=null;touched=true;rows();refresh();save()});
$('add').onclick=()=>change(()=>{const l=st.trips[st.trips.length-1];st.trips.push({month:l?l.month:1,mode:'plane',stops:[]})},'s'+st.trips.length);
$('clear').onclick=()=>inCity()?change(()=>{const c=st.city;c.sample=false;Object.assign(c.home,{lat:null,lon:null,name:''});c.places=[{kind:'work',title:'Công ty',name:'',lat:null,lon:null,times:250},{kind:'school',title:'Trường học',name:'',lat:null,lon:null,times:104}]},'wh'):change(()=>{st.sample=false;st.trips=[{month:1,mode:'plane',stops:[]}]},'home');
$('load').onclick=()=>{const bad=[],trips=[];for(const line of $('paste').value.split('\n')){if(!line.trim())continue;const m=line.match(/^\D*(\d{1,2})\s*[:\-–.]\s*(.+)$/);if(!m||+m[1]<1||+m[1]>12){bad.push(line.trim());continue}
  let mode='plane',s=m[2].replace(/\(([^)]*)\)/g,(_,k)=>{k=norm(k);mode=/thuyen|phà|pha/.test(k)?'boat':/tau/.test(k)?'train':/xemay|moto/.test(k)?'moto':/khach|bus/.test(k)?'bus':/xe|oto/.test(k)?'car':mode;return''});
  const stops=[];for(const q of s.split(/[,;>→]/)){if(!q.trim())continue;const p=search(q)[0];p?stops.push(pick1(p)):bad.push(q.trim())}if(stops.length)trips.push({month:+m[1],mode,stops})}
 if(trips.length)change(()=>{st.sample=false;st.trips=trips.sort((a,b)=>a.month-b.month)});
 $('bad').textContent=(trips.length?`Đã nhập ${trips.length} chuyến. `:'Chưa nhập được chuyến nào. ')+(bad.length?'Không nhận ra: '+bad.join(', ')+'.':'')};

// saving: one document, written only after the stored one has been read
const plain=()=>JSON.parse(JSON.stringify(st));
const outside=!window.claude;if(outside)$('kept').textContent='Dữ liệu đã nhập chỉ lưu trong trình duyệt này.';const KEY='travel-recap-2026';
function save(){if(outside){try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}return}if(!canSave)return;clearTimeout(saving);saving=setTimeout(async()=>{saving=null;try{await doc.set(plain());say('Đã lưu thay đổi.')}catch{say('Chưa lưu được thay đổi. Bạn vẫn xuất video được.')}},900)}
function valid(s){const p=x=>x&&typeof x.name=='string'&&/^[A-Z]{2}$/.test(x.cc)&&isFinite(x.lat)&&isFinite(x.lon);return s&&p(s.home)&&typeof s.title=='string'&&Array.isArray(s.trips)&&s.trips.every(t=>t.month>=1&&t.month<=12&&MODES[t.mode]&&Array.isArray(t.stops)&&t.stops.every(p))}
function okCity(c){const p=x=>x&&KINDS[x.kind]&&typeof x.title=='string'&&(x.lat==null||isFinite(x.lat)&&isFinite(x.lon));return c&&City.LIST[c.id]&&RIDES[c.ride]&&typeof c.title=='string'&&p(c.home)&&Array.isArray(c.places)&&c.places.every(p)}
const adopt=d=>{const e=example();return{...e,...d,tab:d.tab=='city'?'city':'trips',city:okCity(d.city)?d.city:e.city}};
async function store(){if(outside)return;const db=await window.claude?.use?.('db');if(!db)return;doc=db.doc('recap/main');const s=await doc.get();if(s.metadata?.fromCache)return;
 if(s.exists){const d=JSON.parse(JSON.stringify(s.data()));if(valid(d)&&!touched){const tab=st.tab;st=adopt(d);if(location.hash)st.tab=tab;rows();refresh()}}canSave=true;if(touched)save()}

// export
let dl=null,blob=null,stop=false;const file=()=>inCity()?'recap-noi-thanh-2026':'travel-recap-2026';
async function hand(b,ext){if(outside){const a=el('a',{href:URL.createObjectURL(b),download:file()+'.'+ext});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);say(ext=='mp4'?'Đã tải video về. Chọn nhạc khi đăng.':'Đã tải ảnh về.');return true}if(!dl){say('Không lưu được tệp ở chế độ xem này. Mở trang trên claude.ai rồi thử lại.');return false}
 try{await dl.save({filename:file()+'.'+ext,data:b});say(ext=='mp4'?'Đã lưu video. Đăng lên TikTok hoặc Reels rồi chọn nhạc ở đó.':'Đã lưu ảnh.');return true}
 catch(e){say(e?.code=='declined'?'Bạn chưa xác nhận lưu. Bấm lại khi cần.':e?.code=='host_unavailable'?'Ứng dụng này không lưu được tệp. Mở trang bằng trình duyệt.':'Chưa lưu được tệp. Thử lại sau ít giây.');return false}}
let key='';
$('mp4').onclick=async()=>{if(busy){stop=true;return}const k=JSON.stringify(st);if(blob&&key==k){await hand(blob,'mp4');return}
 playing=false;busy=true;stop=false;blob=null;const b=$('mp4');$('png').disabled=$('play').disabled=$('seek').disabled=true;document.querySelector('.edit').inert=true;
 try{if(!inCity())await Film.sharpen([st.home,...film.legs.map(l=>l.b)]);blob=await Film.encode(film,st.shape,p=>{b.textContent=`Dừng (${Math.round(p*100)}%)`;say('Đang dựng video, giữ trang này mở.')},()=>stop);key=k}
 catch(e){say(e.message=='stop'?'Đã dừng dựng video.':e.message=='novideo'?'Trình duyệt này chưa dựng được MP4. Thử Chrome, Edge hoặc Safari bản mới.':'Dựng video bị lỗi. Thử lại, hoặc chọn nhịp nhanh hơn.')}
 busy=false;document.querySelector('.edit').inert=false;$('png').disabled=$('play').disabled=$('seek').disabled=false;b.textContent='Lưu video MP4';paint();if(blob)await hand(blob,'mp4')};
$('png').onclick=()=>{const c=document.createElement('canvas');[c.width,c.height]=st.shape=='tall'?[1080,1920]:[1920,1080];film.draw(c.getContext('2d'),film,film.dur);c.toBlob(b=>b&&hand(b,'png'),'image/png');paint()};
window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});

const hint='Video không kèm nhạc. Chọn nhạc đang hot khi đăng.';
function start(d){if(outside)try{const o=JSON.parse(localStorage.getItem(KEY));if(valid(o))st=adopt(o)}catch{}
 if(valid(d?.st)){st=adopt(d.st);touched=!!d.touched}if(location.hash=='#noi-thanh')st.tab='city';if(location.hash=='#du-lich')st.tab='trips';rows();refresh();
 store().catch(()=>{});
 const places=fetch('places.csv').then(r=>r.text()).then(t=>{all=t.trim().split('\n').slice(1).map(l=>{const[name,cc,lat,lon,a]=l.split(','),al=a?a.split('|'):[];return{name,cc,lat:+lat,lon:+lon,k:[name,...al.filter(x=>!/^[A-Z]{3}$/.test(x))].map(norm),codes:al.filter(x=>/^[A-Z]{2,5}$/.test(x)).map(norm)}})});
 places.catch(()=>say('Chưa tải được danh sách địa điểm. Tải lại trang.'));
 Promise.all([Film.init(),Icons.load(),Film.flags(),document.fonts.load('800 40px "Be Vietnam Pro"','Hành trình ữ').catch(()=>{}),document.fonts.load('600 40px "Be Vietnam Pro"','Việt Nam ữ').catch(()=>{})]).then(()=>{ready=true;say(hint);
  const a=document.activeElement;if(!a||!a.closest('.edit'))rows();refresh()}).catch(()=>say('Không tải được quả địa cầu. Trình duyệt cần bật WebGL.'))}
window.claude?.hot?.snapshot?.(()=>({st:plain(),touched}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
window.__t={seek:x=>{playing=false;T=x;paint()},film:()=>film,encode:()=>Film.encode(film,st.shape,()=>{},()=>false)};
}
