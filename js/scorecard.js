// 이 탭에서 이 판을 푸는 동안만 센다. 처음 맞힌 문제의 기록은 복습 때도 그대로 둔다.
function freshTrip(){return {wrong:Array(9).fill(0),hints:Array(9).fill(false),completed:null}}
let trip=freshTrip();
function tripSummary(review){
 const misses=trip.wrong.slice(),help=trip.hints.slice(),when=trip.completed||new Date();
 const first=misses.filter(x=>x===0).length,total=misses.reduce((a,b)=>a+b,0);
 const studied=Array.from(rescued).filter(i=>!review.includes(i)).length;
 const date=[String(when.getFullYear()),String(when.getMonth()+1).padStart(2,'0'),String(when.getDate()).padStart(2,'0')];
 const result={misses,help,first,total,score:10+10*first+5*(9-first),hints:help.filter(Boolean).length,studied,
  number:String(setIndex+1).padStart(3,'0'),date,review:review.slice()};
 result.figures=[
  ['첫 풀이 점수',result.score+'점'],['한 번에 맞힘',first+' / 9'],['틀린 횟수',total+'회'],['힌트 본 문제',result.hints+'개']
 ];
 return result;
}
function recordMarkup(result){
 return `<dl class="resultNumbers" aria-label="첫 풀이 기록">${each(result.figures,([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>`;
}
// The vector pictures and typeface live in this HTML. The exported image does not need network access.
let ticketArt;
function loadTicketArt(){
 if(ticketArt)return ticketArt;
 const decode=key=>new Promise(resolve=>{
  const img=new Image(),engine=key==='engine',w=engine?1024:320,h=engine?720:320;
  img.onload=()=>resolve(img);img.onerror=()=>resolve(null);
  const svg=art[key].replace('<svg ',`<svg width="${w}" height="${h}" `);
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 });
 ticketArt=Promise.all(['engine',...mascots].map(decode));return ticketArt
}
function drawTicket(data,pictures,scale=2){
 const canvas=document.createElement('canvas');
 canvas.width=1000*scale;canvas.height=1080*scale;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas unavailable');
 ctx.scale(scale,scale);
 const ink='#133b39',paper='#fff9ec',night='#102e43',gold='#ffcc50',green='#0c715f',grey='#48605b';
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function rounded(x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()
 }
 function box(x,y,w,h,r,c){rounded(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
 function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()}
 function path(points,c){
  ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.closePath();ctx.fillStyle=c;ctx.fill()
 }
 function line(x,y,u,v,c,w=2,dash=[]){
  ctx.save();ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.restore()
 }
 function print(text,x,y,px,weight,color=ink,align='center',maxWidth=840){
  ctx.font=`${weight} ${px}px Pr,"Malgun Gothic",sans-serif`;
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(String(text),x,y,maxWidth);
 }
 function star(x,y,r,c){
  path([[x,y-r],[x+r*.22,y-r*.22],[x+r,y],[x+r*.22,y+r*.22],[x,y+r],[x-r*.22,y+r*.22],[x-r,y],[x-r*.22,y-r*.22]],c)
 }
 rect(0,0,1000,1080,night);
 // Rounded paper with a perforation across the middle.
 ctx.save();rounded(38,36,924,1008,42);ctx.clip();
 rect(38,36,924,1008,paper);
 const sky=ctx.createLinearGradient(0,36,0,334);
 sky.addColorStop(0,'#1a3e65');sky.addColorStop(1,'#46718b');rect(38,36,924,300,sky);
 for(const [x,y,r] of [[67,177,2],[297,88,4],[367,60,2],[416,117,3],[502,87,8],[553,176,2],[511,224,5],[615,73,3],[665,94,7],[786,114,3],[917,151,4],[903,58,3],[453,205,3],[282,221,2],[739,65,2],[875,177,3],[559,124,2]])star(x,y,r,'#fff4c7');
 circle(854,105,58,'#fff2ad18');circle(854,105,47,'#fff2ad32');circle(854,105,39,'#fff0ae');
 circle(866,91,6,'#f5d686');circle(871,103,4,'#f5d686');
 path([[30,302],[128,268],[245,292],[395,255],[458,265],[587,193],[692,252],[795,201],[886,216],[982,158],[982,330],[30,330]],'#305574');
 path([[30,315],[150,292],[210,309],[394,276],[467,289],[576,248],[681,287],[848,263],[980,230],[980,326],[30,326]],'#213f58');
 for(const [x,h] of [[62,46],[392,46],[429,33],[474,72],[500,55],[524,90],[549,60],[903,56],[930,86],[949,63]]){
  path([[x,314-h],[x-.24*h,313-h*.42],[x-.11*h,313-h*.42],[x-.36*h,316],[x+.36*h,316],[x+.11*h,313-h*.42],[x+.24*h,313-h*.42]],'#122f42')
 }
 box(87,78,170,48,24,gold);print('큰 수 특급',172,103,27,860);
 print('완주 승차권',86,187,72,900,paper,'left',428);
 print(data.date.join('. ')+'.   ·   '+data.number+'호',91,251,25,690,'#ebf7eb','left',368);
 if(pictures[0]){
  circle(792,120,9,'#fcf8e7de');circle(765,101,13,'#fcf8e7bc');circle(735,84,16,'#fcf8e77d');
  ctx.drawImage(pictures[0],580,94,320,225)
 }
 rect(36,315,928,23,'#11302f');rect(36,317,928,5,'#c9d5bf');
 for(let x=41;x<975;x+=43)rect(x,326,26,8,'#bc8754');
 // Same labels and data as the on-screen summary.
 data.figures.forEach(([name,value],i)=>{
  const x=186+209*i;
  if(i)line(x-104.5,374,x-104.5,469,'#d9dccd',2);
  print(name,x,390,24,695,grey,'center',194);
  print(value,x,447,53,865,i?ink:green,'center',189);
 });
 line(61,510,939,510,'#bbc6b9',3,[11,9]);
 circle(38,510,23,night);circle(962,510,23,night);
 print('문제별 틀린 횟수',500,560,31,840);
 line(92,559,329,559,'#d6dbcb',2);line(671,559,908,559,'#d6dbcb',2);
 const cols=[210,500,790],colors=[green,'#ad5323','#2a527f'],tints=['#d6f0dd','#ffe0b1','#dce9f6'];
 line(210,657,790,657,'#8caa99',4,[8,7]);
 for(let i=0;i<3;i++){
  const x=cols[i],color=colors[i],img=pictures[i+1];
  circle(x,657,61,color);circle(x,657,57,paper);circle(x,657,51,tints[i]);
  if(img)ctx.drawImage(img,x-41,615,82,82);else print(['만','억','조'][i],x,657,46,885,color);
  print(zoneNames[i]+'  ·  '+['만','억','조'][i],x,750,29,820,color);
  if(i<2)line(x+145,783,x+145,865,'#d8ddcc',2);
  for(let j=0;j<3;j++){
   const n=i*3+j,k=x+(j-1)*86,v=data.misses[n];
   print((n+1)+'번',k,802,22,680,grey);
   print(v+'회',k,845,31,840,v?color:'#546e63','center',78);
  }
 }
 const todo=data.review.map(i=>(i+1)+'번').join('  ·  ');
 const status=todo?'다시 볼 문제     '+todo:data.studied?'복습 완료     '+data.studied+'문제를 스스로 다시 풀었어!':'아홉 문제를 모두 한 번에 맞혔어!';
 box(85,896,830,65,19,'#dcefe4');print(status,500,929,27,790,ink,'center',786);
 print('한 번에 10점   ·   고쳐서 5점   ·   완주 10점   ·   힌트는 감점 없음',500,1002,22,660,grey,'center',842);
 ctx.restore();
 return canvas.toDataURL('image/png');
}
async function prepareTicket(result){
 const button=$('saveTicket'),status=$('tripMessage');
 if(!button)return;
 const name='큰수특급_'+result.date.join('')+'_'+result.number+'호_'+result.score+'점'+(result.studied?'_복습':'')+'.png';
 try{
  const [pictures]=await Promise.all([loadTicketArt(),document.fonts?.ready]);
  if(!button.isConnected||!finished||button!==$('saveTicket'))return;
  let uri;
  try{uri=drawTicket(result,pictures)}catch{uri=drawTicket(result,[],1)}
  if(!uri.startsWith('data:image/png;'))throw Error('PNG unavailable');
  button.onclick=()=>{
   const a=document.createElement('a');
   if(!('download' in a)){
    pop('승차권 저장',`<p class="tips">그림을 길게 눌러 저장해 줘.</p><img alt="큰 수 특급 승차권" style="width:100%;height:auto" src="${uri}">`);
    return
   }
   a.href=uri;a.download=name;a.hidden=true;
   document.body.append(a);a.click();a.remove();
   $('speak').textContent='완주 승차권 PNG 파일을 저장해.'
  };
  button.disabled=false
 }catch{
  if(!button.isConnected)return;
  status.textContent='승차권을 만들지 못했어. 다시 눌러 줘.';
  button.disabled=false;button.onclick=()=>{button.disabled=true;ticketArt=null;prepareTicket(result)}
 }
}
