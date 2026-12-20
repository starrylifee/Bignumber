/* 큰 수 특급 · locomotive and passengers. All drawing coordinates are local. */
(() => {
  const ink = '#133b39', green = '#167969', cream = '#fff9ec', gold = '#ffca4a';
  const red = '#ed563a', ginger = '#ff9837', brown = '#bb6a38', rose = '#ff9b84';
  const svg = (box, contents) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+box+'" fill="'+ink+'" stroke="'+ink+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+contents+'</svg>';
  const shape = (fill, d, s = 4) =>
    '<path fill="'+fill+'" d="'+d+'"'+(s===4?'':' stroke-width="'+s+'"')+'/>';
  const line = (d, w=4, color=ink) =>
    '<path fill="none" d="'+d+'"'+(w===4?'':' stroke-width="'+w+'"')+(color===ink?'':' stroke="'+color+'"')+'/>';
  const dot = (x,y,r,c=ink,w=0) =>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+(w===4?'':' stroke-width="'+w+'"')+'/>';
  const wheel = (cx,r) => {
    const n=r-7, diagonal=Math.round(n*.7);
    return '<g transform="translate('+cx+' '+(174-r)+')">'+dot(0,0,r,cream,4)+dot(0,0,n+1,green,3)+
      '<g class="wheelspokes">'+line('M-'+n+' 0H'+n+'M0 -'+n+'V'+n+
        (n>15?'M-'+diagonal+' -'+diagonal+'L'+diagonal+' '+diagonal+'M-'+diagonal+' '+diagonal+'L'+diagonal+' -'+diagonal:''),4)+'</g>'+
      dot(0,0,n>15?9:6,gold,3)+'</g>';
  };
  const cab =
    shape(red,'M19 20H113V127H19Z')+
    shape(ink,'M28 91V37Q28 29 36 29H95Q104 29 104 38V91Z')+
    shape(green,'M11 20Q10 5 32 5H100Q120 5 121 20Z')+
    line('M27 12H86',3,cream);
  const driver =
    shape(ginger,'M34 61L31 37Q31 27 39 32L57 45Q68 42 78 45L94 32Q102 27 102 38L99 59C114 78 96 95 69 95S23 81 34 61Z')+
    shape(red,'M37 39L50 48L39 55ZM96 39L85 48L94 55Z',0)+
    shape(cream,'M41 76Q47 64 71 69Q96 64 98 78Q97 92 69 92Q46 92 41 76',0)+
    line('M25 67L44 71M25 80L44 76M94 71L108 67M94 76L108 80',3)+
    line('M56 61V65M85 61V65',6)+
    shape(ink,'M66 68H76L71 73Z',2)+
    line('M61 77Q71 88 82 77',4)+
    shape(green,'M49 43Q37 32 54 28Q73 23 85 28Q95 32 86 42Z')+
    shape(gold,'M49 42Q68 37 86 41Q99 48 80 49Q62 46 50 49Z',3)+
    dot(69,33,3.5,gold)+
    shape(gold,'M15 90H115V101H15Z')+
    shape(ginger,'M34 93Q33 83 44 83Q55 83 54 93Q53 99 44 99Q34 99 34 93ZM82 93Q82 83 92 83Q103 83 102 93Q101 99 92 99Q82 99 82 93Z',3);
  const boiler =
    shape(gold,'M130 67V53A16 16 0 0 1 162 53V67Z')+
    line('M133 56H159',3)+
    shape(green,'M177 23H219L211 39V60L217 67H179L185 60V39Z')+
    shape(gold,'M176 15H220V26H176Z')+
    line('M187 42H209',3,cream)+
    shape(red,'M112 65H211Q228 65 228 85V121H112Z')+
    shape(gold,'M124 65H134V116H124ZM186 65H196V116H186Z',3)+
    line('M145 75H175',4,cream)+
    line('M145 89H166M145 98H166',3.5)+
    shape(green,'M209 64H218Q232 64 232 83V117H209Z')+
    shape(gold,'M218 75V59Q218 52 227 52H239V75Z')+
    line('M234 57V70',4,cream)+
    line('M243 45L248 39M247 56H253',5)+
    line('M243 45L248 39M247 56H253',2.5,gold);
  const base =
    shape(red,'M207 127H233L253 164H219Z')+
    line('M231 142L239 157',3,cream)+
    shape(green,'M12 123H230V146H12Z')+
    line('M0 138H19',9)+
    shape(red,'M11 113H242V130H11Z')+
    line('M19 119H231',3,gold)+
    wheel(64,35)+wheel(138,26)+wheel(202,20);
  const engine=svg('256 180',cab+driver+boiler+base);
  const face = s=>svg('80 80',s);
  const duck=face(
    shape(gold,'M10 42Q10 21 31 17L26 10Q32 8 40 14Q44 7 52 7L49 17Q70 21 70 43Q73 69 41 70Q8 70 10 42Z')+
    line('M25 34V38M54 34V38',6)+
    shape('#ff8533','M18 48Q26 48 32 44Q40 39 48 44Q54 48 62 48C77 48 69 69 40 69C11 69 3 48 18 48Z')+
    line('M20 53Q40 63 60 53',4));
  const bear=face(
    shape(brown,'M8 36C-1 14 23 5 31 22Q40 19 49 22C57 5 81 14 72 36C85 80 -5 80 8 36Z')+
    shape('#673d2b','M12 30C8 21 17 16 24 22Q17 24 12 30ZM56 22C63 16 72 21 68 30Q63 24 56 22Z',0)+
    line('M25 35V39M55 35V39',6)+
    shape('#ffdfad','M20 54C20 36 60 36 60 54C60 71 20 71 20 54Z',0)+
    shape(ink,'M33 48Q40 45 47 48Q46 54 40 54Q34 54 33 48Z',1)+
    line('M31 56Q40 64 49 56',3.5));
  const rabbit=face(
    shape('#ffffff','M18 37C-1 3 22 -10 34 31Q40 30 46 31C58 -10 81 3 62 37C81 57 66 73 40 73S-1 57 18 37Z')+
    line('M20 14L26 31M60 14L54 31',6,rose)+
    line('M26 46V50M54 46V50',6)+
    shape(ink,'M36 51H44L40 55Z',2)+
    line('M31 58Q40 67 49 58',3.5));
  window.TRAIN_ART=Object.freeze({engine,duck,bear,rabbit});
})();
