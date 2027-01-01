// city.js: street map of one city, routes along real streets, and the in-town recap film.
const City=(()=>{
const LIST={hcm:'TP. Hồ Chí Minh',hn:'Hà Nội',dn:'Đà Nẵng',hp:'Hải Phòng',ct:'Cần Thơ',hue:'Huế',bl:'Bạc Liêu',bg:'Bắc Giang',bn:'Bắc Ninh',bh:'Biên Hòa',bmt:'Buôn Ma Thuột',cm:'Cà Mau',cl:'Cao Lãnh',dl:'Đà Lạt',dhoi:'Đồng Hới',ht:'Hà Tĩnh',hl:'Hạ Long',hd:'Hải Dương',hy:'Hưng Yên',kt:'Kon Tum',lc:'Lào Cai',lx:'Long Xuyên',mt:'Mỹ Tho',nd:'Nam Định',nt:'Nha Trang',nb:'Ninh Bình',pt:'Phan Thiết',plk:'Pleiku',qng:'Quảng Ngãi',qn:'Quy Nhơn',rg:'Rạch Giá',sl:'Sơn La',tk:'Tam Kỳ',ta:'Tân An',tb:'Thái Bình',tn:'Thái Nguyên',th:'Thanh Hóa',bd:'Thủ Dầu Một',tv:'Trà Vinh',tq:'Tuyên Quang',th2:'Tuy Hòa',qnh:'Uông Bí - Đông Triều',vtri:'Việt Trì',vinh:'Vinh',vl:'Vĩnh Long',vt:'Vũng Tàu',vy:'Vĩnh Yên - Phúc Yên'};
// province (after the 2025 merger) that each map belongs to
const PROV={"hcm":"TP. Hồ Chí Minh","hn":"Hà Nội","dn":"Đà Nẵng","hp":"Hải Phòng","ct":"Cần Thơ","hue":"Huế","nt":"Khánh Hòa","dl":"Lâm Đồng","qn":"Gia Lai","vinh":"Nghệ An","bh":"Đồng Nai","bd":"TP. Hồ Chí Minh","vt":"TP. Hồ Chí Minh","hl":"Quảng Ninh","tn":"Thái Nguyên","bmt":"Đắk Lắk","th":"Thanh Hóa","nd":"Ninh Bình","bn":"Bắc Ninh","hd":"Hải Phòng","tv":"Vĩnh Long","lx":"An Giang","cl":"Đồng Tháp","vl":"Vĩnh Long","mt":"Đồng Tháp","rg":"An Giang","bl":"Cà Mau","cm":"Cà Mau","ta":"Tây Ninh","pt":"Lâm Đồng","th2":"Đắk Lắk","qng":"Quảng Ngãi","tk":"Đà Nẵng","plk":"Gia Lai","kt":"Quảng Ngãi","dhoi":"Quảng Trị","ht":"Hà Tĩnh","nb":"Ninh Bình","tb":"Hưng Yên","hy":"Hưng Yên","vtri":"Phú Thọ","vy":"Phú Thọ","bg":"Bắc Ninh","tq":"Tuyên Quang","sl":"Sơn La","lc":"Lào Cai","qnh":"Quảng Ninh"};
const FONT='"Be Vietnam Pro",system-ui,sans-serif',HOT='#ff5468',UNIT=.00111195; // one map unit in km
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,nf=n=>Math.round(n).toLocaleString('vi-VN'),n1=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:n<10?1:0});
const maps={};
const get=id=>maps[id]??=fetch('c/'+id+'.json').then(r=>{if(!r.ok)throw Error(id);return r.json()}).then(prepare).catch(e=>{delete maps[id];throw e});
function prepare(d){const[b0,b1,,b3]=d.box,k=Math.cos((b1+b3)/2*Math.PI/180),top=(b3-b1)*1e5,m={...d,k,top,w:(d.box[2]-b0)*1e5*k,h:top,edges:[],adj:[],cache:{}};
 m.xy=p=>[(p.lon-b0)*1e5*k,(b3-p.lat)*1e5];m.ll=([x,y])=>({lat:b3-y/1e5,lon:b0+x/1e5/k});
 const line=(f,i)=>{let x=f[i],y=f[i+1];const P=[[x*k,top-y]];for(i+=2;i<f.length;i+=2)P.push([(x+=f[i])*k,top-(y+=f[i+1])]);return P};
 m.sea=new Path2D();for(const poly of d.water)for(const r of poly){line(r,0).forEach(([x,y],i)=>i?m.sea.lineTo(x,y):m.sea.moveTo(x,y));m.sea.closePath()}
 m.ways=[0,1,2,3].map(()=>new Path2D());
 const cost=[.9,1,1.12,1.4];
 for(const f of d.roads){const P=line(f,3),e={a:f[1],z:f[2],P,len:0,c:cost[f[0]]};P.forEach(([x,y],i)=>{i?m.ways[f[0]].lineTo(x,y):m.ways[f[0]].moveTo(x,y);if(i)e.len+=hyp(x-P[i-1][0],y-P[i-1][1])});const n=m.edges.push(e)-1;(m.adj[e.a]??=[]).push(n);(m.adj[e.z]??=[]).push(n)}
 m.wards=d.wards.map(([prov,name,lat,lon,r])=>({prov,name,lat,lon,P:line(r,0)}));delete m.roads;delete m.water;return m}
// ward whose boundary holds a point
function ward(m,p){if(p.lat==null)return null;const[x,y]=m.xy(p);let best=null;for(const w of m.wards){if(w.lat==p.lat&&w.lon==p.lon)return w;let c=false;const P=w.P;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!=(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;if(c)best??=w}if(best)return best;
 // outlines are simplified, so a point can fall in a sliver between two wards: take the closest edge within about 200 m
 let near=180;for(const w of m.wards)for(let i=1;i<w.P.length;i++){const a=w.P[i-1],b=w.P[i],X=b[0]-a[0],Y=b[1]-a[1],u=clamp(((x-a[0])*X+(y-a[1])*Y)/(X*X+Y*Y||1),0,1),d=hyp(a[0]+X*u-x,a[1]+Y*u-y);if(d<near){near=d;best=w}}return best}
function near(m,p){let best=1e18,r=null;m.edges.forEach((e,n)=>e.P.forEach((q,i)=>{const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<best){best=d;r={n,i}}}));
 const e=m.edges[r.n];return{...r,toA:e.P.slice(0,r.i+1).reverse(),toZ:e.P.slice(r.i)}}
const length=P=>P.reduce((s,p,i)=>i?s+hyp(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
// shortest way along the streets, lightly preferring larger ones
function route(m,A,B){const key=[A.lat,A.lon,B.lat,B.lon].join();if(m.cache[key])return m.cache[key];
 const a=m.xy(A),b=m.xy(B),s=near(m,a),t=near(m,b);let P=null;
 if(s.n==t.n){const Q=m.edges[s.n].P;P=s.i<=t.i?Q.slice(s.i,t.i+1):Q.slice(t.i,s.i+1).reverse()}
 else{const D=new Map(),from=new Map(),H=[],es=m.edges[s.n],et=m.edges[t.n],goal={};
  const push=(v,d)=>{H.push([d,v]);let i=H.length-1;while(i){const j=i-1>>1;if(H[j][0]<=H[i][0])break;[H[i],H[j]]=[H[j],H[i]];i=j}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let j=2*i+1;if(j>=H.length)break;if(j+1<H.length&&H[j+1][0]<H[j][0])j++;if(H[i][0]<=H[j][0])break;[H[i],H[j]]=[H[j],H[i]];i=j}}return r};
  const relax=(v,d,f)=>{if(d<(D.get(v)??1e18)){D.set(v,d);from.set(v,f);push(v,d)}};
  relax(es.a,length(s.toA)*es.c,{P:s.toA});relax(es.z,length(s.toZ)*es.c,{P:s.toZ});goal[et.a]=t.toA;if(!goal[et.z]||length(t.toZ)<length(goal[et.z]))goal[et.z]=t.toZ;
  let best=1e18,end=null;while(H.length){const[d,v]=pop();if(d>D.get(v))continue;if(d>=best)break;if(goal[v]){const g=d+length(goal[v])*et.c;if(g<best){best=g;end=v}}for(const n of m.adj[v]){const e=m.edges[n],o=e.a==v?e.z:e.a;relax(o,d+e.len*e.c,{v,n})}}
  if(end!=null){const parts=[goal[end].slice().reverse()];let v=end,f;while((f=from.get(v)).v!=null){const e=m.edges[f.n];parts.unshift(e.z==v?e.P:e.P.slice().reverse());v=f.v}parts.unshift(f.P);P=parts.flat()}}
 P=[a,...(P||[]),b];const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return m.cache[key]={P,cum,km:cum[cum.length-1]*UNIT}}
function fit(P,tall,padX=.66,padY=.4){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const asp=tall?16/9:9/16;return{x:(x0+x1)/2,y:(y0+y1)/2,w:Math.max(900,(x1-x0)/padX,(y1-y0)/padY/asp)}}
// how often a place is visited: [trips in 2026, label], grouped by day, week, month, year
const FREQ={'Theo ngày':[[730,'2 lần mỗi ngày'],[365,'Mỗi ngày']],'Theo tuần':[[300,'Thứ 2 đến thứ 7'],[250,'Thứ 2 đến thứ 6'],[208,'4 lần mỗi tuần'],[156,'3 lần mỗi tuần'],[104,'2 lần mỗi tuần'],[52,'Mỗi tuần 1 lần']],'Theo tháng':[[36,'3 lần mỗi tháng'],[24,'2 lần mỗi tháng'],[12,'Mỗi tháng 1 lần']],'Theo năm':[[6,'6 lần trong năm'],[3,'3 lần trong năm'],[1,'1 lần trong năm']]};
const often=n=>(Object.values(FREQ).flat().find(f=>f[0]==n)||[0,nf(n)+' lần trong năm'])[1];
// back-and-forth runs: pass 0 goes out, pass 1 comes home, and so on, each quicker than the last
const laps=n=>n>=250?5:n>=150?4:n>=50?3:n>=12?2:1;
function passes(l,t){let d=t-l.t1;if(d<=0)return 0;for(let i=0;i<l.beat.length;i++){if(d<l.beat[i])return i+ease(d/l.beat[i]);d-=l.beat[i]}return l.beat.length}
const fold=v=>{const q=v%2;return q>1?2-q:q};
function build(m,c,speed,tall){const H=c.home,ok=c.places.filter(p=>p.lat!=null&&p.times>0),legs=[];
 if(H.lat!=null)for(const p of ok)legs.push({p,r:route(m,H,p),km:0,ward:ward(m,p)?.name||'',prov:ward(m,p)?.prov||''});
 const h=H.lat!=null?m.xy(H):[m.w/2,m.h/2],shown=c.hide&&H.lat!=null?m.xy({lat:Math.round(H.lat*100)/100,lon:Math.round(H.lon*100)/100}):h,top=Math.max(1,...legs.map(l=>l.p.times));
 const k=speed*Math.min(1,26/Math.max(1,legs.length*4.2));let t=2.4,sum=0;
 for(const l of legs){let P=l.r.P;if(c.hide){const i=P.findIndex(q=>hyp(q[0]-h[0],q[1]-h[1])>540);P=[shown,...(i<0?[P[P.length-1]]:P.slice(i))]}
  l.P=P;l.cum=[0];for(let i=1;i<P.length;i++)l.cum.push(l.cum[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));l.to=P[P.length-1];
  l.km=l.r.km*2*l.p.times;l.sum0=sum;sum+=l.km;l.wide=7+11*Math.sqrt(l.p.times/top);l.cam=fit(P,tall,tall?.6:.5,tall?.34:.44);l.t0=t;l.t1=t+.65*k;l.beat=Array.from({length:2*laps(l.p.times)},(_,i)=>i?Math.max(.25,.52*Math.pow(.88,i-1))*k:(1+Math.min(1,l.r.km/12)*.5)*k);l.tA=l.t1+l.beat[0];l.t2=l.t1+l.beat.reduce((a,b)=>a+b);t=l.t3=l.t2+.55*k}
 const all=fit([shown,...legs.flatMap(l=>l.P)],tall,.7,tall?.42:.34);if(!legs.length)all.w=Math.max(all.w,9000);if(tall)all.y+=all.w*.17;else all.y+=all.w*.0225;
 return{m,c,legs,homeWard:H.lat!=null&&ward(m,H)?.name||'',home:shown,all,total:sum,end:t,dur:t+6,draw,most:legs.reduce((a,l)=>!a||l.p.times>a.p.times?l:a,null),trips:legs.reduce((s,l)=>s+l.p.times,0)}}
const blend=(a,b,u)=>{const e=ease(clamp(u,0,1)),d=hyp(a.x-b.x,a.y-b.y),w=Math.exp(mix(Math.log(a.w),Math.log(b.w),e));return{x:mix(a.x,b.x,e),y:mix(a.y,b.y,e),w:w+Math.max(0,d*1.1-Math.max(a.w,b.w)*.5)*Math.sin(Math.PI*e)}};
function camera(f,t){const wide={...f.all,w:f.all.w*1.7};if(t<2.4||!f.legs.length)return blend(wide,f.all,t/2.4);if(t>=f.end)return blend(f.legs[f.legs.length-1].cam,f.all,(t-f.end)/1.3);
 const i=f.legs.findIndex(l=>t<l.t3),l=f.legs[i],c=blend(i?f.legs[i-1].cam:f.all,l.cam,(t-l.t0)/(l.t1-l.t0));return c}
function ground(x,m,c){const W=x.canvas.width,H=x.canvas.height,s=W/c.w,S=Math.min(W,H)/1080;x.setTransform(1,0,0,1,0,0);x.fillStyle='#0f2024';x.fillRect(0,0,W,H);x.setTransform(s,0,0,s,W/2-c.x*s,H/2-c.y*s);x.fillStyle='#14527a';x.fill(m.sea,'evenodd');x.lineJoin=x.lineCap='round';
 const z=clamp(Math.pow(s/S*9,.55),.7,3.2),w=[7,4.6,2.7,1.3].map(v=>v*z*S/s),col=['#6d8b91','#4c686e','#364f55','#263d43'];for(const i of[3,2,1,0]){x.lineWidth=w[i];x.strokeStyle=col[i];x.stroke(m.ways[i])}x.setTransform(1,0,0,1,0,0);return p=>[(p[0]-c.x)*s+W/2,(p[1]-c.y)*s+H/2]}
function part(l,u){const d=l.cum[l.cum.length-1]*u,P=[l.P[0]];let i=1;while(i<l.P.length&&l.cum[i]<=d)P.push(l.P[i++]);if(i<l.P.length){const q=(d-l.cum[i-1])/(l.cum[i]-l.cum[i-1]||1);P.push([mix(l.P[i-1][0],l.P[i][0],q),mix(l.P[i-1][1],l.P[i][1],q)])}return P}
// piece of a route between two fractions of its length
function piece(l,a,b){const L=l.cum[l.cum.length-1],at=u=>{const d=L*clamp(u,0,1);let i=1;while(i<l.P.length-1&&l.cum[i]<d)i++;const q=clamp((d-l.cum[i-1])/(l.cum[i]-l.cum[i-1]||1),0,1);return[mix(l.P[i-1][0],l.P[i][0],q),mix(l.P[i-1][1],l.P[i][1],q)]};
 const d0=L*clamp(a,0,1),d1=L*clamp(b,0,1);return[at(a),...l.P.filter((_,i)=>l.cum[i]>d0&&l.cum[i]<d1),at(b)]}
// a vehicle on its route after v passes, with a light trail behind it
function runner(x,f,l,v,px,S,z){const u=fold(v),dir=v%2<1?1:-1,a=px(l.P[0]),b=px(l.to),len=Math.max(hyp(a[0]-b[0],a[1]-b[1]),60*S),tail=clamp(190*S/len,.05,.4),T=[1,.62,.3];x.strokeStyle='#ffe3a3';
 T.forEach((q,i)=>{const e=u-dir*tail*q,P=piece(l,Math.min(u,e),Math.max(u,e)).map(px);x.beginPath();P.forEach(([X,Y],j)=>j?x.lineTo(X,Y):x.moveTo(X,Y));x.globalAlpha=[.22,.4,.75][i];x.lineWidth=[15,11,7][i]*S;x.stroke()});x.globalAlpha=1;
 const g=clamp(28*S/len,.01,.15),[p,q]=[piece(l,u-g,u),piece(l,u,u+g)],s=px(p[0]),e=px(q[q.length-1]),[X,Y]=px(q[0]);Icons.vehicle(x,f.c.ride,X,Y,dir>0?Math.atan2(e[1]-s[1],e[0]-s[0]):Math.atan2(s[1]-e[1],s[0]-e[0]),z)}
// label in the same style as the travel film: place name, then its ward below. Returns its size; draws only when given a corner
function card(x,title,wd,z,X,Y){const max=Math.min(x.canvas.width*.86,z*13),fit=(s,wt,k)=>{x.font=`${wt} ${k}px ${FONT}`;const q=x.measureText(s).width;if(q>max)x.font=`${wt} ${k*max/q}px ${FONT}`;return Math.min(q,max)},k2=Math.max(z*.5,Math.min(z*.8,27*Math.min(x.canvas.width,x.canvas.height)/1080)),a=fit(title,800,z),w=Math.max(a,wd?fit(wd,600,k2):0),h=z*1.15+(wd?k2*1.3:0);
 if(X!=null){x.textAlign='center';x.lineJoin='round';const put=(s,wt,k,y)=>{fit(s,wt,k);x.lineWidth=k*.2;x.strokeStyle='#071316d8';x.strokeText(s,X+w/2,y);x.fillStyle='#fff';x.fillText(s,X+w/2,y)};put(title,800,z,Y+z*.92);if(wd)put(wd,600,k2,Y+z*1.1+k2)}return[w,h]}
// where each label sits in the closing view, worked out once so that none cover each other, a pin, or the figures
function layout(x,f,S){const W=x.canvas.width,H=x.canvas.height,tall=H>W,key=W+'x'+H;if(f.tags?.key==key)return f.tags;const s=W/f.all.w,at=p=>[(p[0]-f.all.x)*s+W/2,(p[1]-f.all.y)*s+H/2],top=H*.17,low=H*(tall?.69:.68),
 L=[[f.home,f.c.home.title,f.homeWard],...f.legs.map(l=>[l.to,l.p.title,l.ward])],pins=L.map(([p])=>{const[X,Y]=at(p);return[X-38*S,Y-92*S,X+38*S,Y]}),box=[],out=[];
 const cross=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 for(const[p,title,wd]of L){const[X,Y]=at(p),z=34*S,[w,h]=card(x,title,wd,z),g=12*S,e=44*S;let best=null;
  for(const[dx,dy]of[[-w/2,g],[e,-h*.9],[-w-e,-h*.9],[-w/2,-98*S-h],[e,g],[-w-e,g],[e,-h-70*S],[-w-e,-h-70*S]]){const a=clamp(X+dx,16*S,W-16*S-w),b=clamp(Y+dy,top,low-h),r=[a,b,a+w,b+h],bad=box.reduce((n,o)=>n+3*cross(r,o),0)+pins.reduce((n,o)=>n+cross(r,o),0)+Math.abs(a-X-dx)+Math.abs(b-Y-dy);if(!best||bad<best.bad-1)best={bad,r}}
  box.push(best.r);out.push({title,wd,z,dx:best.r[0]-X,dy:best.r[1]-Y,p})}
 out.key=key;return f.tags=out}
function draw(x,f,t){const W=x.canvas.width,H=x.canvas.height,tall=H>W,S=Math.min(W,H)/1080,px=ground(x,f.m,camera(f,t)),done=t>=f.end;
 const text=(s,X,Y,z,wt=800,max=W*.86)=>{x.textAlign='center';x.lineJoin='round';x.font=`${wt} ${z*S}px ${FONT}`;const q=x.measureText(s).width;if(q>max)x.font=`${wt} ${z*S*max/q}px ${FONT}`;x.lineWidth=z*S*.2;x.strokeStyle='#071316d8';x.strokeText(s,X,Y);x.fillStyle='#fff';x.fillText(s,X,Y)};
 const shade=(y0,y1,a)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#07131600');g.addColorStop(1,`rgba(7,19,22,${a})`);x.fillStyle=g;x.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0))};
 let now=null,labels=null;const run=[];
 for(const l of f.legs){if(t<l.t1)break;const v=passes(l,t),P=part(l,Math.min(1,v)).map(px),live=t<l.t3;x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));
  x.globalAlpha=live||done?1:.55;x.strokeStyle='#07131699';x.lineWidth=(l.wide+9)*S;x.stroke();x.strokeStyle=HOT;x.lineWidth=l.wide*S;x.stroke();x.globalAlpha=1;
  if(live&&v<l.beat.length)run.push([l,v,172])}
 // closing view: every route keeps running at once, then the vehicles shrink away so the last frame is clean
 const left=1-step(f.dur-.7,f.dur-.15,t);if(done&&left>.02)f.legs.forEach((l,i)=>{const d=t-f.end-.5-i*.22;if(d>0)run.push([l,1+d/(1.5-.16*laps(l.p.times)),118*left])});
 const hit=(l,end)=>run.reduce((m,[r,v])=>Math.max(m,(!l||r===l)&&v>.5?clamp(1-Math.abs(fold(v)-end)/.14,0,1):0),0);
 const pins=f.legs.filter(l=>t>=l.tA-.1);now=f.legs.find(l=>t>=l.t0&&t<l.t3);
 if(f.c.home.lat!=null)Icons.mark(x,'pin-'+f.c.home.kind in Icons.url?f.c.home.kind:'home',...px(f.home),118*S*(1+.16*hit(null,0)));
 for(const l of pins){const z=l===now?118*(.4+.6*step(l.tA-.1,l.tA+.18,t)):done?104:84;Icons.mark(x,l.p.kind,...px(l.to),z*S*(1+.2*hit(l,1)))}
 if(now){const A=px(f.home),B=px(now.to),up=B[1]>=A[1],put=(P,title,wd,z,above,a)=>{if(a<=0)return;const[w,h]=card(x,title,wd,z);x.globalAlpha=a;const side=!tall&&(P===B?B[0]>=A[0]:B[0]<A[0])?1:-1;card(x,title,wd,z,clamp(tall?P[0]-w/2:side>0?P[0]+72*S:P[0]-72*S-w,30*S,W-30*S-w),(tall?above?P[1]-124*S-h:P[1]+22*S:P[1]-56*S-h/2)+(1-a)*40*S);x.globalAlpha=1};
  labels=()=>{put(A,f.c.home.title,f.homeWard,46*S,up,step(now.t0+(now.t1-now.t0)*.6,now.t1,t));put(B,now.p.title,now.ward&&now.ward+', '+now.prov,80*S,!up,step(now.tA-.12,now.tA+.16,t))}}
 for(const[l,v,z]of run)runner(x,f,l,v,px,S*(done?left:1),z*S);
 if(t<2.4){const a=1-step(1.8,2.3,t);x.globalAlpha=a;shade(H*.34,0,.85);text(f.c.title,W/2,tall?H*.17:H*.18,100);text(LIST[f.c.id],W/2,(tall?H*.17:H*.18)+76*S,48,600);x.globalAlpha=1}
 else if(now){shade(H*.25,0,.8);shade(H*.74,H,.85);labels();text(often(now.p.times),W/2,tall?H*.15:H*.14,76);const u=passes(now,t)/now.beat.length;text(nf(now.sum0+now.km*u)+' km',W/2,tall?H*.82:H*.9,64);if(u>0)text(`${nf(Math.max(1,now.p.times*u))} lượt đi về, cách nhà ${n1(now.r.km)} km`,W/2,(tall?H*.82:H*.9)+54*S,40,600)}
 else{const z=step(f.end+.8,f.end+1.5,t);x.globalAlpha=z;if(f.c.home.lat!=null)for(const o of layout(x,f,S)){const[X,Y]=px(o.p);card(x,o.title,o.wd,o.z,X+o.dx,Y+o.dy)}
  shade(H*.25,0,.85);shade(tall?H*.58:H*.62,tall?H*.76:H*.84,.94);x.fillStyle='rgba(7,19,22,.94)';x.fillRect(0,tall?H*.76:H*.84,W,H);text(f.c.title,W/2,tall?H*.14:H*.14,88);
  const g=step(f.end+.9,f.end+2.3,t),y=tall?H*.765:H*.82;text(nf(f.total*g)+' km',W/2,y,132);text(`${nf(f.trips)} lượt đi   ${f.legs.length} nơi`,W/2,y+72*S,46,600);if(f.most)text(`Hay đến nhất: ${f.most.p.title}`,W/2,y+(tall?136:124)*S,42,600);x.globalAlpha=1}
 x.textAlign='right';x.font=`400 ${20*S}px ${FONT}`;x.fillStyle='#ffffff9c';x.fillText('© OpenStreetMap',W-22*S,H-20*S);x.textAlign='center'}
function picker(x,m,c,title){const px=ground(x,m,c),W=x.canvas.width,H=x.canvas.height,S=Math.min(W,H)/720,w0=ward(m,m.ll([c.x,c.y]));if(w0){x.beginPath();w0.P.map(px).forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle='#ff546822';x.fill();x.lineWidth=3*S;x.strokeStyle=HOT;x.stroke()}Icons.mark(x,'other',W/2,H/2,92*S);x.beginPath();x.arc(W/2,H/2,5*S,0,7);x.fillStyle='#fff';x.fill();x.font=`600 ${20*S}px ${FONT}`;x.textAlign='center';x.lineWidth=5*S;x.strokeStyle='#071316';x.lineJoin='round';
 const big=m.streets.slice(0,400),box=[];let n=0;for(const[s,la,lo]of[...big.slice(0,60),...m.spots.filter(s=>/^(Công viên|Hồ |Sân bay|Ga |Bến xe|Chợ|Vincom|AEON|Bệnh viện)/.test(s[0])).slice(0,120),...big.slice(60)]){const[X,Y]=px(m.xy({lat:la,lon:lo}));if(X<60||Y<30||X>W-60||Y>H-20||Math.abs(X-W/2)<80*S&&Math.abs(Y-H/2)<90*S)continue;const w=x.measureText(s).width/2+8,b=[X-w,Y-22*S,X+w,Y+8*S];if(box.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;box.push(b);x.strokeText(s,X,Y);x.fillStyle='#cfe1e4';x.fillText(s,X,Y);if(++n>26)break}}
return{LIST,PROV,FREQ,often,ward,get,build,picker,nf,n1}})();
