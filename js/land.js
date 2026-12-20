const coast=`<path fill="#78c5c5" d="M0 175Q134 96 271 169C331 197 361 149 456 178S633 202 746 196Q829 164 913 193C1118 216 1154 141 1224 174S1371 111 1502 147L1600 134V301H0Z"/>
<path fill="#4da4a6" d="M0 184Q86 141 173 187T405 202L387 229H0ZM932 226Q1070 164 1096 189C1230 249 1374 146 1600 170V271H913Z"/>
<path fill="#48b5c5" d="M0 212H1600V400H0Z"/><path fill="#6ccdd2" d="M0 225H1600V326H0Z"/>
<path fill="#8bdad2" d="M0 267Q372 244 751 278T1600 268V347H0Z"/>
<path fill="#2f9087" d="M0 212Q77 169 175 195L231 218L253 224H0ZM1244 213Q1263 199 1297 205T1379 218H1226Z"/>
<path fill="#217568" d="M1600 178L1553 173L1514 187Q1499 174 1467 204L1427 221H1600Z"/>`;
const wood=`<path d="M0 156L100 119L166 161L255 133L349 184L455 155L632 222L772 172L903 194L987 166L1090 178L1175 115L1279 163L1333 128L1391 156L1485 82L1600 125V400H0Z" fill="#efa669"/>
<path d="M0 213Q86 111 229 192L360 254Q474 242 535 222C624 199 677 244 794 246Q979 165 1097 220Q1202 155 1354 201Q1541 98 1600 177V400H0Z" fill="#bb7650"/>
<path d="M0 156L102 179Q240 239 330 274L632 245Q833 301 1175 249Q1287 268 1397 208T1600 168V400H0Z" fill="#567c63"/>`;
const midnight=`<path d="M0 135L99 100L166 150L244 136L465 223L740 193L811 214L932 148L1057 169L1185 111L1312 175L1483 116L1600 188V368H0Z" fill="#466589"/>
<path d="M0 176L72 163Q107 129 260 169T636 232Q764 162 966 226L1154 179Q1182 178 1335 191L1600 119V400H0Z" fill="#2d5571"/>
<path d="M0 212Q123 173 278 217L586 234Q1016 260 1279 204L1445 186L1600 201V400H0Z" fill="#193f59"/>`;
const lamp=`<svg class="lighthouse" viewBox="0 0 162 175"><g stroke="#326d70" stroke-width="2.7" stroke-linejoin="round">
<path fill="#fffae5" d="M62 143L73 54H97L108 143Z"/><path fill="#ef7454" stroke="none" d="M71 82L73 60H97L100 82ZM66 120L69 100H102L104 120Z"/>
<path fill="#316d72" d="M68 52V49H102V56H68Z"/><path fill="#ffd271" d="M75 49V30H95V49Z"/>
<path fill="#fa694b" d="M69 32L85 20L101 32Z"/><path stroke-linecap="round" d="M85 20V10M86 88V94M85 112V117"/>
<path fill="#fff8e7" d="M18 149V126H66V149"/><path fill="#f47f48" d="M12 127L27 115H55L71 127Z"/><path fill="#276766" d="M33 149V137H44V149M84 148V132H91V148"/></g>
<path d="M0 157Q28 132 63 149Q75 125 121 145L156 163H0" fill="#318767"/><path d="M0 156L35 152L80 157L115 150L162 167H0" fill="#376c64"/></svg>`;
const cloud=`<path d="M0 47c3-9 10-14 26-13C23 17 47 9 59 21 68-14 125-3 125 26q23-6 33 14q16-2 20 7Z"/>`;
const sail=`<path d="M4 52L58 52L49 63H16Z" fill="#366c6e"/><path d="M27 46V3L4 46Z" fill="#fffceb"/><path d="M31 46V13L51 46Z" fill="#f88566"/>`;
function drawLandscape(z){
 let s=791+z;
 const r=()=>((s=(s*16807)%2147483647)/2147483647);
 const pine=(x,y,k,color)=>`<path d="M${x} ${y}l-${k*.33} 0  ${k*.18} -${k*.36} -${.1*k} 0 ${k*.25} -${k*.64} ${k*.25} ${k*.64} -${k*.1} 0 ${k*.18} ${k*.36}Z" fill="${color}"/>`;
 const skyObjects=z<2?`<div class="sun"></div>${each([[4,9,12],[23,26,7],[66,21,9],[89,5,16],[83,36,6]],([l,t,w],i)=>`<svg class="cloud c${i}" viewBox="0 0 180 48" style="left:${l}%;top:${t}%;width:${w}%">${cloud}</svg>`)}
 <svg class="gulls" viewBox="0 0 122 77" fill="none" stroke="${z?'#ab6031':'#217277'}" stroke-width="3.5" stroke-linecap="round"><path d="M5 24Q17 18 24 33Q34 21 45 28M56 50Q64 47 68 55Q73 47 82 50M76 8Q90 4 94 17Q102 10 112 14"/></svg>`:
 `<div class="moon"></div>${seq(62,()=>`<b class="star" style="left:${r()*100}%;top:${r()*49}%;--sz:${r()*5+2}px;opacity:${r()*.72+.24}"></b>`).join('')}`;
 const bands=z===0?coast:z===1?wood:midnight;
 const layers=z===0?`<g stroke="#d2fbeb" stroke-linecap="round" stroke-width="2.4" opacity=".86">${seq(55,()=>`<path d="M${Math.floor(r()*1560)} ${230+Math.floor(85*r())}h${Math.round(6+r()*57)}"/>`).join('')}</g>`:
 seq(64,i=>{const x=i*26,y=210+85*Math.sin(Math.PI*x/1600)+r()*35;return pine(x,y,21+r()*51,z===2?'#204257':(i%3===0?'#266457':'#377463'))}).join('')+(z===2?seq(45,()=>{const x=Math.floor(r()*1600),y=248-Math.abs(x-800)*.054+r()*38,w=r()*8+12;return `<g transform="translate(${x} ${y})"><rect width="${w}" height="25" fill="#31597a"/><path fill="#15344e" d="M-2 1L${w*.53} -10L${w+2} 1Z"/><path stroke="#ffdb87" stroke-width="4" d="M4 5v5m7-5v5"/></g>`}).join(''):'');
 const verge=`<path d="M0 ${z?238:312}Q97 268 330 334L832 347Q986 321 1330 331Q1453 294 1600 ${z?238:280}V400H0Z" fill="${['#68b782','#418463','#14394d'][z]}"/>
  ${seq(50,i=>{const x=i*34-16,k=25+r()*34,y=385-94*(Math.abs(x-830)/830)**4;return `<ellipse cx="${x}" cy="${y}" rx="${k*1.24}" ry="${k}" fill="${[z?'#255c47':'#36946e',z?'#2c705c':'#4caa6f',z?'#47835a':'#6dbc66'][i%3]}" />`}).join('')}`;
 $('scenery').innerHTML=skyObjects+`<div class="land"><svg class="landBase" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true">${bands}${layers}${z===2?`<g opacity=".46">${verge}</g>`:verge}</svg>${z===0?lamp+`<svg class="sail" viewBox="0 0 60 65">${sail}</svg>`:''}</div>`
}
