let setIndex=takeJourney();
let tasks=journeys[setIndex][0],t,finished=false,locked=false,doneSet=new Set(),missSet=new Set(),rescued=new Set(),noteSet=new Set(),queue=null;
const homeIndex=0;
function currentZone(){return finished&&doneSet.size===9?2:t.area}
const currentName=()=>zoneNames[currentZone()];
function mapBar(){
 const nodes=zoneNames.map((label,i)=>{
  const has=seq(3,j=>i*3+j).every(k=>doneSet.has(k)),here=currentZone()===i;
  return `<span class="stop ${here?'here':''} ${has?'complete':''}"><span class="stopDot">${has?icon('check'):''}</span>${label}</span>`
 }).join('<i class="mapLine"></i>');
 $('route').innerHTML=`<span class="stops">${nodes}</span><span class="mobileMap">${icon('route')}노선도</span>${icon('down')}`;
 $('route').setAttribute('aria-label',`노선도 열기. ${currentName()} · 아홉 문제 중 ${doneSet.size}개 완료`);
 $('game').dataset.zone=currentZone();
 $('game').dataset.mode=t.kind;
 $('game').dataset.cars=t.g.length;
 $('name').textContent=['만','억','조'][t.area]+' 단위';
 $('step').innerHTML='<span class="dots">'+seq(3,i=>`<i class="${doneSet.has(t.area*3+i)?'marked':t.n%3===i?'current':''}"></i>`).join('')+'</span> '+(t.n%3+1)+' / 3';
}
function startRound(n,animate=false){
 locked=false;finished=false;
 t=createTask(n,tasks[n],journeys[setIndex]);
 Object.assign(t,{idx:[0,1,1,t.missing,-1,1,-1,0,0][n],typed:'',editAt:-1,selected:-1,past:[],error:'',ok:false,bad:[],hadError:false,usedHint:false,keyboardEntry:false,rider:''});
 t.choice=choices(t);
 $('game').classList.remove('departing','victory','completeTrip');
 $('end').hidden=true;$('round').hidden=false;
 mapBar();drawLandscape(t.area);
 render();
 if(animate&&!reduce()){
  $('train').animate([{transform:'translateX(-32%)',opacity:0},{transform:'translateX(1.2%)',opacity:1,offset:.83},{transform:'translateX(0)'}],{duration:540,easing:'cubic-bezier(.16,.8,.4,1)'});
  $('scenery').animate([{transform:'translateX(1.2%) scale(1.04)'},{transform:'translateX(0) scale(1)'}],{duration:760,easing:'ease-out'});
 }
 $('speak').textContent=currentName()+' '+(n%3+1)+'번째 문제. '+$('question').innerText+' '+instructions(t)
}
function keepSkyClear(){
   if(finished)return;
   const box=$('prompt').getBoundingClientRect(),areas=[$('question'),$('subQ'),document.querySelector('.place')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
   for(const el of all('#scenery .moon,#scenery .sun,#scenery .gulls')){
    const b=el.getBoundingClientRect();
    el.style.visibility=areas.some(r=>r.right+13>b.left&&r.left-13<b.right&&r.bottom+13>b.top&&r.top-13<b.bottom)?'hidden':'visible';
   }
   for(const s of all('#scenery .star')){
    const x=parseFloat(s.style.left)*box.width/100,y=parseFloat(s.style.top)*$('scene').clientHeight/100;
    s.style.visibility=areas.some(r=>x>r.left-box.left-16&&x<r.right-box.left+14&&y>r.top-box.top-16&&y<r.bottom-box.top+14)?'hidden':'visible';
   }
 }
 function title(){
 const isLong=t.ok||t.n===7&&t.idx>1||[4,6,8].includes(t.n)&&t.full.replaceAll(' ','').length>10;
 $('prompt').className='prompt'+(isLong?' long':'')+(t.ok?' solved':'');
 $('question').innerHTML=t.ok?each(t.spoken.filter(Boolean),x=>`<span class="chunk">${x}</span> `).trim():label(t);
 $('subQ').innerHTML=t.ok?digitText(t.g):'';
}
function trainMarkup(){
 const {g,n,ok,digits,idx,actual,kind,past}=t;
 const swap=kind==='swap'&&!ok;
 const group=actual.map((v,i)=>{
  const active=!ok&&idx===i,registered=ok||past.includes(i),selected=t.selected===i;
  let txt=kld(v,i),unit=tagFor(t,i);
  let dim=false;
  if(!ok&&n===1&&i===1){txt='?';dim=true}
  if(!ok&&n===2&&i===1)txt=gapText(t);
  if(!ok&&n===3&&i===t.missing)unit='?';
  if(!ok&&n===8&&!registered){
   txt=carInput(t,i);dim=true;
  }
  const caption=unit||'';
  const classes=['wagon',active&&'focus',selected&&'selected',registered&&'done',dim&&'blank',swap&&'switchable',t.bad.includes(i)&&'nope',v===0&&!(n===8&&!registered)&&'allZero'].filter(Boolean).join(' ');
  const tag=swap?'button':'div';
  const cursor=active&&kind==='write'?(t.editAt<0?t.typed.length:t.editAt):-1;
  const value=each([...txt],(d,j)=>`<span class="${d==='?'?'missing':d==='·'?'filler':active&&t.spots?.includes(j)?'misread':''}${j===cursor?' caret':''}">${d}</span>`);
  const carText=`<span class="coupler"></span><span class="coach"><span class="roof"></span><span class="plate">${value}</span><span class="skirt"><i></i><b>${registered?icon('check'):''}</b><i></i></span></span>
    <span class="axle"><span class="disk"></span><span class="disk"></span></span>
    ${caption?`<span class="carUnit ${caption==='?'?'openUnit':''}">${caption}</span>`:''}
    ${swap?`<span class="swapPick">${selected?icon('check'):i+1}</span>`:''}`;
  const aria=(i+1)+'번째 객차 '+(caption==='?'?'단위 빈칸':caption==='일'?'마지막 묶음':caption+' 묶음')+' '+txt.replace('?','빈칸').replaceAll('·','빈자리 ');
  return `<${tag} class="${classes}" data-car="${i}" aria-label="${aria}" ${swap?`type="button" aria-pressed="${selected}"`:'role="img"'}>${carText}</${tag}>`
 }).join('');
 return group+`<div id="engine" aria-hidden="true"><div class="puffs"><i></i><i></i><i></i></div>${art.engine}</div>`
}
function ticketList(){
 const {items}=t.choice;
 const len=Math.max(...items.map(x=>x.length));
 return `<div class="tickets ${len>=6?'dense':''}${len===5?' medium':''} ${t.n===1?'numerals':''}">${each(items,(label,i)=>`<button type="button" class="ticket t${i} ${t.badTicket===i?'returned':''}" data-ans="${i}" aria-keyshortcuts="${i+1}"><span class="stub" aria-hidden="true">${art[mascots[i]]}</span><strong>${label}</strong><b class="shortcut" aria-hidden="true">${i+1}</b></button>`)}</div>`
}
function buttons(){
 if(t.ok){
  const last=queue?!queue.length:t.n===8;
  const stopDone=seq(3,i=>doneSet.has(t.area*3+i)).every(Boolean);
  const rider=t.rider||mascots[t.area],boarding={duck:'오리가 탔어!',bear:'곰이 탔어!',rabbit:'토끼가 탔어!'}[rider];
  return `<div class="depart"><div class="stamp"><div class="rider">${art[rider]}</div><div><span>${stopDone?currentName()+' 통과':currentName()+' 승차권'}</span><strong>${stopDone?'도장 받았어!':boarding}</strong></div>${icon('check')}</div><button id="go" class="go">${last?'도착!':t.n%3===2&&!queue?zoneNames[t.area+1]+'으로':'출발!'} ${icon('arrow')}</button></div>`
 }
 if(t.kind==='swap'){
  return `<div class="swapGuide"><span class="cartIcon">${icon('swap')}</span><strong>${t.selected<0?'바꿀 두 칸을 골라 줘.':'어느 칸과 바꿀까?'}</strong>${t.selected<0?'':`<button id="unselect">선택 풀기</button>`}</div>`
 }
 if(t.kind==='write'||t.kind==='digit'){
  return `<div class="numeric ${t.n===8?'direct':''}"><div class="pad">${each([1,2,3,4,5,6,7,8,9,0],d=>`<button data-num="${d}">${d}</button>`)}</div>${t.n===8?`<div class="otherkeys"><button id="backspace" aria-label="한 자리 지우기">${icon('del')}</button><button class="go" id="submit" aria-disabled="${!canSubmit()}">확인 ${icon('arrow')}</button></div>`:''}</div>`
 }
 return ticketList()
}
function feedback(){
 const defaultMsg=t.kind==='swap'?(t.selected<0?'위에 적힌 수와 똑같이 만들어 봐.':(t.selected+1)+'번째 객차를 골랐어.'):instructions(t);
 $('message').textContent=t.ok?successInfo():t.error||defaultMsg;
 $('message').className=t.ok?'good':t.error?'wrong':'';
 if(t.kind==='write'&&!t.ok&&!t.error&&t.idx>0&&!canSubmit()){
  const j=t.editAt<0?t.typed.length:t.editAt;
  $('message').innerHTML=`<span class="sr">왼쪽부터 네 자리. 지금은 ${placeNames[j]}의 자리야.</span><span class="placeGuide" aria-hidden="true">${each(placeNames,(label,k)=>`${k?icon('arrow'):''}<b class="${k===j?'here':''}">${label}</b>`)}</span>`;
 }
}
function successInfo(){
 return [
 '오른쪽 네 자리를 묶으면 그다음이 만이야.',
 '네 자리에서 0의 위치를 잘 찾았어.',
 `${placeNames[t.gap]}의 자리를 잘 채웠어.`,
 t.missing===1?'억과 마지막 네 자리 사이가 만이야.':'만보다 한 칸 왼쪽은 억이야.',
 '억, 만, 마지막 칸까지 모두 제자리야.',
 t.g[1]?'0이 아닌 숫자가 있으면 만도 읽어.':'0000인 칸은 단위도 읽지 않아.',
 t.n===6?`‘${t.spoken[t.mixed[0]]}’에 맞게 ${t.mixed[0]===3?'맨 끝':tagFor(t,t.mixed[0])} 칸을 채웠어.`:'',
 '네 칸을 이어서 한 번 읽어 봐.',
 '왼쪽부터 열세 자리를 모두 썼어.'
 ][t.n]
}
let queuedSky=0;
function clearSkySoon(){cancelAnimationFrame(queuedSky);queuedSky=requestAnimationFrame(keepSkyClear)}
window.addEventListener('resize',clearSkySoon);
document.fonts.ready.then(clearSkySoon);
function render(){
 const old=document.activeElement,keyboard=old&&old.matches(':focus-visible')&&old.closest('#round');
 $('game').classList.toggle('victory',t.ok);
 $('game').classList.toggle('error',!!t.error);
 title();$('train').innerHTML=trainMarkup();
 $('controls').innerHTML=buttons();$('hint').hidden=t.ok;feedback();clearSkySoon();
 if(keyboard){
  const a=t.ok?$('go'):old.dataset.ans?document.querySelector('[data-ans="'+old.dataset.ans+'"]'):null;
  const k=old.dataset.car!==undefined?(+old.dataset.car+1)%t.g.length:null;
  (a||(k!==null?document.querySelector('[data-car="'+k+'"]'):null)||document.querySelector('#controls button'))?.focus({preventScroll:true});
 }
}
function errorAt(message,marks=[],newAttempt=true){
 if(newAttempt){
  if(!doneSet.has(t.n))trip.wrong[t.n]++;
  t.hadError=true;missSet.add(t.n);ring('oops')
 }else ring('tap');
 t.error=message;t.bad=marks;render();
 if(!reduce())$('message').animate([{transform:'translateY(3px)'},{transform:'none'}],{duration:160});
}
function clearTip(){
 t.error='';t.bad=[];t.badTicket=-1;t.spots=[];
}
function markComplete(){
 clearTip();t.ok=true;t.selected=-1;
 const wasDone=doneSet.has(t.n);doneSet.add(t.n);
 if(doneSet.size===9&&!trip.completed)trip.completed=new Date();
 if(wasDone&&!t.hadError&&!t.usedHint){if(missSet.has(t.n)||noteSet.has(t.n))rescued.add(t.n);missSet.delete(t.n);noteSet.delete(t.n)}
 mapBar();ring(t.n%3===2?'arrive':'ok');render();
 if(!reduce()){
  const el=document.querySelector('.rider');
  el.animate([{transform:'translateY(15px) rotate(-14deg)'},{transform:'translateY(-7px) rotate(9deg)',offset:.62},{transform:'none'}],{duration:465,easing:'ease-out'});
  document.querySelector('.stamp').animate([{opacity:0,transform:'scale(1.15) rotate(-7deg)'},{opacity:1,transform:'none'}],{duration:260});
 }
}
function stepRight(){
 clearTip();t.typed='';t.editAt=-1;t.past.push(t.idx);
 if(['readAll','silent','write'].includes(t.kind)&&t.idx<t.g.length-1){
  t.idx++;t.choice=choices(t);ring('swap');render();$('speak').textContent='맞았어. '+(t.idx+1)+'번째 칸을 채워 봐.'
 }else markComplete()
}
function answer(i){
 const pick=t.choice.items[i];
 if(!pick)return;
 if(pick!==t.choice.correct){
  t.badTicket=i;t.spots=[];errorAt(wrongText(t,pick),[t.n===0?(pick===t.near?0:1):t.idx]);return
 }
 t.rider=mascots[i];stepRight()
}
function switchCar(i){
 if(t.kind!=='swap'||t.ok||locked)return;
 clearTip();
 if(t.selected===i){t.selected=-1;ring('tap');render();return}
 if(t.selected<0){t.selected=i;ring('tap');render();return}
 const a=t.selected; t.selected=-1;
 const temp=t.actual.slice();[temp[a],temp[i]]=[temp[i],temp[a]];
 if(temp.some((v,k)=>t.g[k]!==v)){
  const same=t.actual[a]===t.actual[i];
  errorAt(same?'같은 수끼리 바꾸면 그대로야. 다른 칸을 골라 봐.':t.n===6?`‘${t.spoken[t.mixed[0]]}’에 맞는 칸을 찾아 봐.`:`‘${t.spoken[t.mixed[0]]}’에 맞게 위치를 바꿔 봐.`,[a,i]);
  return
 }
 const before=all('.wagon').map(x=>x.getBoundingClientRect().x);t.actual=temp;markComplete();
 if(!reduce())for(const k of [a,i]){
  const el=all('.wagon .plate')[k],x=before[k===a?i:a]-before[k],rise=el.clientHeight*(k===a?-.62:.62);
  const moving=el.animate([{transform:'translateX('+x+'px)'},{transform:'translate('+(x*.5)+'px,'+rise+'px) scale(.82)'},{transform:'none'}],{duration:470,easing:'ease-in-out'});
  el.style.zIndex=k===a?'5':'4';
  moving.onfinish=()=>{el.style.zIndex=''};
 }
}
function canSubmit(){
 return t.kind==='write'&&t.idx===t.g.length-1&&t.editAt<0&&t.typed.length===t.digits[t.idx].length&&!t.typed.includes('·')
}
// Compare all four characters, including initial zeros. Keep correct digits on a retry.
function checkCar(newAttempt=true){
 const expected=t.digits[t.idx];
 const wrong=[...expected].findIndex((d,j)=>t.typed[j]!==d);
 if(wrong!==-1){
  t.editAt=wrong;t.spots=[wrong];
  errorAt(wrongText(t,''),[t.idx],newAttempt);return
 }
 stepRight()
}
function inputDigit(key){
 if(t.ok||finished||locked||!/^\d$/.test(key))return;
 if(t.kind==='digit'){
  if(t.digits[1][t.gap]===key)stepRight();
  else errorAt(wrongText(t,key),[1]);return
 }
 if(t.kind!=='write')return;
 t.keyboardEntry=true;
 const max=t.digits[t.idx].length,fix=t.editAt;
 if(fix<0&&t.typed.length>=max){$('message').textContent='다 썼으면 확인을 눌러 줘.';return}
 clearTip();t.editAt=-1;
 t.typed=fix<0?t.typed+key:t.typed.slice(0,fix)+key+t.typed.slice(fix+1);
 if(t.typed.length===max&&(t.idx<t.g.length-1||fix>=0&&t.typed!==t.digits[t.idx])){checkCar(fix<0||t.digits[t.idx][fix]!==key);return}
 ring('tap');paintDigits()
}
function paintDigits(){
 $('game').classList.remove('error');$('train').innerHTML=trainMarkup();feedback();
 $('submit').setAttribute('aria-disabled',String(!canSubmit()));
}
function del(){
 if(t.kind!=='write'||t.ok)return;
 clearTip();
 if(t.editAt>=0){
  t.typed=t.typed.slice(0,t.editAt)+'·'+t.typed.slice(t.editAt+1);
 }else t.typed=t.typed.slice(0,-1);
 ring('tap');paintDigits()
}
function sendNumber(){
 if(t.kind!=='write'||t.ok)return;
 if(!canSubmit()){
  if(!t.error)$('message').textContent=t.editAt>=0?'빈자리에 숫자를 써 줘.':t.idx===0?'맨 왼쪽 칸부터 써 줘.':'0도 빼놓지 말고 네 자리를 다 써 줘.';
  return
 }
 t.keyboardEntry=false;checkCar()
}

function next(){
 if(!t.ok||locked||finished)return;
 const keyNav=$('go')?.matches(':focus-visible');
 locked=true;ring('go');
 $('game').classList.add('departing');
 const a=t.n;
 const again=!!queue,upcoming=again?queue.shift():a+1;
 setTimeout(()=>{
  if(t.n!==a||!locked)return;
  if(upcoming===undefined||upcoming>8){endTrip();return}
  startRound(upcoming,true);
  if(keyNav)focusFirst()
 },reduce()?10:535)
}
function focusFirst(){document.querySelector('#train button,#controls button')?.focus({preventScroll:true})}
function endTrip(){
 finished=true;locked=false;mapBar();
 $('game').classList.remove('departing');$('game').classList.add('completeTrip');
 $('round').hidden=true;$('end').hidden=false;
 const stamps=zoneNames.map((z,i)=>{
  const n=seq(3,k=>i*3+k).filter(a=>doneSet.has(a)).length;
  return `<div class="souvenir ${n===3?'punched':''}">${art[mascots[i]]}<strong>${z}</strong><span>${n===3?icon('check')+'완주':n+' / 3'}</span></div>`
 }).join('');
 const incomplete=doneSet.size<9,review=Array.from(new Set([...missSet,...noteSet])).sort((a,b)=>a-b);
 const result=incomplete?null:tripSummary(review);
 $('end').innerHTML=`<div class="ending ${incomplete?'':'withRecord'}">
  <span class="endingLabel">큰 수 특급 · ${incomplete?doneSet.size+' / 9문제':'9문제 완주'}</span>
  <h1>${incomplete?'이번 운행을 마쳤어!':'별빛역에 도착했어!'}</h1>
  <div class="stamps">${stamps}</div>
  ${result?recordMarkup(result):''}
  <p id="tripMessage" role="status">${incomplete?'9문제를 모두 풀면 승차권을 저장할 수 있어.':review.length?`한 번 더 연습할 문제는 ${review.length}개야.`:rescued.size?`다시 풀어서 ${rescued.size}문제를 스스로 해냈어!`:'아홉 문제를 모두 한 번에 맞혔어.'}</p>
  <div class="finishActions">${incomplete?'<button class="go" id="finishRest">남은 문제 풀기</button>':''}
  ${result?`<button id="saveTicket" class="go" aria-label="완주 승차권 PNG 저장" disabled>${icon('download')}승차권 저장 <small>PNG</small></button>`:''}
  ${review.length&&!incomplete?`<button class="soft" id="redo">${icon('replay')}헷갈린 ${review.length}문제</button>`:''}
  <button class="soft" id="retry">${incomplete?'다른 수로 한 판 더':'한 판 더'} ${icon('arrow')}</button></div></div>`;
 if(result)prepareTicket(result);
 if($('finishRest'))$('finishRest').onclick=()=>{queue=seq(9,i=>i).filter(i=>!doneSet.has(i));startRound(queue.shift());focusFirst()};
 if($('redo'))$('redo').onclick=()=>{queue=review.slice();startRound(queue.shift());focusFirst()}
 $('retry').onclick=()=>{resetGame();focusFirst()};
 const heading=$('end').querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true})
}
function loadJourney(index){
 setIndex=index;tasks=journeys[index][0];queue=null;trip=freshTrip();
 doneSet.clear();missSet.clear();rescued.clear();noteSet.clear();
}
function resetGame(){
 if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 let number=takeJourney();
 if(number===setIndex)number=takeJourney();
 loadJourney(number);startRound(0);
}
document.addEventListener('pointerdown',()=>{if(t)t.keyboardEntry=false});
$('train').onclick=e=>{const c=e.target.closest('button[data-car]');if(c)switchCar(+c.dataset.car)};
$('controls').onclick=e=>{
 if(locked||finished)return;
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='go'){next();return}
 if(t.ok)return;
 if('ans' in b.dataset)answer(+b.dataset.ans);
 else if('num' in b.dataset)inputDigit(b.dataset.num);
 else if(b.id==='submit')sendNumber();
 else if(b.id==='backspace')del();
 else if(b.id==='unselect'){t.selected=-1;clearTip();render();focusFirst()}
};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.repeat||locked||finished||document.querySelector('dialog[open]'))return;
 const k=e.key,el=document.activeElement;
 if(k==='Tab')t.keyboardEntry=false;
 if(k==='Enter'&&t.kind==='write'&&!t.ok&&t.keyboardEntry){e.preventDefault();sendNumber();if(t.ok)$('go')?.focus({preventScroll:true});return}
 if(k==='Enter'&&el?.tagName==='BUTTON'&&el.matches(':focus-visible'))return;
 if(t.ok&&k==='Enter'){e.preventDefault();next();return}
 if(t.ok)return;
 if(k==='?'||k.toLowerCase()==='h'){e.preventDefault();showHelp();return}
 if(k==='Escape'&&t.selected!==-1){t.selected=-1;render();return}
 if(t.kind==='write'&&k==='Backspace'){t.keyboardEntry=true;e.preventDefault();del();return}
 if(t.kind==='write'&&k==='Enter'){e.preventDefault();sendNumber();return}
 if(/^[0-9]$/.test(k)){
  if(t.kind==='digit'||t.kind==='write'){
   if(el?.matches('#controls button'))el.blur();
   inputDigit(k)
  }
  else if(t.kind==='swap'){if(+k>0&&+k<=t.g.length)switchCar(+k-1)}
  else if(+k>0&&+k<=3)answer(+k-1);
  if(t.ok)$('go')?.focus({preventScroll:true})
 }
});
