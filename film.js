// film.js: builds the timeline from a list of legs and draws any moment of it onto a canvas.
const Film=(()=>{
const V=THREE.Vector3,R=Math.PI/180,HOT='#ff5468',FONT='"Be Vietnam Pro",system-ui,sans-serif';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// same axes as THREE.SphereGeometry, so a texture lands where the coordinates say
const at=(lat,lon)=>new V(Math.cos(lat*R)*Math.cos(lon*R),Math.sin(lat*R),-Math.cos(lat*R)*Math.sin(lon*R));
const ang=(a,b)=>Math.acos(clamp(a.dot(b),-1,1));
const slerp=(a,b,t)=>{const w=ang(a,b);if(w<1e-5)return a.clone();if(w>3.1)return a.clone().lerp(b,t).add(new V(0,Math.sin(Math.PI*t),0)).normalize();return a.clone().multiplyScalar(Math.sin((1-t)*w)/Math.sin(w)).addScaledVector(b,Math.sin(t*w)/Math.sin(w))};
const nf=n=>Math.round(n).toLocaleString('vi-VN');
let gl,scene,cam,ball,sheet,flagAt={};const tiles={};
async function image(u){const r=await fetch(u);if(!r.ok)throw Error(u);const s=URL.createObjectURL(await r.blob()),i=new Image();i.src=s;await i.decode();return i}
function texture(i){const t=new THREE.Texture(i);t.anisotropy=8;t.needsUpdate=true;return t}
async function init(){
 gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setClearColor(0x02060a);
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(30,1,.02,20);
 const glow=new THREE.Mesh(new THREE.SphereGeometry(1.09,96,64),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=normalize(q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec3 n,p;void main(){float f=max(0.,dot(n,p));gl_FragColor=vec4(.38,.72,1.,pow(f,2.2)*3.2);}'}));
 scene.add(glow);
 ball=new THREE.Mesh(new THREE.SphereGeometry(1,192,96),new THREE.MeshBasicMaterial({map:texture(await image('earth.jpg'))}));scene.add(ball);
}
async function flags(){const[i,c]=await Promise.all([image('flags.png'),fetch('flags.csv').then(r=>r.text())]);sheet=i;c.trim().split('\n').slice(1).forEach(l=>{const[k,...n]=l.split(',');flagAt[k]=n.map(Number)})}
// sharper satellite squares, only around the places being visited
async function sharpen(places){const want=new Set(),sheets={},sheetOf=n=>sheets[n]??=image('t/s'+n+'.jpg');
 for(const p of places)for(const dy of[-7,0,7])for(const dx of[-6,0,6]){const r=clamp(Math.floor((90-p.lat-dy)/22.5),0,7),c=(Math.floor((p.lon+dx+180)/22.5)+16)%16;want.add(r+'-'+c)}
 for(const k in tiles)if(!want.has(k)&&tiles[k].m){scene.remove(tiles[k].m);tiles[k].m.material.map.dispose();tiles[k].m.geometry.dispose();delete tiles[k]}
 await Promise.all([...want].map(async k=>{if(tiles[k])return tiles[k].wait;const[r,c]=k.split('-').map(Number),o=tiles[k]={};
  return o.wait=sheetOf((r>>1)+'-'+(c>>1)).then(i=>{if(tiles[k]!==o)return;const q=Math.PI/8,cv=document.createElement('canvas');cv.width=cv.height=1024;cv.getContext('2d').drawImage(i,(c&1)*1024,(r&1)*1024,1024,1024,0,0,1024,1024);const t=texture(cv);
   o.m=new THREE.Mesh(new THREE.SphereGeometry(1.0004,24,24,c*q,q,r*q,q),new THREE.MeshBasicMaterial({map:t}));scene.add(o.m)}).catch(()=>{delete tiles[k]})}))}
function build(s){ // s:{title,home,legs:[{a,b,mode,month,back,km}],speed,stats}
 const pts=new Map(),vec=p=>{const k=p.name+p.cc;if(!pts.has(k))pts.set(k,{p,v:at(p.lat,p.lon)});return pts.get(k)};
 const H=vec(s.home),raw=s.legs.reduce((n,l)=>n+(l.back?.75:1.3+Math.min(1,l.km/9000)*.8+.95),0),k=s.speed*Math.min(1,30/Math.max(raw,1));
 let t=2.6,w=14,sum=0;const first=s.legs[0];if(first)w=clamp(ang(H.v,vec(first.b).v)/R*.9,10,46);const w0=w;
 const legs=s.legs.map(l=>{const A=vec(l.a),B=vec(l.b),g=ang(A.v,B.v)/R,go=(l.back?.75:1.3+Math.min(1,l.km/9000)*.8)*k,hold=l.back?.05*k:.95*k,
   wb=clamp(g*.9,10,46),o={...l,A,B,g,t0:t,t1:t+go,t2:t+go+hold,wa:w,wb,peak:clamp(g*1.5,10,150),sum0:sum,lift:l.mode=='plane'?Math.min(.14,g*R*.16):0};
   o.path=Array.from({length:65},(_,i)=>slerp(A.v,B.v,i/64).multiplyScalar(1+Math.sin(Math.PI*i/64)*o.lift+.0006));
   t=o.t2;w=wb;sum+=l.km;return o});
 let mid=H.v.clone();for(const x of pts.values())mid.add(x.v);mid=mid.length()<.2?H.v.clone():mid.normalize();
 let wide=12;for(const x of pts.values())wide=Math.max(wide,ang(mid,x.v)/R*2.7);
 const last=legs[legs.length-1];
 return{...s,draw,H,pts:[...pts.values()],legs,w0,wEnd:w,end:t,vEnd:last?last.B.v:H.v,mid,wide:Math.min(wide,180),total:sum,dur:t+5.2}}
function camera(f,t){
 if(t<2.6){const u=ease(clamp((t-.5)/2.1,0,1)),far=at(f.H.p.lat*.4,f.H.p.lon+75-t*14);return[slerp(far,f.H.v,u),mix(180,f.w0,u)]}
 if(t>=f.end){const u=ease(clamp((t-f.end)/1.7,0,1));return[slerp(f.vEnd,f.mid,u),mix(f.wEnd,f.wide,u)]}
 const l=f.legs.find(l=>t<l.t2)||f.legs[f.legs.length-1],u=ease(clamp((t-l.t0)/(l.t1-l.t0),0,1));
 return[slerp(l.A.v,l.B.v,u),mix(l.wa,l.wb,u)+Math.max(0,l.peak-Math.max(l.wa,l.wb))*Math.sin(Math.PI*u)]}
const stars=Array.from({length:150},(_,i)=>{const r=n=>{const x=Math.sin(i*n)*43758.5;return x-Math.floor(x)};return[r(12.9),r(78.2),.5+r(3.7)*1.3,.25+r(9.1)*.6]});
function draw(ctx,f,t){
 const W=ctx.canvas.width,Hh=ctx.canvas.height,tall=Hh>W,S=Math.min(W,Hh)/1080,[c,w]=camera(f,t);
 const s=gl.getSize(new THREE.Vector2());if(s.x!=W||s.y!=Hh)gl.setSize(W,Hh,false);
 cam.aspect=W/Hh;const tv=Math.tan(15*R),th=tall?tv*cam.aspect:tv,h=w/2*R,D=Math.cos(h)+Math.sin(h)/th+1*Math.pow(w/180,4);
 cam.position.copy(c).multiplyScalar(D);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.near=Math.max(.01,(D-1.16)*.6);cam.far=D+2;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 gl.render(scene,cam);ctx.drawImage(gl.domElement,0,0,W,Hh);
 const C=cam.position,see=(v,x=0)=>v.dot(C)>1-x*3,px=v=>{const q=v.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*Hh]};
 const rim=Hh/2*(1.05/Math.sqrt(Math.max(.01,D*D-1.1)))/tv;
 if(w>60){ctx.fillStyle='#fff';for(const[x,y,r,a]of stars){const X=x*W,Y=y*Hh;if(Math.hypot(X-W/2,Y-Hh/2)<rim*1.08)continue;ctx.globalAlpha=a;ctx.beginPath();ctx.arc(X,Y,r*S*1.6,0,7);ctx.fill()}ctx.globalAlpha=1}
 ctx.lineCap=ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='alphabetic';
 const now=f.legs.find(l=>t>=l.t0&&t<l.t2),done=t>=f.end;let head=null;
 for(const l of f.legs){if(t<l.t0)break;const u=ease(clamp((t-l.t0)/(l.t1-l.t0),0,1)),n=u*64,P=[];
  for(let i=0;i<=Math.floor(n);i++)P.push(l.path[i]);
  const e=l.path[Math.floor(n)].clone().lerp(l.path[Math.min(64,Math.floor(n)+1)],n%1);P.push(e);
  const live=l===now&&u<1;ctx.beginPath();let on=0;for(const v of P){if(!see(v,l.lift)){on=0;continue}const[x,y]=px(v);on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=1}
  ctx.globalAlpha=live||done?1:.6;ctx.strokeStyle='#ff546855';ctx.lineWidth=(live?20:12)*S;ctx.stroke();ctx.strokeStyle=HOT;ctx.lineWidth=(live?8:5)*S;ctx.stroke();if(live){ctx.strokeStyle='#fff';ctx.lineWidth=3*S;ctx.stroke()}ctx.globalAlpha=1;
  if(live){const i=clamp(Math.floor(n),0,63),a=px(l.path[i]),b=px(l.path[i+1]);head=[...px(e),Math.atan2(b[1]-a[1],b[0]-a[0]),l.mode,Math.min(1,Math.min(u,1-u)*12+.5)]}}
 const been=f.pts.filter(x=>x===f.H||f.legs.some(l=>l.B===x&&t>=l.t1));
 for(const x of been){if(!see(x.v))continue;const[X,Y]=px(x.v);ctx.beginPath();ctx.arc(X,Y,11*S,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.beginPath();ctx.arc(X,Y,6.5*S,0,7);ctx.fillStyle=HOT;ctx.fill()}
 if(head){const[x,y,a,m,z]=head;Icons.vehicle(ctx,m,x,y,a,(m=='plane'?190:178)*S*z)}
 const text=(s,x,y,z,wt=800,max=W*.86,col='#fff')=>{ctx.font=`${wt} ${z*S}px ${FONT}`;const q=ctx.measureText(s).width;if(q>max)ctx.font=`${wt} ${z*S*max/q}px ${FONT}`;ctx.lineWidth=z*S*.16;ctx.strokeStyle='#020a10b0';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)};
 const flag=(cc,x,y,hh)=>{const q=flagAt[cc];if(!q||!sheet)return;const ww=hh*q[2]/q[3];ctx.drawImage(sheet,...q,x-ww/2,y-hh/2,ww,hh)};
 const shade=(y0,y1,a)=>{const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#02060a00');g.addColorStop(1,`rgba(2,6,10,${a})`);ctx.fillStyle=g;ctx.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0))};
 const top=tall?Hh*.15:Hh*.15;
 if(t<2.6){const a=1-step(1.7,2.4,t);ctx.globalAlpha=a;text(f.title,W/2,tall?Hh*.19:Hh*.2,104);text('Khởi hành từ '+f.H.p.name,W/2,tall?Hh*.83:Hh*.88,46,600);ctx.globalAlpha=1}
 else if(now){shade(Hh*.24,0,.55);shade(Hh*.72,Hh,.6);
  text('Tháng '+now.month,W/2,top,76);
  const u=ease(clamp((t-now.t0)/(now.t1-now.t0),0,1));text(nf(now.sum0+now.km*u)+' km',W/2,tall?Hh*.82:Hh*.92,64);
  if(!now.back&&t>now.t1-.12){const z=step(now.t1-.12,now.t1+.16,t),[x,y]=px(now.B.v);ctx.save();ctx.globalAlpha=z;ctx.translate(W/2,y+(1-z)*40*S);
   flag(now.B.p.cc,0,-104*S,84*S);text(now.B.p.name,0,118*S,92);text(now.B.p.land,0,178*S,44,600);ctx.restore()}}
 else{const z=step(f.end+1.1,f.end+1.9,t);ctx.globalAlpha=z;shade(Hh*.3,0,.7);shade(tall?Hh*.52:Hh*.45,Hh,.92);
  text(f.title,W/2,tall?Hh*.15:Hh*.15,88);
  const boxes=[];for(const x of f.pts){if(!see(x.v))continue;const[X,Y]=px(x.v);ctx.font=`600 ${32*S}px ${FONT}`;const q=ctx.measureText(x.p.name).width;
   for(const[dx,dy]of[[q/2+20*S,11*S],[-q/2-20*S,11*S],[0,-24*S],[0,48*S]]){const b=[X+dx-q/2,Y+dy-32*S,X+dx+q/2,Y+dy+8*S];if(b[0]<12*S||b[2]>W-12*S||b[3]>Hh*(tall?.69:.7)||boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;boxes.push(b);text(x.p.name,X+dx,Y+dy,32,600);break}}
  const g=step(f.end+1.2,f.end+2.6,t),y=tall?Hh*.765:Hh*.83,n=f.stats;
  text(nf(f.total*g)+' km',W/2,y,132);
  text([n.trips+' chuyến',n.places+' nơi',n.lands+' quốc gia/vùng'].join('   '),W/2,y+72*S,46,600);
  const fl=n.codes.slice(0,12),fw=Math.min(84*S,W*.8/Math.max(1,fl.length));fl.forEach((cc,i)=>flag(cc,W/2+(i-(fl.length-1)/2)*fw,y+(tall?140:126)*S,fw*.62));ctx.globalAlpha=1}
}
function flagURL(cc){const q=flagAt[cc];if(!q)return'';if(!q.url){const c=document.createElement('canvas');c.width=q[2];c.height=q[3];c.getContext('2d').drawImage(sheet,...q.slice(0,4),0,0,q[2],q[3]);q.url=c.toDataURL()}return q.url}
async function encode(f,shape,tick,stop){
 if(!self.VideoEncoder)throw Error('novideo');let W,H,cfg,kind;
 const tries=[[1080,1920,'avc1.640028','avc',12e6],[1080,1920,'avc1.4d0028','avc',12e6],[720,1280,'avc1.42001f','avc',7e6],[1080,1920,'vp09.00.40.08','vp9',12e6]];
 for(const[a,b,codec,k,bitrate]of tries){[W,H]=shape=='tall'?[a,b]:[b,a];const q={codec,width:W,height:H,bitrate,framerate:30};try{if((await VideoEncoder.isConfigSupported(q)).supported){cfg=q;kind=k;break}}catch{}}
 if(!cfg)throw Error('novideo');
 const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:kind,width:W,height:H},fastStart:'in-memory'});let err;
 const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>err=e});enc.configure(cfg);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),N=Math.round(f.dur*30);
 try{for(let i=0;i<N;i++){if(err)throw err;if(stop())throw Error('stop');f.draw(x,f,i/30);const v=new VideoFrame(cv,{timestamp:Math.round(i*1e6/30),duration:33333});enc.encode(v,{keyFrame:i%60==0});v.close();
  if(i%3==0){tick(i/N);await new Promise(r=>setTimeout(r))}while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,5))}
 await enc.flush();if(err)throw err;mux.finalize()}finally{if(enc.state!='closed')enc.close()}
 return new Blob([mux.target.buffer],{type:'video/mp4'})}
return{init,flags,sharpen,build,draw,encode,flagURL,nf,km:(a,b)=>ang(at(a.lat,a.lon),at(b.lat,b.lon))*6371}})();
