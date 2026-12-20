function pop(title,html,kind){
 $('popTitle').textContent=title;$('popBody').innerHTML=html;$('pop').className=kind||'';
 if(!$('pop').open)$('pop').showModal();$('pop').scrollTop=0;
}
function showHelp(){
 if(t.ok||finished||locked)return;
 t.usedHint=true;noteSet.add(t.n);if(!doneSet.has(t.n))trip.hints[t.n]=true;
 const {focus,note,grid,unit,said,d}=helpAt(t);
 pop('한 칸씩 읽어 봐',`<p class="tips">${note}</p><div class="hintTrain">${each(t.digits,(token,i)=>{
   let val=t.kind==='swap'?kld(t.actual[i],i):t.kind==='write'?carInput(t,i):t.kind==='blank'&&i===1?'?':t.kind==='digit'&&i===1?gapText(t):token;
   return `<div class="miniCar ${focus===i?'lit':''}"><strong>${val}</strong><span>${tagFor(t,i)}</span></div>`
 })}</div>
 <details class="hintExtra"><summary>${t.kind==='swap'?'어느 칸을 바꿀까?':'이 칸 읽는 법 보기'} ${icon('down')}</summary>
 ${t.mixed?`<p class="moreHelp">${t.mixed[0]+1}번째와 ${t.mixed[1]+1}번째 칸을 바꿔 봐.</p>`:''}<div class="hintTable">${grid}</div><div class="equation">${d} ${unit} ${icon('arrow')} <b>${said||'읽지 않아'}</b></div></details>
 <button class="go wide" data-close>다시 해 볼게 ${icon('arrow')}</button>`,'helpModal');
}
function route(){
 if(locked)return;
 pop('노선도',`<div class="roadmap">${each(zoneNames,(zone,i)=>`<section><h3>${art[mascots[i]]}${zone}<span>${['만','억','조'][i]} 단위</span></h3>
  <div>${seq(3,j=>{const n=i*3+j;return `<button data-stop="${n}" class="level ${n===t.n?'active':''}"><b>${doneSet.has(n)?icon('check'):n+1}</b><span>${titles[n]}</span></button>`}).join('')}</div></section>`)}</div>
 <div class="routeFoot"><button class="soft" data-open="about">${icon('info')} 놀이 안내</button><button class="soft" data-open="reset">${icon('replay')}새 문제</button></div>`,'routeModal')
}
$('route').onclick=route;$('hint').onclick=showHelp;
$('popBody').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if('stop' in b.dataset){
  const n=+b.dataset.stop;$('pop').close();
  if(n!==t.n||finished||t.ok){queue=null;startRound(n)}
  return
 }
 if(b.dataset.open==='about'){$('pop').close();showAbout()}
 else if(b.dataset.open==='reset')pop('다른 수로 출발할까?',`<p class="tips">이번 도장을 지우고 새 문제 9개로 시작해.</p><div class="routeFoot"><button class="soft" data-close>계속 타기</button><button class="go" data-open="confirm">새 문제로 출발</button></div>`);
 else if(b.dataset.open==='confirm'){$('pop').close();resetGame()}
};
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')){d.close();return}
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}));

function showAbout(){
 $('aboutSheet').showModal();
 $('aboutSheet').scrollTop=0;
}
$('about').onclick=showAbout;
startRound(homeIndex);
