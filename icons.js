// icons.js: coloured vehicle stickers (side view faces right, plane is seen from above with its nose up) and place pins.
const Icons=(()=>{
// s = outline used for the white sticker edge, d = the drawing itself
const wheel=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#20262b"/><circle cx="${x}" cy="${y}" r="${r*.58}" fill="#c9d3d8"/><circle cx="${x}" cy="${y}" r="${r*.22}" fill="#59656c"/><path d="M${x-r*.5} ${y}H${x+r*.5}M${x} ${y-r*.5}V${y+r*.5}" stroke="#8a979e" stroke-width="1.4"/>`;
const V={
plane:{top:1,s:'M64 5C70 5 73 15 73 27V45L121 75V88L73 75V99L90 112V121L64 115 38 121V112L55 99V75L7 88V75L55 45V27C55 15 58 5 64 5Z',d:`
 <path d="M55 45 7 75V88L55 75ZM73 45 121 75V88L73 75Z" fill="#dfe8ee"/><path d="M7 75 55 45V53L7 82ZM121 75 73 45V53L121 82Z" fill="#fff"/>
 <path d="M7 75V88L21 84V66.300ZM121 75V88L107 84V66.300Z" fill="#ff5468"/>
 <rect x="27" y="57" width="9" height="19" rx="4.500" fill="#2a78b8"/><rect x="92" y="57" width="9" height="19" rx="4.500" fill="#2a78b8"/><path d="M27 62a4.500 4.500 0 0 1 9 0ZM92 62a4.500 4.500 0 0 1 9 0Z" fill="#8fd0f5"/>
 <path d="M55 97 38 112V121L64 115 90 121V112L73 97Z" fill="#ff5468"/><path d="M64 97V115L38 121V112L55 97Z" fill="#ff8492"/>
 <path d="M64 5C70 5 73 15 73 27V99C73 108 68 114 64 117 60 114 55 108 55 99V27C55 15 58 5 64 5Z" fill="#fff"/><path d="M64 5C70 5 73 15 73 27V99C73 108 68 114 64 117Z" fill="#cfdbe3"/>
 <path d="M57.500 20Q64 12 70.500 20L69 27Q64 23.500 59 27Z" fill="#17405f"/><path d="M59 20Q62 16 64 16V21Q61 22 59.500 24Z" fill="#6fb9e6"/>
 <path d="M64 92V117C61 114 58.500 108 58.500 100Z" fill="#ff5468"/><path d="M64 92V117C67 114 69.500 108 69.500 100Z" fill="#d93a50"/>
 <path d="M57.500 34V88M70.500 34V88" stroke="#3d6b8a" stroke-width="2.400" stroke-dasharray="2.600 4.200"/>`},
car:{s:'M6 84V64Q7 56 17 54L32 51 46 33Q49 29 55 29H84Q90 29 94 34L106 51 116 54Q123 57 123 65V84Q123 88 118 88H111A14 14 0 0 1 84 88H46A14 14 0 0 1 19 88H10Q6 88 6 84Z',d:`
 <path d="M6 84V64Q7 56 17 54L32 51 46 33Q49 29 55 29H84Q90 29 94 34L106 51 116 54Q123 57 123 65V84Q123 88 118 88H10Q6 88 6 84Z" fill="#ff5468"/>
 <path d="M6 74H123V84Q123 88 118 88H10Q6 88 6 84Z" fill="#c92f47"/><path d="M17 54 32 51H106L116 54Q119 55.500 121 58H9Q12 55 17 54Z" fill="#ff8c99"/>
 <path d="M39 51 50 37Q51.500 35 55 35H67V51ZM72 35H83Q87 35 89 38L98 51H72Z" fill="#bfe6fa"/><path d="M39 51 50 37Q51.500 35 55 35H59L47 51ZM72 51V47L80 35H84L73 51Z" fill="#fff" opacity=".75"/>
 <path d="M69.500 54V82M37 62V54" stroke="#b32940" stroke-width="2"/><rect x="74" y="60" width="9" height="3" rx="1.500" fill="#ffd9de"/><rect x="42" y="60" width="9" height="3" rx="1.500" fill="#ffd9de"/>
 <path d="M114 61H122Q123 64 123 69H117Q113 66 114 61Z" fill="#ffe27a"/><path d="M6 62H13V70H6Z" fill="#7d1426"/><path d="M4 79H14V85H8ZM115 79H125V85H115Z" fill="#e7eef1"/>
 <path d="M17 88A15.500 15.500 0 0 1 48 88ZM82 88A15.500 15.500 0 0 1 113 88Z" fill="#5b1420"/>${wheel(32.5,88,12.5)}${wheel(97.5,88,12.5)}`},
moto:{s:'M16 90A17 17 0 0 1 24 74L20 60Q20 54 27 53H58Q62 53 63 57L65 70H76L84 47 78 37 82 31 95 34 99 42 95 46 104 72A17 17 0 1 1 86 90H50A17 17 0 1 1 16 90Z',d:`
 <path d="M92 41 105 89" stroke="#aab7be" stroke-width="5" stroke-linecap="round"/><path d="M93 43 106 88" stroke="#f2f6f8" stroke-width="1.700"/>
 <path d="M30 88 62 82" stroke="#77858d" stroke-width="7" stroke-linecap="round"/><path d="M14 92 44 89" stroke="#c9d3d8" stroke-width="5.500" stroke-linecap="round"/><path d="M14 92 24 91" stroke="#59656c" stroke-width="5.500" stroke-linecap="round"/>
 ${wheel(33,90,14.5)}${wheel(104,90,14.5)}
 <path d="M22 66Q24 58 34 58H58L65 74H78L86 44 95 44 92 66 84 84Q83 87 79 87H58Q52 87 50 82 46 72 34 72L20 74Z" fill="#1fa7a0"/>
 <path d="M22 66Q24 58 34 58H58L60 63H36Q27 63 22 69ZM86 44H95L94 50H84.500Z" fill="#74e0d6"/><path d="M58 80H84L83.500 85Q82.500 87 79 87H58Q53 87 50.500 83Z" fill="#12706f"/>
 <path d="M88 76Q92 69 104 70 114 71 118 78L112 77Q104 74 97 79Z" fill="#1fa7a0"/><path d="M90 74Q95 70 104 70.500 110 71 114 74 104 71.500 96 75Z" fill="#9becdf"/>
 <path d="M21 57Q21 52 28 52H54Q61 52 62 58L40 59Q28 60 22 61Z" fill="#3a2a25"/><path d="M25 54.500Q40 52 56 54.500" stroke="#8b6a5d" stroke-width="2" fill="none"/>
 <path d="M17 60 23 59V66L18 67Z" fill="#ff5468"/><path d="M90 42 81 35" stroke="#2b3338" stroke-width="5" stroke-linecap="round"/><path d="M82 29 79 36" stroke="#8a979e" stroke-width="2.500"/><circle cx="83" cy="27" r="4.500" fill="#bfe6fa" stroke="#2b3338" stroke-width="2"/>
 <path d="M88 36Q98 35 100 43 98 48 91 48Z" fill="#1fa7a0"/><path d="M96 38Q101 39 101 44 99 47 96 47Z" fill="#ffe27a"/>`},
bus:{s:'M6 36Q6 28 14 28H112Q118 28 120 34L124 62V86Q124 90 120 90H110A13 13 0 0 1 84 90H46A13 13 0 0 1 20 90H10Q6 90 6 86Z',d:`
 <path d="M6 36Q6 28 14 28H112Q118 28 120 34L124 62V86Q124 90 120 90H10Q6 90 6 86Z" fill="#35a34a"/><path d="M6 36Q6 28 14 28H112Q118 28 120 34H7Z" fill="#8bdc97"/><path d="M6 78H124V86Q124 90 120 90H10Q6 90 6 86Z" fill="#1f6b31"/><path d="M6 66H124V71H6Z" fill="#ffe27a"/>
 <g fill="#bfe6fa"><rect x="12" y="40" width="18" height="19" rx="3"/><rect x="34" y="40" width="18" height="19" rx="3"/><rect x="56" y="40" width="18" height="19" rx="3"/><path d="M103 40H117L120 59H103Z"/></g><rect x="79" y="39" width="19" height="46" rx="3" fill="#175226"/><path d="M81 41H87.500V82H81ZM89.500 41H96V82H89.500Z" fill="#a5dcf3"/>
 <path d="M14 57 24 41H29L19 57ZM58 57 68 41H73L63 57ZM105 57 112 41H116L109 57Z" fill="#fff" opacity=".65"/><path d="M119 73H124V80H119Z" fill="#fff5bf"/><path d="M6 73H10V80H6Z" fill="#ff5468"/>${wheel(33,90,11.5)}${wheel(97,90,11.5)}`},
train:{s:'M4 38Q4 32 10 32H78Q106 34 121 64 126 76 118 84L112 88H124V98H4Z',d:`
 <path d="M2 97H126" stroke="#6b4a36" stroke-width="5" stroke-dasharray="6 5"/><path d="M2 93H126" stroke="#c9d3d8" stroke-width="3"/>
 <path d="M4 38Q4 32 10 32H78Q106 34 121 64 126 76 118 82 112 86 104 86H4Z" fill="#f4f7f9"/><path d="M4 38Q4 32 10 32H78Q92 33 103 42H4Z" fill="#fff"/>
 <path d="M4 64H121Q126 76 118 82 112 86 104 86H4Z" fill="#2a78b8"/><path d="M4 78H121Q119 82 114 84 110 86 104 86H4Z" fill="#17507f"/><path d="M4 62H120L121.500 66H4Z" fill="#ff5468"/>
 <path d="M84 42Q100 46 109 59H88Q84 59 84 55Z" fill="#17405f"/><path d="M87 45Q94 47 99 51L91 56H87Z" fill="#7cc5ee"/>
 <g fill="#17405f"><rect x="9" y="43" width="13" height="14" rx="3"/><rect x="45" y="43" width="13" height="14" rx="3"/><rect x="62" y="43" width="13" height="14" rx="3"/></g><g fill="#7cc5ee"><path d="M10.500 55 18 44.500H21L13 55ZM46.500 55 54 44.500H57L49 55ZM63.500 55 71 44.500H74L66 55Z"/></g>
 <rect x="27" y="41" width="13" height="40" rx="2" fill="#dbe4ea" stroke="#9fb0ba" stroke-width="1.500"/><rect x="30" y="45" width="7" height="11" rx="2" fill="#17405f"/><path d="M113 70H121.500V75H115Z" fill="#ffe27a"/>
 <g fill="#20262b"><circle cx="16" cy="87" r="6"/><circle cx="31" cy="87" r="6"/><circle cx="76" cy="87" r="6"/><circle cx="91" cy="87" r="6"/></g><g fill="#aab7be"><circle cx="16" cy="87" r="2.500"/><circle cx="31" cy="87" r="2.500"/><circle cx="76" cy="87" r="2.500"/><circle cx="91" cy="87" r="2.500"/></g>`},
boat:{s:'M4 66H30V46H38V34H50V20H66V34H72V46H92V62L124 60Q118 84 102 98H24Q10 88 4 66Z',d:`
 <path d="M50 20H66V42H50Z" fill="#ff5468"/><path d="M50 20H57V42H50Z" fill="#ff8c99"/><path d="M50 26H66V31H50Z" fill="#fff"/>
 <path d="M38 34H78V48H38Z" fill="#fff"/><path d="M78 34V48H72V34Z" fill="#cfdbe3"/><path d="M30 46H92V68H30Z" fill="#f4f7f9"/><path d="M84 46H92V68H84Z" fill="#cfdbe3"/><path d="M36 33H80V37H36ZM28 45H94V49H28Z" fill="#2a78b8"/>
 <g fill="#17405f"><rect x="43" y="39" width="7" height="5" rx="1"/><rect x="54" y="39" width="7" height="5" rx="1"/><rect x="65" y="39" width="7" height="5" rx="1"/><circle cx="40" cy="57" r="4.500"/><circle cx="54" cy="57" r="4.500"/><circle cx="68" cy="57" r="4.500"/><circle cx="82" cy="57" r="4.500"/></g><g fill="#7cc5ee"><circle cx="39" cy="56" r="2.300"/><circle cx="53" cy="56" r="2.300"/><circle cx="67" cy="56" r="2.300"/><circle cx="81" cy="56" r="2.300"/></g>
 <path d="M4 66H92L124 60Q118 84 102 98H24Q10 88 4 66Z" fill="#17507f"/><path d="M4 66H92L124 60 122 67 93 73H6Z" fill="#fff"/><path d="M14 86H112Q108 93 102 98H24Q18 93 14 86Z" fill="#c92f47"/><circle cx="106" cy="76" r="3" fill="#c9d3d8"/>
 <path d="M0 98Q8 91 16 98T32 98 48 98 64 98 80 98 96 98 112 98 128 98V108H0Z" fill="#4fb4e0"/><path d="M0 98Q8 91 16 98T32 98 48 98 64 98 80 98 96 98 112 98 128 98" stroke="#fff" stroke-width="3" fill="none"/>`},
walk:{s:'M52 18A13 13 0 1 1 74 32L84 50 98 58 94 68 78 62 80 76 92 108 80 112 66 84 52 112 40 108 52 74 50 56 42 68 32 62 46 38Z',d:`
 <path d="M58 70 46 109" stroke="#17405f" stroke-width="11" stroke-linecap="round"/><path d="M68 70 86 108" stroke="#2a78b8" stroke-width="11" stroke-linecap="round"/><path d="M40 110H54M81 110H95" stroke="#ff5468" stroke-width="7" stroke-linecap="round"/>
 <path d="M52 42 37 63" stroke="#d9a07c" stroke-width="8" stroke-linecap="round"/><path d="M52 38Q62 32 72 40L75 74H52Z" fill="#ffe27a"/><path d="M64 36Q70 37 72 40L75 74H66Z" fill="#e9bb3e"/><path d="M44 40Q40 42 41 62 46 68 54 64V40Z" fill="#1fa7a0"/><path d="M70 44 80 58 95 62" stroke="#e8b28d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <circle cx="64" cy="22" r="11.500" fill="#e8b28d"/><path d="M52 23Q50 9 64 9 76 9 76 18 66 15 62 20 60 26 55 30Z" fill="#3a2a25"/>`}};
const pin=(c,g)=>`<path d="M64 122Q24 82 24 50A40 40 0 1 1 104 50Q104 82 64 122Z" fill="#fff"/><path d="M64 113Q31 79 31 50A33 33 0 1 1 97 50Q97 79 64 113Z" fill="${c}"/><path d="M64 17A33 33 0 0 1 97 50Q97 79 64 113Z" fill="#000" opacity=".13"/>${g}`;
const K={
home:['#ff5468','<path d="M42 50 64 31 86 50V54H81V70H47V54H42Z" fill="#fff"/><path d="M58 70V57H70V70Z" fill="#c92f47"/>'],
work:['#2a78b8','<path d="M46 32H66V70H46Z" fill="#fff"/><path d="M66 44H82V70H66Z" fill="#cfe3f2"/><path d="M50 37H54V41H50ZM58 37H62V41H58ZM50 46H54V50H50ZM58 46H62V50H58ZM50 55H54V59H50ZM58 55H62V59H58ZM72 50H76V54H72ZM72 59H76V63H72Z" fill="#2a78b8"/>'],
school:['#7a4fc4','<path d="M64 32 92 44 64 56 36 44Z" fill="#fff"/><path d="M48 52V62Q64 72 80 62V52L64 59Z" fill="#dccdf5"/><path d="M89 45V60" stroke="#ffe27a" stroke-width="3"/><circle cx="89" cy="62" r="3.500" fill="#ffe27a"/>'],
cafe:['#a5623a','<path d="M44 44H76V58Q76 70 60 70 44 70 44 58Z" fill="#fff"/><path d="M76 48H80Q86 48 86 54T78 60" stroke="#fff" stroke-width="4" fill="none"/><path d="M53 39Q50 35 53 31M62 39Q59 35 62 31M71 39Q68 35 71 31" stroke="#ffe5d2" stroke-width="3" fill="none" stroke-linecap="round"/>'],
gym:['#1b8d88','<path d="M50 50H78" stroke="#fff" stroke-width="6"/><rect x="43" y="36" width="9" height="28" rx="3" fill="#fff"/><rect x="76" y="36" width="9" height="28" rx="3" fill="#fff"/><rect x="36" y="42" width="6" height="16" rx="2" fill="#bdeeea"/><rect x="86" y="42" width="6" height="16" rx="2" fill="#bdeeea"/>'],
shop:['#d98a12','<path d="M44 44H84L81 70H47Z" fill="#fff"/><path d="M54 48V42A10 10 0 0 1 74 42V48" stroke="#ffe9c4" stroke-width="4" fill="none"/>'],
health:['#d83a3a','<path d="M57 32H71V44H83V58H71V70H57V58H45V44H57Z" fill="#fff"/>'],
other:['#35606d','<path d="M64 30 70 44 85 45 73 55 77 70 64 61 51 70 55 55 43 45 58 44Z" fill="#fff"/>']};
const wrap=s=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 144 144" width="432" height="432">${s}</svg>`);
const url={},img={};
for(const k in V)url[k]=wrap(`<path d="${V[k].s}" fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round"/>${V[k].d}`);
for(const k in K)url['pin-'+k]=wrap(pin(...K[k]));
const load=()=>Promise.all(Object.entries(url).map(([k,u])=>{const i=new Image();i.src=u;return i.decode().then(()=>img[k]=i)}));
// draws a vehicle centred on x,y; a is its heading on screen in radians, z its size in pixels
function vehicle(c,k,x,y,a,z){const i=img[k];if(!i)return;c.save();c.translate(x,y);
 if(V[k].top){c.rotate(a+Math.PI/2);c.globalAlpha=.35;c.filter='none';c.fillStyle='#000';c.save();c.rotate(-a-Math.PI/2);c.translate(z*.06,z*.1);c.rotate(a+Math.PI/2);c.scale(z/144,z/144);c.translate(-64,-64);c.fill(new Path2D(V[k].s));c.restore();c.globalAlpha=1;c.drawImage(i,-z/2,-z/2,z,z)}
 else{c.fillStyle='#0006';c.beginPath();c.ellipse(0,z*.25,z*.42,z*.08,0,0,7);c.fill();if(Math.cos(a)<-.01)c.scale(-1,1);c.drawImage(i,-z/2,-z/2,z,z)}
 c.restore()}
// draws a pin whose tip touches x,y
const mark=(c,k,x,y,z)=>{const i=img['pin-'+k];i&&c.drawImage(i,x-z/2,y-z*130/144,z,z)};
return{url,load,vehicle,mark}})();
