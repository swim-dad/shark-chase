// ----- the goal card (MEETS-17): one set of numbers, drawn two ways: the HTML page for Print (computer) and a PDF to share or download -----
// cardData(): each event's PR, season best and goal, the last 3 meets this season with the times swum, and the next meets with
// the road's time to aim for (★ = the goal meet, cut = where the cut has to be made); 8 meet columns in all.
function cardData(){const p=P(),rows=D().filter(r=>!r.relay&&r.s!=null&&r.d),evs=evsWith(rows),ss=seasonStart(),t0=Date.parse(isoToday());
  // the season's meets from the swims themselves: one meet = the same name within 4 days (prelims and finals); today's swims count
  const grp=[];rows.filter(r=>r.d.t>=ss&&r.d.t<=t0).sort((a,b)=>a.d.t-b.d.t).forEach(r=>{const n=(r.meet||'').trim()||'Meet',k=n.toLowerCase();
    let g=grp.find(x=>x.k===k&&r.d.t-x.end<=4*DAY);if(!g)grp.push(g={k,meet:n,t:r.d.t,end:r.d.t,rows:[]});g.end=r.d.t;g.rows.push(r)});
  const last=grp.length?grp[grp.length-1].end:-Infinity,past=grp.slice(-3);
  // a meet with swims already in (today's) isn't coming up any more
  const up=upcomingMeets().filter(m=>m.t>last).slice(0,8-past.length),next=up.length?up:[1,2,3,4].map(()=>({meet:'',t:null}));
  const y=new Date(ss).getUTCFullYear(),out=evs.map(ev=>{const a=good(rows,ev),b=bestOf(a),sb=bestOf(a.filter(r=>r.d.t>=ss)),sn=sharkNow(ev),rd=roadOf(ev),at={};
    (rd?rd.rows:[]).forEach(x=>{if(x.m&&x.m.id)at[x.m.id]=x});
    const pc=past.map(g=>{const h=g.rows.filter(r=>r.event===ev);if(!h.length)return{k:'x'};const r=bestOf(h),prior=bestOf(a.filter(o=>o.d.t<r.d.t));return{k:'t',v:fmt(r.s),pr:!!prior&&r.s<prior.s-.004}});
    const nc=next.map(m=>{if(!m.t)return{k:''};if(!swimsAt(m,ev))return{k:'x'};const x=at[m.id];if(!x)return{k:''};
      const s=x.s??(x.k==='boss'&&sn?sn.s:null);return s==null?{k:''}:{k:'aim',v:fmt(s),tag:x.k==='boss'?'star':x.k==='mini'?'cut':''}});
    return{ev,pr:fmt(b.s),sb:sb?fmt(sb.s):'—',goal:sn?fmt(sn.s):'—',gl:sn?sn.label:'',past:pc,next:nc}});
  return{name:p.name,head:`${agNow()} ${p.sex} · ${y}–${String((y+1)%100).padStart(2,'0')} season (since Sep 1)`,fall:SHARKFALL(p),past,next,rows:out,
    made:`Made ${MN[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()} · Shark Chase v${VER}`}}
const CARD_SUB=c=>`Goal = each event's shark (${c.fall} without one). Past meets show what you swam; coming meets show the time to aim for and a box for your time.`;
const CARD_KEY='✓ bold = a PR · ▒ = not swimming this event there · ★ = goal meet · cut = make this time here to get into the goal meet · Write your time in the box after each race. Circle it if you PR’d!';
// the HTML page that Print uses (computer)
function buildSheet(){const c=cardData(),np=c.past.length,dt=t=>t?`<br><small>${esc(shortDate(t))}</small>`:'<br><small>&nbsp;</small>';
  const cell=(x,i)=>{const sep=i===0?' gcs':'';if(x.k==='x')return`<td class="gcx${sep}"></td>`;if(x.k==='t')return`<td class="gcp${sep}">${x.pr?`<b>${esc(x.v)} ✓</b>`:esc(x.v)}</td>`;
    if(x.k==='aim')return`<td class="gcw${sep}"><small${x.tag?' class="gcb"':''}>${x.tag==='star'?'★ ':x.tag==='cut'?'cut ':''}${esc(x.v)}</small></td>`;return`<td class="gcw${sep}"></td>`};
  const grp=`<tr class="gcr"><th colspan="4" class="gcn"></th>${np?`<th colspan="${np}" class="gcp gcs">This season so far</th>`:''}<th colspan="${c.next.length}" class="gcs">Coming up</th></tr>`;
  const head=`<tr><th class="gcf">Event</th><th class="gcf">PR</th><th class="gcf">Season best</th><th class="gcf">Goal</th>${c.past.map((m,i)=>`<th class="gcp${i?'':' gcs'}">${esc(m.meet)}${dt(m.t)}</th>`).join('')}${c.next.map((m,i)=>`<th class="${i?'':'gcs'}">${m.t?esc(m.meet):'Meet:'}${dt(m.t)}</th>`).join('')}</tr>`;
  const blank={ev:'',pr:'',sb:'',goal:'',gl:'',past:c.past.map(()=>({k:'p'})),next:c.next.map(()=>({k:''}))};
  const body=c.rows.concat([blank,blank]).map(r=>`<tr><td><b>${esc(r.ev)}</b></td><td>${esc(r.pr)}</td><td>${esc(r.sb)}</td><td class="gcg"><b>${esc(r.goal)}</b>${r.gl?`<br><small>${esc(r.gl)}</small>`:''}</td>${r.past.map((x,i)=>x.k==='p'?`<td class="gcp${i?'':' gcs'}"></td>`:cell(x,i)).join('')}${r.next.map((x,i)=>cell(x,i)).join('')}</tr>`).join('');
  $('print-sheet').innerHTML=`<div class="gch"><h1>${esc(c.name)}'s goal card</h1><span>${esc(c.head)}</span></div><p>${esc(CARD_SUB(c))}</p><table>${grp}${head}${body}</table><p class="gck">${esc(CARD_KEY)}</p><p class="gcm">${esc(c.made)}</p>`}

// ----- the PDF (MEETS-17): written here, no library (SEC-14). One landscape letter page, the PDF's own fonts
// (Helvetica and Helvetica-Bold), so it needs no font files. -----
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,556,222,556,333,1000,556,556,333,1000,667,333,1000,556,611,556,556,222,222,333,333,350,556,1000,333,1000,500,333,944,556,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],HBW=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,556,278,556,500,1000,556,556,333,1000,667,333,1000,556,611,556,556,278,278,500,500,350,556,1000,333,1000,556,333,944,556,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];   // Helvetica / Helvetica-Bold widths (per 1000) for Windows-1252 codes 32–255
const W1252={'€':128,'‚':130,'„':132,'…':133,'•':149,'‘':145,'’':146,'“':147,'”':148,'–':150,'—':151,'™':153};
const pdfCode=ch=>{const c=ch.charCodeAt(0);return c>=32&&c<127||c>=160&&c<256?c:W1252[ch]||63};   // anything else prints as ?
const pdfW=(s,sz,bold)=>[...String(s)].reduce((w,ch)=>w+((bold?HBW:HW)[pdfCode(ch)-32]||556),0)*sz/1000;
const pdfStr=s=>'('+[...String(s)].map(ch=>{const c=pdfCode(ch);return c===40||c===41||c===92?'\\'+String.fromCharCode(c):c<128?String.fromCharCode(c):'\\'+c.toString(8).padStart(3,'0')}).join('')+')';
// cut s to fit width w (with …), or split it into at most n lines
function pdfFit(s,sz,bold,w){s=String(s);if(pdfW(s,sz,bold)<=w)return s;while(s&&pdfW(s+'…',sz,bold)>w)s=s.slice(0,-1);return s+'…'}
function pdfWrap(s,sz,bold,w,n){const words=String(s).split(/\s+/).filter(Boolean),out=[];let line='';
  for(const wd of words){const t=line?line+' '+wd:wd;if(pdfW(t,sz,bold)<=w||!line)line=t;else{out.push(line);line=wd}}if(line)out.push(line);
  if(out.length>n){out.length=n;out[n-1]=out[n-1]+' …'}return out.map(l=>pdfFit(l,sz,bold,w))}
function goalCardPdf(){const c=cardData(),PW=792,PH=612,M=30,ops=[],f2=v=>+v.toFixed(2);
  const fill=(x,y,w,h,rgb)=>ops.push(`${rgb.join(' ')} rg ${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)} re f`);
  const text=(x,y,s,sz,font='F1',rgb=[0,0,0])=>ops.push(`BT ${rgb.join(' ')} rg /${font} ${sz} Tf ${f2(x)} ${f2(y)} Td ${pdfStr(s)} Tj ET`);
  const line=(x1,y1,x2,y2,lw=.6)=>ops.push(`0 0 0 RG ${lw} w ${f2(x1)} ${f2(y1)} m ${f2(x2)} ${f2(y2)} l S`);
  const hatch=(x,y,w,h)=>{let s='';for(let d=-h;d<w;d+=5)s+=`${f2(x+d)} ${f2(y)} m ${f2(x+d+h)} ${f2(y+h)} l `;ops.push(`q ${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)} re W n 0.78 0.78 0.78 RG 1.6 w ${s}S Q`)};
  // ✓ and ★ are drawn, not typed: a PDF reader may not have a font with them
  const chk=(x,y,sz)=>ops.push(`0 0 0 RG ${f2(sz*.14)} w 1 J 1 j ${f2(x)} ${f2(y+sz*.4)} m ${f2(x+sz*.3)} ${f2(y+sz*.1)} l ${f2(x+sz*.8)} ${f2(y+sz*.75)} l S 0 J 0 j`);
  const star=(x,y,sz,rgb)=>{const cx=x+sz/2,cy=y+sz*.38,R=sz*.5,r=R*.42,p=[];for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,q=k%2?r:R;p.push(`${f2(cx+q*Math.cos(a))} ${f2(cy+q*Math.sin(a))}`)}ops.push(`${rgb.join(' ')} rg ${p[0]} m ${p.slice(1).map(v=>v+' l').join(' ')} h f`)};
  const GREY=[.95,.95,.95],HEADP=[.93,.93,.93],HEADN=[.875,.914,.953],HEADF=[.965,.965,.965],GOAL=[1,.965,.784];
  // title, the swimmer's line on the right, the line under it
  text(M,PH-M-18,pdfFit(`${c.name}'s goal card`,20,true,480),20,'F2');const hd=pdfFit(c.head,9,false,250);text(PW-M-pdfW(hd,9),PH-M-16,hd,9);
  text(M,PH-M-33,pdfFit(CARD_SUB(c),8.5,false,PW-2*M),8.5);
  const np=c.past.length,nn=c.next.length,fx=[58,46,46,70],fixW=fx.reduce((a,b)=>a+b,0),mw=(PW-2*M-fixW)/(np+nn),xs=[M];
  fx.forEach(w=>xs.push(xs[xs.length-1]+w));for(let i=0;i<np+nn;i++)xs.push(xs[xs.length-1]+mw);
  const blank={ev:'',past:c.past.map(()=>({k:'p'})),next:c.next.map(()=>({k:''}))},rows=c.rows.concat([blank,blank]);
  let y=PH-M-44;const gh=14,hh=30,rh=Math.min(34,(y-gh-hh-62)/rows.length),fz=Math.min(9,rh-3);   // many events: smaller rows, never past the key
  // group row: This season so far | Coming up
  const gx=xs[4];if(np){fill(gx,y-gh,mw*np,gh,HEADP);const s=pdfW('This season so far',8,true)<mw*np-6?'This season so far':'So far';text(gx+(mw*np-pdfW(s,8,true))/2,y-gh+4,s,8,'F2')}
  fill(gx+mw*np,y-gh,mw*nn,gh,HEADN);{const s='Coming up';text(gx+mw*np+(mw*nn-pdfW(s,8,true))/2,y-gh+4,s,8,'F2')}
  line(gx,y,xs[xs.length-1],y);y-=gh;
  // header row
  const cols=['Event','PR','Season best','Goal'];
  for(let i=0;i<xs.length-1;i++){const x=xs[i],w=xs[i+1]-x,m=i<4?null:i<4+np?c.past[i-4]:c.next[i-4-np];
    fill(x,y-hh,w,hh,i<4?HEADF:i<4+np?HEADP:HEADN);
    if(i<4)pdfWrap(cols[i],8,true,w-6,2).reverse().forEach((l,k)=>text(x+3,y-hh+4+k*9,l,8,'F2'));
    else{const ls=pdfWrap(m.t?m.meet:'Meet:',7.5,true,w-6,2);text(x+3,y-hh+4,m.t?shortDate(m.t):'',7);ls.reverse().forEach((l,k)=>text(x+3,y-hh+12+k*8.5,l,7.5,'F2'))}}
  y-=hh;const top=y;
  rows.forEach(r=>{const yb=y-rh,ty=y-Math.min(12,fz+1.5);
    fill(xs[3],yb,fx[3],rh,GOAL);
    if(r.ev){text(xs[0]+3,ty,pdfFit(r.ev,fz,true,fx[0]-6),fz,'F2');text(xs[1]+3,ty,r.pr,fz);text(xs[2]+3,ty,r.sb,fz);text(xs[3]+3,ty,r.goal,fz,'F2');
      if(r.gl&&rh>=22)text(xs[3]+3,ty-9,pdfFit(r.gl,6.5,true,fx[3]-6),6.5,'F2')}
    r.past.forEach((x,i)=>{const cx=xs[4+i];if(x.k==='x')return hatch(cx,yb,mw,rh);fill(cx,yb,mw,rh,GREY);
      if(x.k==='t'){text(cx+3,ty,x.v,fz,x.pr?'F2':'F1');if(x.pr)chk(cx+6+pdfW(x.v,fz,true),ty,fz-1)}});
    r.next.forEach((x,i)=>{const cx=xs[4+np+i],ay=y-8;if(x.k==='x')return hatch(cx,yb,mw,rh);if(x.k!=='aim')return;const g=[.27,.27,.27];
      if(x.tag==='star'){star(cx+3,ay-.5,7,g);text(cx+12,ay,x.v,7,'F2',g)}else if(x.tag==='cut')text(cx+3,ay,'cut '+x.v,7,'F2',g);else text(cx+3,ay,x.v,7,'F1',g)});
    line(xs[0],y,xs[xs.length-1],y);y=yb});
  line(xs[0],y,xs[xs.length-1],y);
  xs.forEach((x,i)=>{const sep=i===4||i===4+np&&np,edge=sep||i===xs.length-1;line(x,i<4||!edge?top+hh:top+hh+gh,x,y,sep?1.8:.6)});
  line(xs[0],top+hh,xs[4],top+hh);
  // the key, then the date the card was made (bottom right)
  const ky=y-14;let kx=M;
  const key=[['4',' bold = a PR'],['#',' = not swimming this event there'],['H',' = goal meet'],['','cut = make this time here to get into the goal meet'],['','Write your time in the box after each race. Circle it if you PR’d!']];
  key.forEach(([g,t],i)=>{if(i){text(kx,ky,' · ',7.5);kx+=pdfW(' · ',7.5)}if(g==='#'){hatch(kx,ky-1.5,8,8);kx+=8}else if(g==='4'){chk(kx,ky,7.5);kx+=8}else if(g){star(kx,ky-.5,8,[0,0,0]);kx+=9}text(kx,ky,t,7.5);kx+=pdfW(t,7.5)});
  const mk=c.made;text(PW-M-pdfW(mk,8),M-8,mk,8,'F1',[.27,.27,.27]);
  // the file: catalog, pages, page, content, two fonts, info; byte offsets for the xref (all text is single-byte)
  const content=ops.join('\n'),d=new Date(),pd=n=>String(n).padStart(2,'0');
  const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Title ${pdfStr(c.name+"'s goal card")} /Creator (Shark Chase) /CreationDate (D:${d.getFullYear()}${pd(d.getMonth()+1)}${pd(d.getDate())}${pd(d.getHours())}${pd(d.getMinutes())}) >>`];
  let s='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const off=[];objs.forEach((o,i)=>{off.push(s.length);s+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xr=s.length;s+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  s+=`trailer\n<< /Size ${objs.length+1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  return Uint8Array.from(s,ch=>ch.charCodeAt(0)&255)}
// MEETS-17: a phone shares the PDF (Messages, Mail, Print, Save to Files); a computer prints, or downloads the PDF
function cardName(){return`${P().name.replace(/[\\/:*?"<>|]+/g,'').trim()||'Swimmer'} goal card.pdf`}
function cardCanShare(){if(!matchMedia('(pointer:coarse)').matches||!navigator.canShare)return false;try{return navigator.canShare({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch(e){return false}}
const SVG_PRINT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>',SVG_SHARE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg>';
function cardButtons(){const sh=cardCanShare();$('mt-print').dataset.share=sh?'1':'';$('mt-print').innerHTML=(sh?SVG_SHARE:SVG_PRINT)+(sh?'Share goal card':'Print goal card');$('mt-pdf').hidden=sh}
const cardReady=()=>{if(evsWith(D()).length)return true;toast('Add some races first.');return false};
$('mt-print').addEventListener('click',async()=>{if(!cardReady())return;
  if($('mt-print').dataset.share){const f=new File([goalCardPdf()],cardName(),{type:'application/pdf'});
    try{await navigator.share({files:[f],title:`${P().name}'s goal card`});return}catch(e){if(e&&e.name==='AbortError')return}
    download(cardName(),goalCardPdf(),'application/pdf');return}
  buildSheet();window.print()});
$('mt-pdf').addEventListener('click',()=>{if(cardReady())download(cardName(),goalCardPdf(),'application/pdf')});
