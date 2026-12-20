// 세트 번호만 섞어 한 바퀴를 다 돌 때까지 같은 수를 다시 뽑지 않는다.
const initial=journeys[0][0];
const placeNames=['천','백','십','일'];
const deckKey='largeNumber.train.v2.'+journeys.length;
let remaining=[],previous=-1;
try{
 const d=JSON.parse(sessionStorage.getItem(deckKey)||'null');
 const valid=k=>Number.isInteger(k)&&k>=0&&k<journeys.length;
 if(d&&valid(d.last)&&Array.isArray(d.left)&&d.left.length<journeys.length&&d.left.every(valid)&&new Set(d.left).size===d.left.length&&!d.left.includes(d.last)){
  remaining=d.left;previous=d.last
 }
}catch{}
function takeJourney(){
 if(!remaining.length){
  remaining=shuffle(seq(journeys.length,i=>i));
  const end=remaining.length-1;
  if(remaining[end]===previous)[remaining[0],remaining[end]]=[remaining[end],remaining[0]];
 }
 previous=remaining.pop();
 try{sessionStorage.setItem(deckKey,JSON.stringify({last:previous,left:remaining}))}catch{}
 return previous;
}
const forms=['read','blank','digit','unit','swap','silent','swap','readAll','write'];
function createTask(n,values,spec=journeys[0]){
 const g=values.slice(),full=fullWord(g),spoken=words(g),digits=numbers(g);
 const task={n,g,full,spoken,digits,kind:forms[n],area:Math.floor(n/3),actual:g.slice(),gap:spec[1],missing:spec[2],idx:0};
 if(n===4||n===6){
  const [a,b]=spec[n===4?3:4];
  task.mixed=g[a]?[a,b]:[b,a];
  task.actual[a]=g[b];task.actual[b]=g[a];
 }
 return task;
}
const tagFor=(t,i)=>bigUnits[t.g.length-i-1]||'일';
function gapText(t){
 const v=t.digits[1];return v.slice(0,t.gap)+'?'+v.slice(t.gap+1)
}
function carInput(t,i){
 if(t.past.includes(i)||t.ok)return t.digits[i];
 return (i===t.idx?t.typed:'').padEnd(t.digits[i].length,'·')
}
function shifted(v){
 const s=kld(v,1),others=[];
 for(const [a,b] of [[1,2],[0,3],[0,1],[2,3],[0,2],[1,3]]){
  if(s[a]===s[b])continue;
  const arr=[...s];[arr[a],arr[b]]=[arr[b],arr[a]];
  others.push(Number(arr.join('')));
 }
 for(const amount of [1,10,100,1000])others.push(v+(Math.floor(v/amount)%10===9?-amount:amount));
 return [...new Set(others)].filter(x=>x>0&&x<10000&&x!==v)
}
function choices(t){
 const {n,g,idx:i}=t,z=g[i],u=g.length-1-i;
 let items=[],correct='';
 if(n===0){
  const left=g[0],tail=g[1],near=left%10===9?left-1:left+1;
  correct=t.full;
  const wrongPlace=tail?fullWord([left,tail<10?tail*10:tail/10]):left<10?rawWord(left*1000):say(left,2);
  t.near=fullWord([near,tail]);
  items=[correct,wrongPlace,g[0]===3&&!tail?'삼억':t.near];
 }else if(n===1){
  correct=t.digits[1];items=[z,...shifted(z).slice(0,2)].map(x=>kld(x,1));
 }else if(n===3){
  correct=tagFor(t,t.missing);items=['억','조','만'];
 }else if(n===5||n===7){
  const unit=bigUnits[u]||'';
  if(!z){
   correct='읽지 않아';items=[correct,'영'+unit,unit||'일'];
  }else if(i===0){
   correct=say(z,u);items=[correct,say(z,2),say(z===3?2:z===9?8:z+1,3)];
  }else{
   const alt=shifted(z);
   correct=say(z,u);items=[correct,say(alt[0],u),n===5&&i===1?'읽지 않아':say(alt[1],u)];
   t.valueFor={[items[0]]:z,[items[1]]:alt[0],[items[2]]:alt[1]};
  }
 }
 return {items:shuffle(items),correct};
}
function instructions(t){
 const {n,idx:i,g}=t;
 return [
  '맞는 표를 한 장 골라 줘.',
  '빈칸에 들어갈 숫자 표를 골라 줘.',
  '물음표에 들어갈 숫자를 눌러 봐.',
  '물음표에 들어갈 단위를 골라 줘.',
  '자리가 바뀐 두 칸을 차례로 눌러 봐.',
  i===1?'가운데 칸에 맞는 표를 골라 줘.':'마지막 칸은 어떻게 읽을까?',
  '자리가 바뀐 두 칸을 차례로 눌러 봐.',
  '밝은 칸을 읽고 표를 골라 줘.',
  i===0?'왼쪽부터 0도 빠짐없이 써 봐.':i===g.length-1&&t.typed.length===4&&!t.typed.includes('·')?'다 썼으면 확인을 눌러 줘.':'왼쪽부터 네 자리씩 써 봐.'
 ][n]
}
function label(t){
 const {n,full,spoken,g,idx}=t;
 if(n===0)return '이 수를 어떻게 읽을까?';
 if(n===3)return t.missing===0?`${rawWord(g[0])}<span class="hole">?</span> ${spoken[1]} ${spoken[2]}`:`${spoken[0]} ${rawWord(g[1])}<span class="hole">?</span> ${spoken[2]}`;
 if(n===5&&idx===1)return '이 칸을 어떻게 읽을까?';
 if(n===5||n===7)return idx===0?'왼쪽부터 읽어 볼까?':t.spoken.slice(0,idx).filter(Boolean).map(x=>`<span class="chunk">${x}</span>`).join(' ')+` <span class="hole">?</span>`;
 if(n===8||n===4||n===6)return spoken.filter(Boolean).map(x=>`<span class="chunk">${x}</span>`).join(' ');
 return full;
}
function wrongText(t,item){
 const {g,idx:i,n}=t;
 if(n===0)return item===t.near?'만 앞의 숫자를 다시 읽어 봐.':g[1]?'만 앞의 수와 뒤의 수를 따로 읽어 봐.':'오른쪽 네 자리를 묶고 왼쪽 수에 만을 붙여 봐.';
 if(n===1)return `${item} → ${rawWord(+item)}. 0의 위치를 다시 봐.`;
 if(n===2)return `오른쪽에서 ${['네','세','두','첫'][t.gap]} 번째가 ${placeNames[t.gap]}의 자리야.`;
 if(n===3)return t.missing===0?'만보다 한 칸 더 왼쪽은 무슨 단위일까?':'맨 오른쪽 네 자리를 지나면 어떤 단위가 올까?';
 if(n===5||n===7){
  if(!g[i])return '네 자리가 모두 0이면 이 칸은 건너뛰어.';
  if(item==='읽지 않아')return '0이 아닌 숫자가 있어. 그 숫자의 자리를 봐.';
  if(i===0)return item.endsWith('억')?'억보다 한 칸 더 왼쪽이야.':'첫 칸의 숫자 하나만 다시 봐.';
  const picked=kld(t.valueFor[item],1);
  t.spots=[0,1,2,3].filter(j=>t.digits[i][j]!==picked[j]);
  if(t.spots.length===2){
   const [a,b]=t.spots;
   return `${placeNames[a]}의 자리와 ${placeNames[b]}의 자리가 뒤바뀌었어.`
  }
  return `밑줄 친 ${placeNames[t.spots[0]]}의 자리를 다시 읽어 봐.`
 }
 if(n===8){
  if(i===0)return '맨 앞 숫자를 다시 써 봐.';
  if(!g[i])return '읽지 않은 칸은 네 자리 모두 0이야.';
  return `밑줄 친 ${placeNames[t.editAt]}의 자리를 다시 써 봐.`
 }
 return '이 칸만 한 번 더 확인해 봐.';
}
function helpAt(t){
 const {n,idx,g}=t;
 const focus=[0,1,1,t.missing,t.mixed?.[0],idx,t.mixed?.[0],idx,idx][n],last=g.length-focus-1;
 const note=[
  '오른쪽에서 네 자리씩 묶어 봐. 왼쪽 수에는 만을 붙여.',
  '왼쪽부터 천, 백, 십, 일이야. 읽지 않은 자리에 0을 넣어.',
  `물음표는 ${placeNames[t.gap]}의 자리야. 말에 없는 자리라면 0이야.`,
  '맨 오른쪽 네 자리 다음은 만, 그다음은 억이야.',
  '맨 왼쪽은 억, 가운데는 만, 맨 뒤는 일의 자리까지 읽어.',
  idx===1?'네 자리가 모두 0일 때만 이 칸을 건너뛰어.':'맨 끝 칸에는 큰 단위를 붙이지 않아.',
  `‘${t.spoken[focus]}’에 맞는 수를 찾아 봐. 읽지 않는 칸에는 0000이 와야 해.`,
  '천, 백, 십, 일 순서로 읽고 큰 단위를 붙여. 0000이면 건너뛰어.',
  idx===0?'조 앞에 있는 숫자부터 써 봐.':'천, 백, 십, 일 순서로 써. 읽지 않은 자리에도 0을 써야 해.'
 ][n];
 const d=t.digits[focus],syllables=Array.from(d).map((v,j)=>{
  const place=d.length-j-1;
  return v==='0'?'–':rawWord(Number(v)*10**place);
 });
 const grid=each([...d],(v,j)=>`<div class="numberItem ${v==='0'?'empty':''}"><small>${smallUnits[d.length-j-1]||'일'}</small><strong>${v}</strong><b>${syllables[j]}</b></div>`);
 const unit=bigUnits[last],said=t.spoken[focus];
 return {focus,note,grid,unit,said,d};
}
