'use strict';
const $=id=>document.getElementById(id),all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const art=window.TRAIN_ART;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const each=(a,f)=>a.map(f).join('');
const digitNames='영일이삼사오육칠팔구',smallUnits=['','십','백','천'],bigUnits=['','만','억','조'];
function rawWord(v){
 let n=Number(v);
 if(!n)return '';
 return seq(4,i=>{
  const place=3-i,d=Math.floor(n/10**place)%10;
  return !d?'':((d===1&&place>0?'':digitNames[d])+smallUnits[place]);
 }).join('');
}
function say(v,u=0){const w=rawWord(v);return w?w+bigUnits[u]:''}
const kld=(v,idx)=>String(v).padStart(idx?4:1,'0');
function numbers(v){return v.map(kld)}
const words=a=>a.map((v,i)=>say(v,a.length-i-1));
const fullWord=a=>words(a).filter(Boolean).join(' ');
const fullDigits=a=>numbers(a).join(' ');
const digitText=a=>Number(numbers(a).join('')).toLocaleString('ko-KR');
const randInt=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=randInt(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const icons={
 sound:'<path d="M3 9v6h4l5 4V5L7 9H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9H3zm13 0 6 6m0-6-6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 light:'<path d="M10 18h4M10 21h4M9 15c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7z"/><path d="M12 15v-4m-2-2 2 2 2-2"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 x:'<path d="M6 6l12 12m0-12L6 18"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 route:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
 swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
 del:'<path d="M3 12 8 4h13v16H8zM11 9l6 6m0-6-6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 replay:'<path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/>',
 magnify:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4"/>',
 ticket:'<path d="M3 5h18v4a3 3 0 010 6v4H3v-4a3 3 0 000-6zM15 5v2m0 4v2m0 4v2"/>'
};
const icon=k=>`<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
all('[data-ico]').forEach(el=>el.outerHTML=icon(el.dataset.ico));
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const zoneNames=['바다역','숲속역','별빛역'],mascots=['duck','bear','rabbit'];
const titles=['만 읽기','숫자 표 고르기','한 자리 채우기','빠진 단위 찾기','두 칸 바꾸기','0이 있는 칸','두 칸 바꾸기','조부터 끝까지','직접 쓰기'];
let sound=false,ac=null;
function ring(type){
 if(!sound)return;
 try{
  ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();
  const notes=({ok:[523,659,784],tap:[520],arrive:[523,659,784,1046],swap:[440,587],oops:[370,330],go:[660,880]})[type]||[520];
  notes.forEach((hz,i)=>{
   const t=ac.currentTime+i*(type==='go'?.19:.088),o=ac.createOscillator(),g=ac.createGain(),dur=type==='tap'?.09:type==='go'?.4:.21;
   o.type=type==='go'?'triangle':'sine';o.frequency.setValueAtTime(hz,t);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.065,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.02)
  })
 }catch{}
}
function audioLabel(){
 $('audio').setAttribute('aria-label',sound?'효과음 끄기':'효과음 켜기');$('audio').title=$('audio').getAttribute('aria-label');
 $('audio').innerHTML=icon(sound?'sound':'mute');$('audio').setAttribute('aria-pressed',sound)
}
$('audio').onclick=()=>{sound=!sound;audioLabel();ring('tap')};audioLabel();
