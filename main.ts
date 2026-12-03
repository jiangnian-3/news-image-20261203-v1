// Program entry point: all assets resolve from this file, never from cwd or the host.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { initWasm, Resvg } from './vendor/resvg/index.mjs';
import { stories, also, timeline, audit, counts, cutoff, regions } from './content.ts';

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const geo = require('./vendor/node_modules/d3-geo/index.js');
const topojson = require('./vendor/node_modules/topojson-client/index.js');
const colors = { paper:'#F4EEDF', ink:'#172B3B', gold:'#B28B4F', rule:'#C9C0AE', red:'#AF4E45', green:'#526C5A', blue:'#48657D', muted:'#706D63', white:'#FFFDF7', pale:'#EAE4D6', land:'#DED8CA', ocean:'#F0ECDF' };
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const font = { serif:'Source Serif 4', sans:'Source Sans 3' };
const serifFiles = ['SourceSerif4-Regular.ttf','SourceSerif4-Semibold.ttf'];
const sansFiles = ['SourceSans3-Regular.ttf','SourceSans3-Semibold.ttf'];

function text(x,y,value,size=10,family='sans',fill=colors.ink,weight=400,attrs='') {
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${attrs}>${esc(value)}</text>`;
}
function line(x1,y1,x2,y2,stroke=colors.rule,width=1,attrs='') { return `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`; }
function rect(x,y,w,h,fill='none',stroke='none',rx=0,sw=1) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`; }
function circle(x,y,r,fill,stroke='none',sw=1) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`; }
function wrapWords(value,maxChars) { const words=value.split(/\s+/); const out=[]; let row=''; for(const w of words){ if(row && (row+' '+w).length>maxChars){out.push(row);row=w;} else row=row?row+' '+w:w; } if(row)out.push(row); return out; }
function fitted(value,maxChars,maxLines) { const rows=wrapWords(value,maxChars); if(rows.length<=maxLines)return rows; const kept=rows.slice(0,maxLines); kept[maxLines-1]=kept[maxLines-1].replace(/[ ,;:.]+$/,'')+'…'; return kept; }
function paragraph(x,y,value,width,size=9,limit=2,family='sans',fill=colors.ink,weight=400,leading=size+3) {
  const maxChars=Math.max(8,Math.floor(width/(size*.54))); return fitted(value,maxChars,limit).map((row,i)=>text(x,y+i*leading,row,size,family,fill,weight)).join('');
}
function labelPill(x,y,value,color,width) { return rect(x,y,width,13,color,'none',6)+text(x+width/2,y+9,value,7,'sans',colors.white,600,'text-anchor="middle"'); }
function sourceShort(s) { return s.source.length>30 ? s.source.slice(0,29)+'…' : s.source; }

function drawScene(id,x,y,w,h){
  const cx=x+w/2, cy=y+h/2, sun=colors.gold, tint='#E6DDCB', smoke='#A9A59A', stroke=colors.ink;
  let a='';
  if(id===1){
    a+=rect(x+20,y+30,w-40,h-31,'#D7D1C5',stroke,3,1.1)+rect(x+28,y+36,w-56,13,'#A8B5B8','none',1);
    for(let i=0;i<5;i++)a+=rect(x+31+i*42,y+55,32,20,i===2?'#C77965':'#C7D3D1',stroke,1,.7);
    a+=line(x+20,y+h-4,x+w-20,y+h-4,colors.red,2)+`<path d="M${x+56} ${y+32}l8 16m-2-19l9 13m${w-90} 13l-11 12" stroke="${colors.white}" stroke-width="2"/>`;
    a+=circle(x+46,y+29,7,smoke)+circle(x+w-51,y+24,9,'#C8C5BB');
  } else if(id===2){
    a+=rect(cx-47,cy-17,44,28,'#F4F0E5',stroke,2)+rect(cx+3,cy-17,44,28,'#F4F0E5',stroke,2);
    a+=rect(cx-47,cy-17,44,8,'#B84747')+rect(cx+3,cy-17,44,8,'#C44B4B');
    a+=`<path d="M${cx-3} ${cy-3}h14m0 0l-6 -5m6 5l-6 5" fill="none" stroke="${colors.gold}" stroke-width="2" stroke-dasharray="3 3"/>`;
    a+=text(cx,cy+31,'?',24,'serif',colors.red,600,'text-anchor="middle"');
    a+=circle(cx-27,cy+1,2,colors.gold)+circle(cx+25,cy+1,2,colors.gold);
  } else if(id===3){
    a+=rect(cx-43,cy-27,86,55,'#FBF8EF',stroke,2)+line(cx-28,cy-12,cx+28,cy-12,colors.gold,2)+line(cx-28,cy-3,cx+29,cy-3,'#D3CBB9',1)+line(cx-28,cy+5,cx+29,cy+5,'#D3CBB9',1)+line(cx-28,cy+13,cx+13,cy+13,'#D3CBB9',1);
    a+=text(cx,cy+1,'3,915',16,'serif',colors.red,600,'text-anchor="middle"')+text(cx,cy+39,'DECLARED · NOT NEW DEATHS',7,'sans',colors.muted,600,'text-anchor="middle"');
    a+=`<path d="M${x+18} ${y+h-2}q13-8 26 0t26 0t26 0t26 0" fill="none" stroke="#778F98" stroke-width="2"/>`;
  } else if(id===4){
    a+=rect(cx-38,cy-25,76,50,'#D9D4C9',stroke,2)+rect(cx-28,cy-35,56,12,'#C8C2B4',stroke,2)+rect(cx-24,cy-13,12,19,'#AFC0C1')+rect(cx-7,cy-13,12,19,'#AFC0C1')+rect(cx+10,cy-13,12,19,'#AFC0C1');
    a+=`<path d="M${cx-3} ${cy-35}l8-11 2 10m-17 10l-8 8m48 17l-8 5" stroke="${colors.red}" stroke-width="2" fill="none"/>`;
    a+=circle(cx+35,cy-20,4,colors.red)+circle(cx-35,cy-2,3,colors.gold);
  } else if(id===5){
    a+=rect(cx-42,cy-26,84,54,'#F9F6EB',stroke,2)+text(cx,cy-3,'5 YEARS',16,'serif',colors.ink,600,'text-anchor="middle"')+line(cx-26,cy+5,cx+26,cy+5,colors.gold,2)+text(cx,cy+19,'SUPREME COURT',7,'sans',colors.muted,600,'text-anchor="middle"');
    a+=`<path d="M${cx-47} ${cy+30}h94m-77 0l-7 6m67-6l7 6" stroke="${stroke}" stroke-width="1.5" fill="none"/>`;
  } else if(id===6){
    a+=rect(cx-39,cy-26,78,50,'#F9F6EB',stroke,2)+text(cx,cy-7,'DIPLOMATIC',8,'sans',colors.muted,600,'text-anchor="middle"')+text(cx,cy+5,'NOTE',15,'serif',colors.ink,600,'text-anchor="middle"')+line(cx-22,cy+13,cx+22,cy+13,colors.gold,2);
    a+=rect(cx-54,cy-21,7,35,'#A74243')+rect(cx+47,cy-21,7,35,'#BD4850');
  } else if(id===7){
    a+=rect(cx-45,cy-18,90,42,'#F8F4E9',stroke,2);
    for(let i=0;i<6;i++) a+=circle(cx-32+i*13,cy-5,4,i<4?colors.green:'#B9B1A0');
    a+=text(cx,cy+17,'177 FOR',13,'serif',colors.ink,600,'text-anchor="middle"');
    a+=`<path d="M${cx-55} ${cy+28}h110" stroke="${colors.gold}" stroke-width="3"/>`;
  } else if(id===8){
    a+=rect(cx-42,cy-28,84,56,'#F9F6EB',stroke,2)+text(cx,cy-7,'CHARGE',8,'sans',colors.muted,600,'text-anchor="middle"')+line(cx-23,cy-2,cx+23,cy-2,colors.red,2)+`<path d="M${cx-16} ${cy+4}l10 10 24-26" fill="none" stroke="${colors.green}" stroke-width="4" stroke-linecap="round"/>`;
  } else if(id===9){
    a+=`<path d="M${cx-56} ${cy+24}l17-32 15 18 15-31 18 29 18-9 26 25z" fill="#817C6E" stroke="${stroke}" stroke-width="1.2"/>`;
    a+=`<path d="M${cx-40} ${cy+16}h33m-21-10h46m-28-11h29" stroke="${colors.gold}" stroke-width="3"/>`;
    a+=rect(cx+15,cy-27,43,25,'#F9F6EB',stroke,2)+text(cx+36,cy-11,'2040s',10,'serif',colors.ink,600,'text-anchor="middle"')+text(cx+36,cy-4,'APPROVED',5.5,'sans',colors.green,600,'text-anchor="middle"');
  } else if(id===10){
    a+=`<path d="M${x+5} ${cy+14}q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#64838B" stroke-width="2"/>`;
    a+=circle(cx,cy,24,'none',colors.gold,1.5)+circle(cx,cy,16,'none',colors.gold,1.5)+circle(cx,cy,7,colors.red);
    a+=text(cx,cy+4,'5.3',11,'serif',colors.white,600,'text-anchor="middle"');
    a+=text(cx,cy-24,'OFFSHORE',7,'sans',colors.ink,600,'text-anchor="middle"');
  } else if(id===11){
    a+=`<path d="M${cx} ${cy-32}l28 10v20q0 21-28 34-28-13-28-34v-20z" fill="#E6E1D4" stroke="${stroke}" stroke-width="1.5"/>`;
    a+=`<path d="M${cx} ${cy-16}l16 7-16 7-16-7z" fill="${colors.gold}"/><path d="M${cx} ${cy-2}v19m-13-8l13-11 13 11" stroke="${colors.green}" stroke-width="3" fill="none"/>`;
    a+=text(cx,cy+43,'WARNING · NOT ATTACK',7,'sans',colors.red,600,'text-anchor="middle"');
  } else if(id===12){
    a+=rect(cx-58,cy-25,45,42,'#F9F6EB',stroke,2)+rect(cx+13,cy-25,45,42,'#F9F6EB',stroke,2);
    a+=text(cx-35,cy-7,'IMF',11,'serif',colors.ink,600,'text-anchor="middle"')+text(cx+35,cy-7,'WORLD',7,'sans',colors.ink,600,'text-anchor="middle"')+text(cx+35,cy+2,'BANK',7,'sans',colors.ink,600,'text-anchor="middle"');
    a+=`<path d="M${cx-8} ${cy-26}v43" stroke="${colors.red}" stroke-width="2" stroke-dasharray="3 3"/>`;
    a+=text(cx,cy+31,'REPORTED LIST',7,'sans',colors.blue,600,'text-anchor="middle"');
  } else {
    for(let i=0;i<8;i++){const angle=i*Math.PI/4; const px=cx+Math.cos(angle)*30,py=cy+Math.sin(angle)*23;a+=circle(px,py,4,i===0?colors.red:colors.blue);a+=line(cx,cy,px,py,'#A9A392',.9);}
    a+=circle(cx,cy,15,'#F8F4E9',colors.gold,1.5)+text(cx,cy+4,'LOCK',7,'sans',colors.ink,600,'text-anchor="middle"');
  }
  return a;
}

function sceneIcon(id,x,y,w,h){ return drawScene(id,x,y,w,h); }
function drawWideCard(s,x,y,w,h){
  let a=rect(x,y,w,h,colors.white,colors.rule,3,1);
  a+=rect(x,y,4,h, s.id===1?colors.red:(s.id===2?colors.gold:colors.blue));
  a+=text(x+12,y+15,`${String(s.id).padStart(2,'0')}  ${s.place}`,8,'sans',colors.ink,600,'letter-spacing=".65"');
  a+=text(x+w-10,y+15,s.date,7,'sans',s.id===2?colors.red:colors.muted,600,'text-anchor="end"');
  a+=sceneIcon(s.id,x+10,y+25,w-20,65);
  const hs=fitted(s.headline,Math.floor((w-24)/10.2),2);
  hs.forEach((r,i)=>a+=text(x+11,y+111+i*20,r,15,'serif',colors.ink,600));
  const sy=y+153;
  a+=paragraph(x+11,sy,s.summary,w-22,8.4,2,'sans',colors.ink,400,11);
  a+=text(x+11,y+h-48,'WHY IT MATTERS',6.7,'sans',colors.gold,600,'letter-spacing=".65"');
  a+=paragraph(x+11,y+h-35,s.why,w-22,7.5,2,'sans',colors.ink,400,9);
  a+=line(x+10,y+h-14,x+w-10,y+h-14,colors.rule,.7);
  a+=text(x+11,y+h-4,s.source.slice(0,42),6.3,'sans',colors.muted,600);
  a+=labelPill(x+w-78,y+h-17,s.status,s.tone==='red'?colors.red:(s.tone==='blue'?colors.blue:colors.green),68);
  return a;
}
function drawSmallCard(s,x,y,w,h){
  let a=rect(x,y,w,h,colors.white,colors.rule,3,1);
  a+=rect(x,y,3,h,s.tone==='red'?colors.red:(s.tone==='blue'?colors.blue:colors.gold));
  a+=text(x+8,y+12,`${String(s.id).padStart(2,'0')} · ${s.place}`,6.4,'sans',colors.ink,600);
  a+=text(x+w-6,y+12,s.date.split(' · ')[0].slice(0,14),5.6,'sans',colors.muted,600,'text-anchor="end"');
  a+=sceneIcon(s.id,x+5,y+17,w-10,46);
  const heads=fitted(s.headline,Math.floor((w-14)/7.2),2);
  heads.forEach((r,i)=>a+=text(x+7,y+78+i*12,r,8.4,'serif',colors.ink,600));
  a+=paragraph(x+7,y+106,s.summary,w-14,6.7,2,'sans',colors.ink,400,8);
  a+=line(x+7,y+h-16,x+w-7,y+h-16,colors.rule,.65);
  a+=text(x+7,y+h-5,s.source.slice(0,24),5.8,'sans',colors.muted,600);
  return a;
}

function makeMap(){
  const topo=JSON.parse(readFileSync(join(root,'assets/map/land-110m.json'),'utf8'));
  const land=topojson.feature(topo,topo.objects.land);
  const proj=geo.geoNaturalEarth1().fitExtent([[23,815],[339,918]],land);
  const path=geo.geoPath(proj);
  let a=rect(20,792,322,144,'#F1ECDD',colors.rule,2,1);
  a+=text(29,806,'WHERE IT HAPPENED',8,'sans',colors.ink,600,'letter-spacing=".7"');
  a+=`<path d="${path(land)}" fill="${colors.land}" stroke="#B6AE9E" stroke-width=".55"/>`;
  for(const s of stories.filter(st=>st.coordinates)){
    const [px,py]=proj(s.coordinates); const [lx,ly]=s.mapLabel; const labelY=792+ly;
    a+=line(px,py,lx+7,labelY-3,s.id<=3?colors.red:colors.gold,.65,'stroke-dasharray="1.4 1.5"');
    a+=circle(lx+6,labelY-5,6,colors.red,colors.white,.75)+text(lx+6,labelY-2.2,String(s.id),6,'sans',colors.white,600,'text-anchor="middle"');
    a+=circle(px,py,1.5,colors.ink);
  }
  a+=rect(24,916,111,16,'#F8F4E9',colors.rule,2,.6)+circle(34,924,5,colors.blue)+text(34,926,'13',5.5,'sans',colors.white,600,'text-anchor="middle"')+text(43,927,'GLOBAL · NO PIN',6.1,'sans',colors.ink,600);
  a+=text(144,928,'Overview marks · not surveyed coordinates',5.7,'sans',colors.muted,400);
  return a;
}

function drawAlso(){
  const x=352,y=792,w=652,h=144; let a=rect(x,y,w,h,colors.white,colors.rule,2,1);
  a+=text(x+9,y+14,'ALSO ON THURSDAY 3 DECEMBER',8,'sans',colors.ink,600,'letter-spacing=".55"');
  const cols=[x+9,x+223,x+437];
  for(let c=1;c<3;c++)a+=line(cols[c]-7,y+21,cols[c]-7,y+h-8,colors.rule,.7);
  also.forEach((item,i)=>{
    const col=i%3,row=Math.floor(i/3),cx=cols[col],cy=y+31+row*17.1;
    a+=text(cx,cy,String(item.id),6.4,'sans',colors.gold,600);
    const headline=item.headline.length>31?item.headline.slice(0,29)+'…':item.headline;
    a+=text(cx+18,cy,headline,6.7,'sans',colors.ink,600);
    const color=item.bucket==='C'?colors.blue:(item.bucket==='B'?colors.red:colors.muted);
    a+=text(cx+18,cy+7,item.date+' · '+item.source,5.7,'sans',color,400);
  });
  // Nine genuine empty slots are deliberately left blank: no placeholder, repetition, or filler news.
  return a;
}

function drawAudit(){
  const x=20,y=946,w=984,h=56; let a=rect(x,y,w,h,'#EEE2CF','#A99A7F',2,1.2);
  a+=rect(x,y,125,h,colors.ink,'none',2);
  a+=text(x+9,y+19,'NOT 3 DECEMBER',10,'sans',colors.white,600,'letter-spacing=".5"');
  a+=text(x+9,y+36,'DATE AUDIT',7,'sans','#E0BD80',600,'letter-spacing=".8"');
  const left=x+137;
  a+=text(left,y+14,audit[0].headline,8.4,'serif',colors.ink,600);
  a+=text(left,y+26,audit[0].detail,6.8,'sans',colors.ink,400);
  a+=text(left,y+38,audit[1].headline,6.5,'sans',colors.muted,600);
  a+=text(left+395,y+38,audit[2].headline,6.3,'sans',colors.muted,600);
  a+=text(left,y+49,'Earlier triggers only: 2 Dec embassy damage · 26 Aug Nepal flood. These are not additional dated items.',6.1,'sans',colors.muted,400);
  return a;
}

function renderSvg(){
  const c=counts();
  if(c.items!==22||c.sourceChecked!==15||c.attributed!==3||c.scheduled!==4||c.regions!==8||c.scenes!==13) throw new Error(`Frozen ledger mismatch: ${JSON.stringify(c)}`);
  let a=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${colors.paper}"/>`;
  a+=text(24,36,'THE WORLD IN ONE DAY',12,'sans',colors.ink,600,'letter-spacing="1.5"');
  a+=text(24,82,'THURSDAY',40,'serif',colors.ink,600);
  a+=text(224,82,'3 DECEMBER 2026',32,'serif',colors.ink,600);
  a+=text(26,105,'A DAILY RECORD · EVENTS, REPORTS & SCHEDULED ITEMS KEPT DISTINCT',8,'sans',colors.muted,600,'letter-spacing=".5"');
  a+=text(1000,37,'22 DATED ITEMS · 8 REGIONS',9,'sans',colors.ink,600,'text-anchor="end"');
  a+=text(1000,54,'13 DRAWN SCENES · 15 SOURCE-CHECKED',8,'sans',colors.muted,600,'text-anchor="end"');
  a+=text(1000,70,'3 ATTRIBUTED · 4 SCHEDULED',8,'sans',colors.red,600,'text-anchor="end"');
  a+=text(1000,89,'RESEARCH CUTOFF · 3 DEC 11:25 UTC',7,'sans',colors.muted,600,'text-anchor="end"');
  a+=line(20,118,1004,118,colors.gold,2);
  const segW=984/6;
  timeline.forEach((t,i)=>{
    const sx=20+i*segW;
    if(i>0)a+=line(sx,127,sx,177,colors.rule,.7);
    a+=text(sx+6,139,t.time,6.1,'sans',colors.gold,600);
    a+=text(sx+6,153,t.title.slice(0,27),7,'serif',colors.ink,600);
    a+=text(sx+6,168,t.kind.slice(0,29),5.4,'sans',t.kind.includes('SCHEDULED')?colors.blue:colors.muted,600);
  });
  a+=rect(20,128,984,53,'none',colors.rule,0,.7);
  stories.slice(0,3).forEach((s,i)=>a+=drawWideCard(s,20+i*331,192,322,238));
  const smallW=[190,190,190,190,188];
  let xx=20;
  stories.slice(3,8).forEach((s,i)=>{a+=drawSmallCard(s,xx,440,smallW[i],166);xx+=smallW[i]+9;});
  xx=20;
  stories.slice(8,13).forEach((s,i)=>{a+=drawSmallCard(s,xx,616,smallW[i],166);xx+=smallW[i]+9;});
  a+=makeMap()+drawAlso()+drawAudit();
  a+=line(20,1007,1004,1007,colors.gold,.7);
  a+=text(20,1018,`METHOD · ${cutoff} · SOURCE-CHECKED / ATTRIBUTED / SCHEDULED ARE DISTINCT · TIMES UTC UNLESS LABELLED LOCAL`,5.8,'sans',colors.muted,500);
  a+=text(1004,1018,'REPORT TIMES ARE NOT EVENT TIMES',5.8,'sans',colors.muted,600,'text-anchor="end"');
  return a+'</svg>';
}

async function main(){
  await initWasm(new Uint8Array(readFileSync(join(root,'vendor/resvg/index_bg.wasm'))));
  const svg=renderSvg();
  const fontBuffers=[...serifFiles,...sansFiles].map(n=>new Uint8Array(readFileSync(join(root,'assets/fonts',n))));
  const renderer=new Resvg(svg,{fitTo:{mode:'original'},font:{fontBuffers,defaultFontFamily:font.sans,serifFamily:font.serif,sansSerifFamily:font.sans,loadSystemFonts:false},textRendering:1,shapeRendering:1});
  const image=renderer.render();
  if(image.width!==1024||image.height!==1024)throw new Error(`Rendered ${image.width}x${image.height}, expected 1024x1024`);
  const png=image.asPng(); renderer.free(); image.free();
  if(png.byteLength>1048576)throw new Error(`PNG is ${png.byteLength} bytes, over the 1048576-byte limit`);
  const output=process.env.MAKEFUN_OUTPUT_DIR??'/output'; mkdirSync(output,{recursive:true}); writeFileSync(join(output,'entry.png'),png,{mode:0o644});
}
main().catch(error=>{console.error(error);process.exitCode=1;});
