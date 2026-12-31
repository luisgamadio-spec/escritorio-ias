"use strict";
(() => {
const LABELS={coordenando:'Coordenando',trabalhando:'Trabalhando',aguardando:'Aguardando',livre:'Livre',revisando:'Revisando'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const active=s=>s==='trabalhando'||s==='coordenando';
const onClick=e=>{
 const {left,top}=canvas.getBoundingClientRect();
 const hit=hits.current.find(r=>Math.abs(e.clientX-left-r.x)<=r.w&&Math.abs(e.clientY-top-r.y)<=r.h);
 if(hit)setSelected(hit.id);
};
const ink='#160f10',gold='#ffb53f',hot='#ff6616',ivory='#fff1ba';
function brush(c){
 return (x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
}
function hero(c,id,x,y,step=0,type=0,read=false){
 c.save();c.translate(Math.round(x),Math.round(y)-27-(step?1:0));
 const r=brush(c),king=id==='ceo',mage=id==='kimi',smith=id==='grok',guard=id==='codex',scribe=id==='claude';
 const [dark,mid,light]={
 ceo:['#201c24','#39343b','#615357'],claude:['#8c2916','#ed5410','#ffae38'],
 grok:['#59291a','#a54d22','#e79437'],codex:['#343540','#777985','#e5ded1'],kimi:['#392137','#762944','#cf5360']
 }[id];
 const band=(w,t,h,col)=>r(-w,t,w*2,h,col);
 for(let s of [-1,1]){
  let a=s*4-2,b=23+(step===s?2:0);
  r(a-1,b,6,4,ink);r(a,b,4,2,'#985332');
 }
 band(9,14,10,ink);band(8,15,8,dark);band(6,15,7,mid);
 for(let s of [-1,1]){
  let a=s*7-2;
  r(a-1,15,6,7,ink);r(a,15,4,5,mid);r(a,15,4,2,light);
  r(a,19,4,1,gold);r(a+(type?s*-3:0),20+(type===s?2:0),3,3,'#ed995c');
  r(s*4,17,1,6,king?hot:light);
 }
 band(5,21,2,ink);band(2,21,2,gold);band(1,21,1,ivory);
 band(7,3,13,ink);band(8,6,8,ink);band(5,14,3,ink);
 band(6,6,8,'#bf6439');band(5,8,6,'#ffc17b');band(4,14,2,'#ed9256');
 for(let a of [-4,2]){
  r(a,10,2,3,ink);r(a,10,1,1,'white');r(a-1,13,2,1,'#eb7543');
 }
 if(guard){
  band(6,2,3,ink);band(7,5,4,mid);band(5,3,3,light);band(6,7,1,light);
  band(1,3,9,gold);band(1,-1,4,hot);r(0,-2,5,2,'#c52d13');
  for(let a of [-7,5]){r(a,8,2,8,mid);r(a,9,1,5,light)}
  band(5,14,3,dark);for(let a=-4;a<=4;a+=2)r(a,14,1,2,light);
 }else{
  const hair=king?'#302127':mage?'#edcbb1':smith?'#853614':'#ae4116';
  band(6,4,4,hair);band(7,6,2,hair);
  for(let a=-7;a<=5;a+=3){
   r(a,5,2,a===-7||a===5?(mage?13:6):4+(a%2),hair);
   r(a,5,2,2,king?'#714437':mage?'#fff4cf':'#ff9730');
  }
  if(king){
   band(7,4,2,gold);for(let a of [-7,-1,5]){r(a,1,2,4,gold);r(a,1,1,1,ivory)}
   band(1,4,1,hot);band(4,15,2,hair);band(2,16,2,hair);
   band(5,17,1,hot);band(1,18,2,gold);
  }
  if(smith){
   band(7,9,2,ink);
   for(let a of [-6,1]){r(a,7,5,6,ink);r(a,8,5,4,gold);r(a+1,8,3,3,'#31454b');r(a+1,8,2,1,ivory)}
   band(5,14,3,'#722811');band(2,14,1,'#ffad6d');band(3,17,1,'#722811');
  }
  if(scribe){r(-7,9,2,5,hair);r(5,10,2,4,hair);band(6,16,2,ivory);r(-3,18,2,5,'#ffe090')}
  if(mage){
   for(let i=0;i<9;i++){
    let a=Math.floor(i*.7);
    r(-8+i,-i,17-a,2,ink);r(-7+i,1-i,14-a,2,mid);r(-7+i,1-i,2,1,light);
   }
   band(8,2,2,gold);band(12,4,3,ink);band(10,4,2,dark);band(2,3,3,hot);band(1,3,1,ivory);
   r(9,-6,2,4,gold);band(1,17,3,gold);
  }
 }
 if(read){band(7,17,8,ink);band(6,18,6,'#ffd790');band(7,18,1,ivory);band(4,20,1,'#904320');band(3,22,1,'#904320')}
 c.restore();
}
function drawPortrait(targetCanvas,id){
 targetCanvas.width=targetCanvas.height=26;
 hero(targetCanvas.getContext('2d'),id,13,id==='kimi'?34:30);
}
function startScene(){
 const W=mobile?176:Math.max(332,Math.round(cw/ch*278)),H=mobile?304:Math.max(278,Math.round(W*ch/cw));
 const X=cw/W,Y=ch/H,M=Math.floor(W/2);
 const layer=document.createElement('canvas');layer.width=W;layer.height=H;
 const c=layer.getContext('2d'),r=brush(c);
 const dpi=Math.min(2,devicePixelRatio);
 canvas.width=cw*dpi;canvas.height=ch*dpi;
 const ctx=canvas.getContext('2d');ctx.scale(dpi,dpi);ctx.imageSmoothingEnabled=false;
 let seed=53;
 function rand(n){seed=(seed*16807)%2147483647;return seed%n}
 function box(x,y,w,h,col,hi,lo=ink){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,col);r(x+1,y+1,w-2,1,hi);r(x+1,y+2,1,h-3,hi);r(x+2,y+h-2,w-3,1,lo);
 }
 const wood=(x,y,w,h)=>box(x,y,w,h,'#804022','#d08139','#4c2318');
 const iron=(x,y,w,h)=>box(x,y,w,h,'#494044','#877264','#282023');
 const blocks=[],fires=[];
 const block=(x,y,w,h)=>blocks.push({x,y,w,h});
 function glow(g,x,y,size,alpha){
  let grad=g.createRadialGradient(x,y,0,x,y,size);
  grad.addColorStop(0,'rgba(255,121,12,'+alpha+')');grad.addColorStop(1,'rgba(255,91,0,0)');
  g.fillStyle=grad;g.fillRect(x-size,y-size,size*2,size*2);
 }
 function rug(x,y,w,h,id=5){
  const [base,thread,trim]=[
   ['#19161c','#503025','#ff8928'],['#792f20','#aa492b','#ffb568'],
   ['#243426','#435536','#c3b660'],['#724314','#a96a20','#ffda77'],
   ['#491529','#782641','#e59683'],['#631c12','#812b15','#d28936']
  ][id];
  for(let [i,k] of [[0,ink],[1,thread],[2,trim],[3,base],[5,trim],[6,base]])r(x+i,y+i,w-i*2,h-i*2,k);
  for(let i=4;i<w-3;i+=4){r(x+i,y+3,2,2,trim);r(x+i,y+h-5,2,2,trim)}
  for(let j=7;j<h-7;j++)for(let i=7;i<w-7;i++){
   let u=Math.abs(i%10-5),v=Math.abs(j%10-5);
   if([u+v===4,v===u||v===u+1,u===2||v===2,u+v<=2||u+v===6,u*v===2,i%6<2&&j%6<2][id])r(x+i,y+j,1,1,thread);
  }
  for(let a of [x+2,x+w-7])for(let b of [y+2,y+h-7])box(a,b,5,5,trim,ivory);
 }
 r(0,0,W,H,'#20191a');
 for(let j=0;j<H;j+=16)for(let i=0;i<W;i+=16){
  const stone=Math.abs(i+8-M)<(mobile?18:W*.137)||i<24||i>W-40||j>H-37;
  if(stone){
   r(i,j,15,15,['#483e3b','#403a39','#514541'][rand(3)]);r(i,j,15,1,'#69584c');r(i,j,1,14,'#5c5046');r(i+1,j+14,14,1,'#342b29');
   for(let k=0;k<6;k++)r(i+rand(12),j+rand(13),rand(3)+1,1,'#23191b55');
  }else for(let a=0;a<16;a+=8){
   r(i,j+a,16,7,['#693922','#613422','#74432a'][rand(3)]);
   r(i,j+a,16,1,'#98552e');if(rand(3)===0){r(i,j+a,1,7,ink);r(i+2,j+a+2,1,1,ink)}
   for(let k=0;k<4;k++)r(i+rand(10),j+a+1+rand(6),rand(6)+1,1,'#36161066');
  }
 }
 const wall=mobile?32:46;
 for(let j=0;j<wall;j+=9)for(let i=-(j%2)*9;i<W;i+=18){
  iron(i,j,19,10);r(i+rand(10)+2,j+3,4,1,'#5b4e47');
 }
 for(let i=0;i<W;i+=20)iron(i,0,21,7);
 for(let j=0;j<H;j+=16)for(let i of [0,W-10])iron(i,j,10,17);
 for(let i=0;i<W;i+=18)iron(i,H-9,19,9);
 function shelf(x,y,w){
  block(x,y,w,30);wood(x,y,w,30);
  for(let j=0;j<3;j++){
   r(x+3,y+3+j*9,w-6,7,ink);
   for(let i=4;i<w-6;i+=3){
    let h=4+rand(4),b=y+10+j*9-h;
    r(x+i,b,2,h,['#993729','#be702e','#70714b','#654451','#d09d54'][rand(5)]);
    r(x+i,b+1,2,1,'#f8c674');
   }
   r(x+2,y+10+j*9,w-4,1,'#ce813c');
  }
 }
 function banner(x,y){
  wood(x-11,y,22,4);
  for(let i=-8;i<=8;i++){
   let h=27-Math.abs(i);r(x+i,y+3,1,h,ink);r(x+i,y+3,1,h-2,Math.abs(i)===7?hot:'#252025');r(x+i,y+h,1,1,gold);
  }
  for(let i=0;i<12;i++){let w=[1,2,2,3,3,4,5,5,5,4,3,2][i];r(x-w+(i<4?1:0),y+7+i,w*2,1,hot);if(i>5)r(x-1,y+7+i,2,1,gold)}
 }
 function torch(x,y){
  iron(x-3,y,7,10);r(x-1,y,2,7,'#be571c');r(x-4,y,9,2,gold);fires.push([x,y]);
 }
 function plant(x,y){
  block(x-6,y-6,12,8);wood(x-6,y-7,12,9);wood(x-8,y-8,16,4);
  for(let i=0;i<14;i++){
   let a=x+rand(17)-8,b=y-9-rand(13);
   r(a-2,b,5,6,'#182015');r(a-1,b,3,5,'#53622b');r(a-1,b,2,2,'#b4ae43');
  }
 }
 function barrel(x,y){
  block(x-8,y-12,16,13);wood(x-8,y-17,16,18);
  for(let i=-5;i<7;i+=4)r(x+i,y-13,1,13,'#552818');
  for(let j of [-12,-4])iron(x-9,y+j,18,4);
  wood(x-7,y-19,14,6);
 }
 function chest(x,y){
  block(x-11,y-12,22,12);wood(x-11,y-15,22,15);wood(x-11,y-16,22,9);
  for(let i of [-8,5])iron(x+i,y-16,4,16);
  r(x-2,y-9,5,5,gold);r(x,y-8,1,3,ink);
 }
 const L=mobile?44:Math.round(W*.21);
 for(let s of [-1,1]){
  let x=M+s*(mobile?35:49);
  banner(x,7);torch(M+s*(mobile?21:29),21);
  shelf(s<0?11:W-(mobile?45:L+7),mobile?7:14,mobile?34:L-4);
  if(!mobile){torch(s<0?L+15:W-L-15,24);plant(s<0?22:W-22,61);barrel(M+s*65,54)}
  for(let j of [H*.43,H*.79])torch(s<0?6:W-6,Math.floor(j));
 }
 iron(M-18,9,36,wall-7);iron(M-21,7,42,7);
 r(M-12,16,24,wall-16,'#200e0c');
 for(let j=17;j<wall-4;j+=7)for(let i of [-17,12])iron(M+i,j,6,8);
 iron(M-20,wall-4,40,7);
 for(let i=-8;i<=8;i+=4){r(M+i-2,wall-7,5,3,'#bc3911');fires.push([M+i,wall-10])}
 function table(x,y,w,h){
  block(x-w/2,y,w,h+6);
  r(x-w/2-2,y+5,w+4,h+6,'#12090888');
  for(let a of [x-w/2+2,x+w/2-8])wood(a,y+h-3,6,12);
  wood(x-w/2,y+4,w,h);
  for(let j=0;j<h;j+=5){
   wood(x-w/2,y+j,w,6);
   for(let i=0;i<6;i++)r(x-w/2+rand(w-9)+2,y+j+2,rand(6)+1,1,'#ac5729');
  }
  for(let i of [-w/2+2,w/2-5]){r(x+i,y+h,3,4,ink);r(x+i+1,y+h+1,1,1,gold)}
 }
 function paper(x,y,w,h){
  r(x-1,y,w+2,h+2,'#482417');r(x,y,w,h,'#f1c378');
  for(let i=2;i<h;i+=3)r(x+2,y+i,w-4-rand(3),1,'#af7140');
  for(let i of [0,h])r(x-1,y+i,w+2,1,ivory);
 }
 function gem(x,y){
  iron(x-6,y-3,13,6);
  for(let i=-4;i<=4;i++){
   let a=Math.abs(i);r(x+i,y-16+a*2,1,15-a*3,i<0?'#a4402b':'#ff8234');r(x+i,y-16+a*2,1,4,i<0?gold:ivory);
  }
  r(x,y-14,1,10,ivory);r(x-6,y-12,3,1,ivory);r(x-5,y-13,1,3,ivory);glow(c,x,y-9,18,.36);
 }
 function candle(x,y){r(x-3,y,7,2,ink);r(x-1,y-7,3,8,ivory);r(x,y-11,1,4,gold);glow(c,x,y-10,14,.55)}
 const desks=IDS.map((id,i)=>{
  let x=i===0?M:i%2?L:W-L,y=Math.round(H*(mobile?[.304,.54,.54,.83,.83]:[.41,.445,.445,.788,.788])[i]);
  let w=mobile?40:i?56:68;
  rug(x-w/2-7,y-28,w+14,i?61:68,i);
  if(!i){
   box(x-16,y-30,32,33,'#401a17',gold);
   for(let side of [-1,1]){
    let u=x+side*15;
    box(u-3,y-31,7,34,'#ab5718',gold);
    gem(u,y-21);box(u-4,y-6,9,8,'#b4611e',gold);
    for(let k=0;k<4;k++)r(u-1,y-17+4*k,3,1,gold);
   }
  }
  wood(x-10,y-21,20,25);box(x-8,y-19,16,21,'#781b10',gold);
  table(x,y+1,w,15);
  paper(x-7,y+4,14,9);
  let a=x-w/2+7,b=x+w/2-8;
  if(i===1||i===3){
   for(let j=0;j<9;j++)r(x+4+Math.floor(j*.65),y+6-j,2,j>4?3:1,ivory);
   r(x+4,y+5,4,4,ink);
  }
  if(i===4||!i)gem(b,y+10);
  else if(i===2){iron(b-6,y+3,12,9);r(b-1,y,3,13,gold)}
  else for(let j=0;j<3;j++)box(b-5+j%2,y+8-j*4,11,6,j===1?'#5b3830':'#ab3019','#ffc778');
  candle(a,y+9);if(!i)candle(a+5,y+6);
  return {id,x,y,w};
 });
 const centerY=Math.round(H*.63);
 if(!mobile){
  // Colunas de basalto, sentinela e gato junto ao braseiro.
  function pillar(x,y){
   block(x-9,y-6,18,8);
   for(let i=1;i<=4;i++){
    iron(x-7,y-8*i,14,9);
    r(x-4,y-8*i+2,2,6,'#726365');r(x+3,y-8*i+1,3,7,'#302830');
   }
   for(let j of [-35,-5]){iron(x-10,y+j,20,7);r(x-8,y+j+2,16,1,'#d49850')}
   for(let i of [-1,1,2]){
    let u=x+i*5,v=y+3-Math.abs(i)*2;
    r(u,v-4,2,6,'#f7c692');r(u-3,v-6,8,3,'#c84119');r(u-2,v-7,6,2,hot);r(u,v-7,2,2,ivory);glow(c,u,v-5,11,.42);
   }
  }
  for(let x of [21,W-21])pillar(x,H-55);
  const gap=Math.round((L+M)/2);
  function armor(x,y){
   block(x-10,y-4,20,6);iron(x-12,y-4,24,6);
   for(let s of [-1,1]){
    iron(x+s*5-3,y-15,7,12);iron(x+s*6-4,y-7,8,4);
    iron(x+s*9-4,y-26,9,9);r(x+s*9-3,y-24,6,1,gold);
   }
   iron(x-7,y-25,15,14);r(x,y-23,2,9,'#bca889');r(x-6,y-15,13,2,'#bf6a29');
   iron(x-7,y-37,15,14);r(x-5,y-32,11,3,ink);
   for(let i=-4;i<=4;i+=2)r(x+i,y-29,1,4,ink);
   r(x,y-36,1,8,gold);r(x-1,y-40,9,4,'#962918');r(x+5,y-39,5,7,'#d94a17');
   iron(x-14,y-20,4,19);r(x-17,y-20,10,2,gold);r(x-13,y-25,2,5,'#bf6427');
  }
  function cat(x,y){
   r(x-14,y-3,28,5,'#190e10');
   box(x-10,y-11,22,12,'#c55a22','#f99b42');
   for(let i=0;i<3;i++)r(x+i*4,y-10,2,4,'#78301d');
   for(let u of [x-12,x-4]){r(u,y-14,4,6,ink);r(u+1,y-13,2,5,hot)}
   box(x-13,y-10,14,10,'#ed8635','#ffc16b');
   for(let u of [x-11,x-5])r(u,y-6,3,1,ink);
   r(x-8,y-4,4,3,ivory);r(x,y-4,13,4,'#f99742');r(x,y-4,4,4,ivory);
   for(let i=0;i<2;i++){
    let u=x-14+i*5,v=y-20-i*7;
    r(u,v,4,1,ivory);r(u,v+4,4,1,ivory);
    for(let j=1;j<4;j++)r(u+3-j,v+j,1,1,ivory);
   }
  }
  if(M-L>116){armor(W-gap,centerY+15);cat(gap,centerY+10)}
  else{armor(W-22,wall+58);cat(23,wall+54)}
  rug(M-44,centerY-17,88,75);
  table(M,centerY,68,35);paper(M-22,centerY+5,44,25);
  for(let i=-18;i<18;i++){
   let j=Math.round(4*Math.sin(i*.3));r(M+i,centerY+15+j,1,5,'#907440');r(M+i,centerY+16+j,1,2,'#718780');
  }
  gem(M,centerY+17);candle(M-28,centerY+10);candle(M+27,centerY+26);
  for(let x of [12,W-39]){
   shelf(x,centerY-29,27);chest(x+13,centerY+18);plant(x+14,H-15);
  }
  for(let x of [L,W-L]){barrel(x-25,H-12);chest(x,H-12);barrel(x+25,H-12)}
 }else{
  table(M,202,40,15);paper(M-12,204,24,11);gem(M,212);
  for(let x of [17,W-17])plant(x,74)
 }
 const pot=mobile?M:M-35,py=H-17;
 block(pot-10,py-12,20,14);iron(pot-10,py-15,21,17);iron(pot-12,py-17,25,7);
 r(pot-9,py-15,19,3,hot);r(pot-4,py-16,6,2,gold);glow(c,pot,py-14,21,.45);
 for(let a of [-1,1]){r(pot+a*11-2,py-10,5,6,ink);r(pot+a*11-1,py-9,3,3,'#807069');r(pot+a*6,py,3,3,ink)}
 r(pot-7,py-9,2,5,'#918071');r(pot-5,py-4,4,1,'#918071');
 for(let i=0;i<4;i++)r(pot-6+rand(13),py-18-rand(8),2,2,gold);
 if(!mobile){barrel(M+29,py);plant(M+48,py);chest(M,py)}
 for(let [x,y] of fires)glow(c,x,y,32,.12);
 // Busca em grade. Cada ponto representa os pés do personagem.
 const key=(x,y)=>y*W+x;
 function clear(x,y){
  return x>=12&&x<=W-12&&y>=wall+12&&y<=H-11&&!blocks.some(b=>x>b.x-8&&x<b.x+b.w+8&&y>b.y&&y<b.y+b.h+6);
 }
 function route(p,to){
  const start=key(p.x,p.y),end=key(to.x,to.y),queue=[start],prev=new Map([[start,null]]);
  for(let i=0;i<queue.length&&!prev.has(end);i++){
   let k=queue[i],x=k%W,y=Math.floor(k/W);
   for(let n of [k-1,k+1,k-W,k+W])if(!prev.has(n)&&clear(n%W,Math.floor(n/W))){
    prev.set(n,k);queue.push(n);
   }
  }
  const path=[];
  if(prev.has(end))for(let n=end;n!==start;n=prev.get(n))path.push({x:n%W,y:Math.floor(n/W)});
  return path;
 }
 const people=desks.map((d,i)=>({...d,home:d,path:[],timer:5+i*2}));
 let previousData,previousSelection,frame,last=0,t=0,carry=0;
 function update(dt){
  const reserved=desks.filter(d=>!dataRef.current.agentes.some(a=>a.id===d.id&&a.status==='revisando'&&a.revisando_de&&a.revisando_de!==d.id));
  for(let p of people){
   let a=p.a=dataRef.current.agentes.find(a=>a.id===p.id);
   if(!a)continue;
   let dest=a.status==='revisando'&&desks.find(d=>d.id===a.revisando_de&&d.id!==a.id);
   p.target=dest?.id||'';
   let goal=p.home;
   if(dest&&p.cached===dataRef.current){goal=p.goal;reserved.push(goal)}
   else if(dest){
    const options=[];
    const outer=dest.x>M?1:-1;
    for(const dy of [10,43,-30,0])for(const side of [outer,-outer]){
     const x=dest.x+side*(dest.w/2+11),y=dest.y+dy;
     if(clear(x,y)&&reserved.every(q=>Math.abs(q.x-x)>=24||Math.abs(q.y-y)>=33))options.push({x,y});
    }
    for(const dy of [-34,-23])for(const dx of [-26,26,-12,12]){
     const x=dest.x+dx,y=dest.y+dy;
     if(clear(x,y)&&reserved.every(q=>Math.abs(q.x-x)>=24||Math.abs(q.y-y)>=33))options.push({x,y});
    }
    for(const dx of [-13,13,0]){
     const x=dest.x+dx,y=dest.y+60;
     if(clear(x,y)&&reserved.every(q=>Math.abs(q.x-x)>=24||Math.abs(q.y-y)>=33))options.push({x,y});
    }
    goal=options[0]||p.home;
    reserved.push(goal);p.cached=dataRef.current;p.goal=goal;
   }
   let state=a.status+goal.x+','+goal.y;
   if(state!==p.state){
    p.state=state;p.away=false;
    if(motionQuery.matches){p.x=goal.x;p.y=goal.y;p.path=[]}
    else p.path=route(p,goal);
   }
   if(active(a.status)&&!p.path.length&&(p.timer-=dt)<=0){
    p.away=!p.away;
    let stop={x:M,y:mobile?188:centerY-4};
    if(!mobile&&p.id!=='ceo')stop.x+=p.x<M?-22:22;
    p.path=route(p,p.away?stop:p.home);p.timer=p.away?1:a.status==='coordenando'?4:14;
   }
   for(let n=0;n<carry&&p.path.length;n++)Object.assign(p,p.path.pop());
   p.mode=p.path.length?'andando':dest&&goal!==p.home&&p.x===goal.x&&p.y===goal.y?'revisando':active(a.status)&&!p.away?'digitando':a.status==='aguardando'?'aguardando':'parado';
  }
 }
 function labels(list){
  const crowded=list.filter(p=>p.target).length>1;
  const f=mobile?(crowded?14:16):clamp(X*6,16,34),g=brush(ctx);
  ctx.textAlign='center';ctx.textBaseline='middle';
  let occupied=list.map(p=>[p.x*X-11*X,(p.y-33)*Y,22*X,33*Y]);
  const short={ceo:'Grok Bot',claude:'Claude',grok:'Grok',codex:'Codex',kimi:'Kimi'};
  function link(x,y,u,v){
   ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
   ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.stroke();ctx.restore();
  }
  function place(x,y,w,h){
   let best=null,score=Infinity;
   for(let i=0;i<ch/(f*.45)+2&&i*f*.55<=score&&y-h-i*f*.45>=0;i++)for(let dx of [0,-w*.55,w*.55,-w,w,-cw,cw]){
    let l=clamp(x-w/2+dx,2,cw-w-2),b=y-h-i*f*.45;
    if(b>=1&&!occupied.some(([a,c,u,v])=>a<l+w+4&&l<a+u+4&&c<b+h+3&&b<c+v)){
     let cost=Math.abs(l+w/2-x)+i*f*.55;
     if(cost<score){best=[l,b];score=cost}
    }
   }
   if(!best){
    for(let b=4;b<ch-h-3;b+=4)for(let l=4;l<cw-w-3;l+=6){
     if(occupied.some(([a,c,u,v])=>a<l+w+4&&l<a+u+4&&c<b+h+4&&b<c+v))continue;
     let cost=Math.abs(l+w/2-x)+Math.abs(b+h-y);
     if(cost<score){best=[l,b];score=cost}
    }
   }
   best??=[clamp(x-w/2,1,cw-w-1),Math.max(0,y-h)];
   occupied.push([...best,w,h]);return best;
  }
  for(let p of list){
   let name=short[p.id];
   ctx.font=f+'px '+fonts.family;
   let w=Math.ceil(ctx.measureText(name).width+14),h=f+7;
   let [x,y]=place(p.x*X,(p.y-(p.id==='kimi'?36:33))*Y,w,h);
   if(Math.abs(x+w/2-p.x*X)>5||p.y*Y-y-h>37*Y)link(x+w/2,y+h,p.x*X,(p.y-30)*Y);
   p.top=y;p.cx=x+w/2;
   g(x,y,w,h,'#0c0909eb');ctx.fillStyle=selectedRef.current===p.id?gold:'#fff4d7';ctx.fillText(name,x+w/2,y+f*.49);
   g(x+3,y+h-6,w-6,4,{livre:'#adbc87',trabalhando:hot,coordenando:gold,aguardando:'#ecc779',revisando:'#ff8660'}[p.a.status]);
  }
  for(let p of list){
   let msg=p.target?'Revisando '+short[p.target]:p.a.balao||p.a.tarefa;
   if(!msg)continue;
   ctx.font=f+'px '+fonts.family;
   let max=mobile?cw*.41:cw*(crowded?.21:.264),lines=[''];
   for(let word of msg.split(/\s+/)){
    let line=(lines.at(-1)+' '+word).trim();
    if(ctx.measureText(line).width>max&&lines.at(-1))lines.push(word);else lines[lines.length-1]=line;
   }
   if(lines.length>2){lines.length=2;lines[1]=lines[1].slice(0,-1)+'…'}
   let w=Math.ceil(Math.min(max,Math.max(...lines.map(l=>ctx.measureText(l).width)))+14),h=f*lines.length+6;
   const left=clamp(p.cx-w/2,4,cw-w-4),below=p.y*Y+9;
   const under=p.target&&below+h<ch-3&&!occupied.some(([a,b,u,v])=>a<left+w+5&&left<a+u+5&&b<below+h+5&&below<b+v+5);
   let [x,y]=under?[left,below]:place(p.cx,p.top-5,w,h);
   if(under)occupied.push([x,y,w,h]);
   if(y+h<p.top-6||p.cx<x||p.cx>x+w)link(clamp(p.cx,x+5,x+w-5),y+h,p.cx,p.top);
   g(x-2,y,w+4,h,ink);g(x,y-2,w,h+4,ink);g(x,y,w,h,'#ce8742');g(x+3,y+2,w-6,h-5,'#ffe0a4');
   let a=clamp(p.cx,x+5,x+w-5);
   for(let i=0;i<5;i++)g(a-5+i,under?y-i-1:y+h+i,10-2*i,1,'#da9b55');
   ctx.fillStyle='#311708';lines.forEach((l,i)=>ctx.fillText(l,x+w/2,y+2+f*(i+.5),w-10));
  }
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  if(last&&now-last<48)return;
  if(last&&pausedRef.current&&previousData===dataRef.current&&previousSelection===selectedRef.current)return;
  previousData=dataRef.current;previousSelection=selectedRef.current;
  let dt=pausedRef.current||!last?0:Math.min(.15,(now-last)/1000);last=now;t+=dt;
  carry=Math.round(t*44)-Math.round((t-dt)*44);
  update(dt);
  ctx.drawImage(layer,0,0,cw,ch);
  ctx.save();ctx.scale(X,Y);
  const g=brush(ctx);
  for(let [x,y] of fires){
   let h=Math.round((Math.abs(x-M)<11?14:9)+2*Math.sin(t*9+x));
   for(let i=0;i<h;i++){
    let w=Math.ceil(4*(1-i/h)),a=x+Math.round(Math.sin(t*12+x+i*.6));
    g(a-w,y-i,2*w,1,i<h*.7?hot:'#ef3912');if(i<h*.68)g(a-w+1,y-i,2*w-2,1,i<3?ivory:gold);
   }
   glow(ctx,x,y-4,h*2,.27);
  }
  const list=people.filter(p=>p.a).sort((a,b)=>a.y-b.y);
  for(let p of list){
   let walk=p.mode==='andando',phase=Math.floor(t*7)%2?1:-1;
   if(walk)g(p.x-10,p.y-2,20,4,'#12080988');
   hero(ctx,p.id,p.x,p.y,walk?phase:0,p.mode==='digitando'?phase:0,p.mode==='revisando'||p.away&&!walk);
   if(p.mode==='digitando'){
    for(let s of [-1,1]){
     let y=p.y+(s===phase?3:0);
     g(p.x+s*4-2,y-5,5,6,ink);g(p.x+s*4-1,y-4,3,4,'#ffd092');
    }
   }
  }
  ctx.restore();labels(list);
  hits.current=[...list.map(p=>({id:p.id,x:p.x*X,y:(p.y-13)*Y,w:12*X,h:17*Y})),...desks.map(d=>({id:d.id,x:d.x*X,y:(d.y+11)*Y,w:d.w*X/2,h:12*Y}))];
  canvas.dataset.scene=JSON.stringify(list.map(({id,x,y,mode,target})=>({id,x:x*X,y:y*Y,mode,target})));
 }
 frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame);
}


const $ = (id) => document.getElementById(id);
const root = $("root"), canvas = $("office"), detail = $("detail");
const fonts = { family: '"Fonte Guilda", monospace', mono: '"Fonte Guilda", monospace' };
const canvasRef = { current: canvas };
const dataRef = { current: null };
const selectedRef = { current: null };
const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
let manualPause=false;
const pausedRef={current:motionQuery.matches};
const detailRef = { current: detail };
const hits = { current: [] };
let stacked = false, cw = 0, ch = 0, mobile = false, stopScene = null;
let polling = false, rerun = false, pollTimer = 0, sequence = 0, lastData = "";
const STORAGE = "escritorio-ias-status-v1";
const IDS = ["ceo", "claude", "grok", "codex", "kimi"];

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}
function parseTime(v) {
  if (typeof v !== "string") return NaN;
  if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return Date.parse(v);
  const m = v.match(/^(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{1,2})[h:](\d{2})?/);
  if (!m) return NaN;
  return Date.parse(m[3]+"-"+m[2]+"-"+m[1]+"T"+m[4].padStart(2,"0")+":"+(m[5]||"00")+":00-03:00");
}
function normalize(d) {
  if (!d || !Array.isArray(d.agentes) || !Number.isFinite(parseTime(d.atualizado_em))) throw new Error("Dados inválidos");
  const str = (v) => typeof v === "string" ? v : "";
  const seen = new Set();
  const agentes = d.agentes.map(a => {
    if (!a || !IDS.includes(a.id) || seen.has(a.id) || !Object.hasOwn(LABELS,a.status)) throw new Error("Agente inválido");
    seen.add(a.id);
    return {id:a.id,nome:str(a.nome)||a.id,papel:str(a.papel),status:a.status,tarefa:str(a.tarefa),balao:str(a.balao),desde:str(a.desde),
      entregas:Array.isArray(a.entregas)?a.entregas.map(str):[],revisando_de:str(a.revisando_de)};
  });
  return {atualizado_em:d.atualizado_em,agentes,
    agora:Array.isArray(d.agora)?d.agora.filter(x=>x&&seen.has(x.quem)).map(x=>({quem:x.quem,texto:str(x.texto)})):[],
    entregas:Array.isArray(d.entregas)?d.entregas.filter(Boolean).map(x=>({quando:str(x.quando),texto:str(x.texto)})):[]};
}
const sheet = document.querySelector("dialog");
function setSelected(id) {
  selectedRef.current=id;
  renderPanel();
  if(stacked && id && !detail.hidden){
    sheet.append(detail);
    sheet.showModal();
  }else if(sheet.open)sheet.close();
}
sheet.addEventListener("cancel",e=>{e.preventDefault();setSelected(null);});
sheet.addEventListener("click",e=>{if(e.target===sheet)setSelected(null);});

function portrait(id){
  const face=el("canvas","portrait");
  face.width=face.height=128;
  face.setAttribute("aria-hidden","true");
  drawPortrait(face,id);
  return face;
}
function renderPanel() {
  const d=dataRef.current;
  if(!d)return;
  const focusId=document.activeElement?.dataset.agent;
  const nameOf=id=>d.agentes.find(a=>a.id===id)?.nome??id;
  const status=a=>LABELS[a.status]+(a.status==="revisando"&&a.revisando_de?" · "+nameOf(a.revisando_de):"");
  const sel=d.agentes.find(a=>a.id===selectedRef.current);
  detail.hidden=!sel;
  detail.replaceChildren();
  if(sel){
    const top=el("h2","","Personagem");
    const close=el("button","","Fechar");
    close.addEventListener("click",()=>setSelected(null));
    top.append(close);
    const body=el("div","bio"), who=el("div","who"), info=el("div");
    info.append(el("h3","",sel.nome),el("div","caption",sel.papel));
    who.append(portrait(sel.id),info);
    body.append(who,el("div","state "+sel.status,sel.status==="revisando"&&sel.revisando_de?"Revisando o trabalho de "+nameOf(sel.revisando_de):status(sel)),el("h4","","Tarefa"),el("p","",sel.tarefa||"Sem tarefa"));
    if(sel.desde)body.append(el("div","caption","Desde "+sel.desde));
    if(sel.balao)body.append(el("blockquote","","“"+sel.balao+"”"));
    body.append(el("h4","","Entregas"));
    for(const e of sel.entregas)body.append(el("p","entry",e));
    if(!sel.entregas.length)body.append(el("div","caption","Nenhuma entrega registrada."));
    detail.append(top,body);
  }else if(sheet.open)sheet.close();
  const team=$("team");team.replaceChildren();
  d.agentes.forEach(a=>{
    const b=el("button","member "+a.status);
    b.dataset.agent=a.id;
    b.setAttribute("aria-pressed",String(selectedRef.current===a.id));
    const info=el("span","info");
    info.append(el("span","member-name",a.nome),el("span","state",status(a)));
    const now=d.agora.find(x=>x.quem===a.id);
    info.append(el("span","member-task",now?.texto||a.tarefa));
    b.append(portrait(a.id),info);
    b.addEventListener("click",()=>setSelected(a.id));
    team.append(b);
  });
  const speaker=sel?.balao?sel:d.agentes.find(a=>a.balao);
  $("console").textContent=speaker?speaker.nome+": "+speaker.balao:"Selecione um personagem para ver a ficha.";
  const n=d.agentes.filter(a=>active(a.status)||a.status==="revisando").length;
  $("active-count").textContent=n+" de "+d.agentes.length+" ativos";
  const deliveries=$("deliveries");deliveries.replaceChildren();
  d.entregas.forEach(e=>{
    const row=el("div","delivery");
    if(e.quando)row.append(el("div","time",e.quando));
    row.append(el("div","delivery-text",e.texto));deliveries.append(row);
  });
  if(!d.entregas.length)deliveries.append(el("div","caption","Nenhuma entrega registrada."));
  const when=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(parseTime(d.atualizado_em)));
  $("recorded").textContent="Situação registrada em "+when+" (horário de Brasília). Consulta automática a cada 30 segundos.";
  if(focusId)team.querySelector('[data-agent="'+focusId+'"]')?.focus({preventScroll:true});
}
function renderTime(){
  const d=dataRef.current;if(!d)return;
  const mins=Math.max(0,Math.floor((Date.now()-parseTime(d.atualizado_em))/60000));
  let ago;
  if(mins<1)ago="atualizado agora";
  else if(mins<60)ago="atualizado há "+mins+" min";
  else if(mins<1440)ago="atualizado há "+Math.floor(mins/60)+" h";
  else ago="atualizado há "+Math.floor(mins/1440)+" d";
  $("updated").textContent=ago;
}
function restartScene(){
  stopScene?.();
  hits.current=[];
  stopScene=startScene();
}
function measure(){
  stacked=window.matchMedia("(max-width: 959px)").matches;
  detailRef.current=stacked?null:detail;
  const sync=$("sync");
  if(stacked && !sync.closest("h2"))$("active-count").after(sync);
  if(!stacked && sync.closest("h2"))$("pause").before(sync);
  if(!stacked && detail.parentNode===sheet){
    sheet.close();
    $("panel").append(detail);
  }
  const w=$("map").clientWidth,h=$("map").clientHeight;
  const mob=stacked && w<700;
  if(!dataRef.current||!w||!h)return;
  canvas.hidden=false;$("loading").hidden=true;
  if(stopScene&&w===cw&&h===ch&&mob===mobile)return;
  cw=w;ch=h;mobile=mob;
  restartScene();
}
function applyData(raw){
  const d=normalize(raw), serialized=JSON.stringify(d);
  if(serialized===lastData)return;
  if(!lastData&&!stacked)selectedRef.current=d.agentes[0]?.id??null;
  lastData=serialized;dataRef.current=d;
  if(selectedRef.current&&!d.agentes.some(a=>a.id===selectedRef.current))selectedRef.current=null;
  renderPanel();renderTime();measure();
}
function connection(state,message){
  $("sync").dataset.state=state;
  $("sync-state").textContent=state==="online"?"Conectado":state==="offline"?"Sem conexão":"Falha ao atualizar";
  const note=$("connection-note");
  note.hidden=!message;note.textContent=message||"";
}

const USAGE_KEY="sb_publishable_jECr2uAxOdUmm2QQRDlX0g_7I_gyTF-";
const USAGE_URL="https://ascgsuslggagznjaeurk.supabase.co/rest/v1/uso_ias?select=fonte,dados,atualizado_em";
const usageCards=[
  {id:"claude",name:"Claude",keys:["5h","semana","semana_fable"]},
  {id:"chatgpt",name:"ChatGPT / Codex",keys:["5h","semana"]},
  {id:"kimi",name:"Kimi",keys:["5h","mes","semana"]},
  {id:"grok_cli",name:"Grok",keys:["semana"]}
];
const usagePeriods={"5h":"5 h",semana:"semana",semana_fable:"Fable/sem.",mes:"mês"};
let usagePolling=false;
function usageDate(v){
  if(!v||typeof v!=="string")return "—";
  if(!/^\d{4}-\d{2}-\d{2}/.test(v))return /^(?:[a-z]{3} )?\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/i.test(v)?v:"—";
  const d=new Date(v);
  if(!Number.isFinite(d.getTime()))return "—";
  return new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d).replace(",","");
}
function renderUsage(rows,failed=false){
  const list=Array.isArray(rows)?rows:[];
  const pc=list.find(r=>r&&r.fonte==="pc");
  const bot=list.find(r=>r&&r.fonte==="grok_bot");
  const data=pc?.dados&&typeof pc.dados==="object"?pc.dados:{};
  const cli=data.grok_cli;
  const grok=Number.isFinite(cli?.uso_semana_pct)&&cli.percentual_limite_disponivel!==false?cli:bot?.dados;
  const fragment=document.createDocumentFragment();
  for(const c of usageCards){
    const d=(!failed&&(c.id==="grok_cli"?grok:data[c.id]))||{};
    const card=el("div","usage-card");card.dataset.usage=c.id;
    card.append(el("h3","",c.name));
    if(c.id==="grok_cli")card.title="Limite compartilhado entre Grok Bot e Grok CLI";
    const available=c.id==="chatgpt"||c.id==="grok_cli"||d.percentual_limite_disponivel===true;
    const valid=failed||!available?[]:c.keys.filter(k=>Number.isFinite(d["uso_"+k+"_pct"]));
    if(!valid.length)card.append(el("div","usage-empty","sem leitura"));
    for(const k of valid){
      const pct=Math.max(0,Math.min(100,d["uso_"+k+"_pct"]));
      const text=pct.toLocaleString("pt-BR")+"%";
      const row=el("div","usage-row"+(pct>80?" usage-high":""));
      const reset=d["reset_"+k];
      row.title=(k==="semana_fable"?"Claude — semana (Fable)":c.name+" — "+usagePeriods[k])+": "+text+(reset?" · reinicia em "+usageDate(reset):"");
      const track=el("span","usage-track"),fill=el("span","usage-fill");
      fill.style.width=pct+"%";track.append(fill);
      track.setAttribute("role","meter");
      track.setAttribute("aria-label",c.name+" — "+usagePeriods[k]);
      track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");
      track.setAttribute("aria-valuenow",String(pct));
      row.append(el("span","usage-window",usagePeriods[k]),track,el("b","usage-value",text));
      card.append(row);
    }
    fragment.append(card);
  }
  $("usage-grid").replaceChildren(fragment);
  const stamp=pc?.atualizado_em||bot?.atualizado_em;
  const time=$("usage-time");
  if(failed||!stamp)time.textContent="sem leitura";
  else{
    let label="Última leitura: "+usageDate(stamp);
    const ms=Date.parse(stamp);
    if(Number.isFinite(ms)&&Date.now()-ms>45*60*1000)label+=" (leitura antiga)";
    time.textContent=label;
    time.title="Horário de Brasília. A coleta ocorre a cada 15 minutos.";
  }
  $("usage").dataset.state=failed?"error":"ok";
}
async function refreshUsage(){
  if(usagePolling)return;
  usagePolling=true;
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),10000);
  try{
    const r=await fetch(USAGE_URL,{headers:{apikey:USAGE_KEY,Authorization:"Bearer "+USAGE_KEY},cache:"no-store",credentials:"omit",signal:ctrl.signal});
    if(!r.ok)throw new Error("HTTP "+r.status);
    const rows=await r.json();
    if(!Array.isArray(rows)||!rows.some(x=>x&&(x.fonte==="pc"||x.fonte==="grok_bot")))throw new Error("Sem leitura");
    renderUsage(rows);
  }catch(e){
    renderUsage([],true);
  }finally{
    clearTimeout(timer);usagePolling=false;
  }
}

async function poll(){
  refreshUsage();
  if(polling)return;
  polling=true;
  const ctrl=new AbortController();
  const timeout=setTimeout(()=>ctrl.abort(),12000);
  try{
    const url=new URL("./status.json",location.href);
    url.searchParams.set("t",Date.now()+"-"+(++sequence));
    const r=await fetch(url,{cache:"no-store",signal:ctrl.signal});
    if(!r.ok)throw new Error("HTTP "+r.status);
    const raw=await r.json();
    applyData(raw);
    try{localStorage.setItem(STORAGE,JSON.stringify(raw));}catch(e){}
    if(r.headers.get("X-Escritorio-Offline")==="1")connection("offline","Sem conexão. Mostrando a última situação salva.");
    else connection("online","");
  }catch(e){
    const offline=!navigator.onLine;
    connection(offline?"offline":"error",(offline?"Sem conexão.":"Não foi possível buscar a situação atual.")+(dataRef.current?" Mostrando a última situação salva. ":" ")+"Nova tentativa em até 30 segundos.");
    if(!dataRef.current)$("loading").textContent="Não foi possível carregar o escritório. Tente novamente com conexão.";
  }finally{
    clearTimeout(timeout);polling=false;renderTime();
  }
}
function schedule(){
  clearTimeout(pollTimer);
  pollTimer=setInterval(()=>poll(),30000);
}
function updatePause(){
  pausedRef.current=motionQuery.matches||manualPause;
  $("pause").disabled=motionQuery.matches;
  $("pause").firstElementChild.textContent=motionQuery.matches?"Estático":manualPause?"Retomar":"Pausar";
  $("pause").title=motionQuery.matches?"Movimento reduzido pelo sistema":manualPause?"Retomar animação":"Pausar animação";
  $("pause").setAttribute("aria-label",$("pause").title);
  $("pause").setAttribute("aria-pressed",String(pausedRef.current));
}
$("pause").addEventListener("click",()=>{manualPause=!manualPause;updatePause();});
$("refresh").addEventListener("click",()=>{poll();schedule();});
canvas.addEventListener("click",onClick);
let installEvent=null;
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();installEvent=e;$("install").hidden=false;
});
$("install").addEventListener("click",async()=>{
  if(!installEvent)return;
  const e=installEvent;installEvent=null;$("install").hidden=true;
  await e.prompt();await e.userChoice;
});
window.addEventListener("appinstalled",()=>{installEvent=null;$("install").hidden=true;});
window.addEventListener("online",()=>poll());
window.addEventListener("offline",()=>{renderUsage([],true);connection("offline","Sem conexão. Mostrando a última situação salva.");});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){poll();schedule();checkShell();}});
setInterval(renderTime,10000);

let registration=null, hadController=false, reloading=false;
function checkShell(){if(registration&&navigator.onLine)registration.update().catch(()=>{});}
if("serviceWorker" in navigator){
  hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(hadController&&!reloading){reloading=true;location.reload();}
    hadController=true;
  });
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(r=>{
      registration=r;
      setInterval(checkShell,5*60*1000);
    }).catch(()=>{});
  });
}
motionQuery.addEventListener("change",()=>{
  updatePause();
  if(stopScene)restartScene();
});
updatePause();
measure();
document.fonts.load('20px "Fonte Guilda"').then(()=>{
  if(stopScene)restartScene();
});
try{
  const saved=localStorage.getItem(STORAGE);
  if(saved)applyData(JSON.parse(saved));
}catch(e){}
new ResizeObserver(measure).observe($("map"));
window.addEventListener("resize",measure);
poll();schedule();

})();
