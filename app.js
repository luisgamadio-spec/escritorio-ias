"use strict";
(() => {
const LABELS = {coordenando:'Coordenando',trabalhando:'Trabalhando',aguardando:'Aguardando',livre:'Livre',revisando:'Revisando'};
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const active = s => s==='trabalhando'||s==='coordenando';

const corp2People = {
  ceo:['AT','#c17a49','#d39b76','#302722'],
  claude:['CL','#985342','#f0bb94','#733e2d'],
  grok:['GR','#526d78','#a86e4f','#201e21'],
  codex:['CX','#4b5980','#e7ad87','#443327'],
  kimi:['KI','#537669','#efbf99','#201e24']
};

function drawPortrait(targetCanvas,id){
  const c=targetCanvas.getContext('2d');
  const [initials,color]=corp2People[id] || ['IA','#666'];
  c.save();
  c.scale(targetCanvas.width/128,targetCanvas.height/128);
  const g=c.createLinearGradient(0,0,110,128);
  g.addColorStop(0,color); g.addColorStop(1,'#191a1c');
  c.fillStyle=g; c.fillRect(0,0,128,128);
  c.strokeStyle='#ffffff30'; c.lineWidth=2;
  c.beginPath(); c.arc(64,64,54,0,2*Math.PI); c.stroke();
  c.fillStyle='#fff'; c.font='600 47px Inter, Arial, sans-serif';
  c.textAlign='center'; c.fillText(initials,64,81);
  c.restore();
}

function startScene2D(reason){
  const map=$('map'), layer=document.createElement('canvas');
  const oldStyle=canvas.style.cssText;
  canvas.style.opacity='0'; canvas.style.pointerEvents='none';
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:auto';
  layer.setAttribute('role','img');
  layer.setAttribute('aria-label','Planta do escritório. '+reason);
  layer.title=reason;
  map.append(layer);
  const c=layer.getContext('2d');
  const font='px Inter, "IBM Plex Sans", Arial, sans-serif';
  function gradient(x,y,u,v,a,b){
    const g=c.createLinearGradient(x,y,u,v);
    g.addColorStop(0,a); g.addColorStop(1,b); return g;
  }
  function box(x,y,w,h,fill,r=0,stroke){
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.fillStyle=fill; c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
  }
  function oval(x,y,w,h,color){
    c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fillStyle=color;c.fill();
  }
  function line(x,y,u,v,color,width=1){
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function local(x,y,s,paint){
    c.save();c.translate(x,y);c.scale(s,s);paint();c.restore();
  }
  function shadow(x,y,w,h){
    c.save(); c.translate(x,y); c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');
    oval(0,0,1,1,g);c.restore();
  }
  function plant(x,y,s=1){
    local(x,y,s,()=>{
      shadow(6,11,36,21);
      box(-13,0,26,16,'#717371',5);
      oval(0,0,14,10,'#b1ab9c');oval(0,0,12,8,'#382c25');
      c.scale(1,.83);
      for(let i=0;i<17;i++){
        c.rotate(2.4);
        const h=32-i*1.2;
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-12,-h*.65,0,-h);
        c.quadraticCurveTo(11,-h*.55,0,0);
        c.fillStyle=gradient(0,0,4,-h,'#142922',i%2?'#709077':'#476856');c.fill();
        line(0,0,0,-h*.85,'#aecf922e');
      }
    });
  }
  function chair(x,y,s=1){
    local(x,y,s,()=>{
      shadow(4,8,40,26);
      box(-24,-15,48,37,'#111316',10,'#56585a');
      box(-20,-13,40,29,'#404246',8);
      for(const k of [-1,1])box(k*24-3,-13,6,25,'#222429',3,'#636568');
      box(-23,9,46,16,gradient(0,9,0,25,'#494c51','#202125'),6,'#101113');
    });
  }
  function person(id,x,y,standing,typing){
    const [,coat,skin,hair]=corp2People[id];
    local(x,y,1,()=>{
      if(standing){
        shadow(3,40,27,12);
        for(const k of [-1,1])box(k*8-6,12,12,31,'#17191c',5);
      }
      for(const k of [-1,1]){
        const end=typing?-28:5;
        line(k*15,1,k*22,end,coat,11);
        oval(k*22,end,5,5,skin);
      }
      box(-20,-8,40,29,gradient(0,-9,0,22,coat,'#21252b'),12);
      oval(0,-4,12,9,'#e8e2d8');
      oval(0,-12,15,16,skin);
      oval(0,-9,15,14,hair);
      oval(-3,-15,12,10,gradient(0,-26,0,-8,'#ffffff32','#fff0'));
      if(id==='kimi')oval(0,4,9,8,hair);
      if(id==='claude')for(let i=-2;i<=2;i++)oval(i*6,-20+Math.abs(i)*2,5,6,hair);
      if(id==='ceo')oval(11,-8,3,8,'#928278');
    });
  }
  function screen(x,y,on){
    box(x-12,y+4,24,6,'#313237',2);
    box(x-3,y-5,6,12,'#15171a');
    box(x-31,y-30,62,33,'#101113',3,'#626569');
    box(x-28,y-27,56,26,gradient(0,y-27,0,y,'#253440','#415361'));
    box(x-25,y-24,9,20,'#19242c');
    for(let j=0;j<5;j++){
      box(x-13,y-23+j*4,[24,33,16,29,19][j],1.7,j===1&&on?'#ed965f':'#a3c4d6');
    }
  }
  function desk(x,y,a,occupied){
    local(x,y,1,()=>{
      shadow(6,-11,116,62);
      for(const dx of [-76,68])box(dx,-36,8,46,'#191b1f',2);
      box(-86,-67,172,57,'#6d5140',5);
      box(-86,-72,172,56,gradient(-70,-72,50,-16,'#bca28b','#887362'),4,'#d1baa1');
      for(let j=0;j<14;j++)line(-84,-70+j*4,84,-70+j*4,'#503b281c');
      box(-51,-56,102,37,'#38393a',4);
      screen(0,-58,active(a.status));
      box(-26,-38,52,14,'#17191c',2);
      for(let j=0;j<3;j++)for(let i=0;i<13;i++)box(-24+i*3.8,-36+j*3.7,3,2.5,'#737478');
      oval(38,-31,5,7,'#aaa9a3');
      box(56,-50,20,26,'#d7d1c2',1);box(58,-52,19,24,'#383e43',1);
      line(62,-47,72,-47,'#d98a55',2);
      if(a.id==='ceo'||a.id==='kimi')plant(-67,-50,.53);
      else{
        oval(-66,-37,10,7,'#0004');oval(-66,-41,8,7,'#ddd6ca');oval(-66,-42,6,5,'#51382b');
      }
      chair(0,2);
      if(occupied){
        person(a.id,0,0,false,active(a.status));
        box(-22,12,44,15,'#292b2e',6,'#686a6d');
      }
    });
  }
  function meeting(x,y,w,h){
    local(x,y,1,()=>{
      box(0,0,w,h,'#283035',3,'#70818a');
      box(9,9,w-18,h-18,'#343a3d',2,'#4a5255');
      local(w/2,h/2,Math.min(w/240,h/169),()=>{
        shadow(0,9,122,75);
        for(const k of [-58,0,58]){
          local(k,-42,-.82,()=>chair(0,0));
          chair(k,41,.82);
        }
        box(-92,-37,184,78,'#664c3c',32);
        box(-92,-43,184,77,gradient(-60,-40,60,40,'#c1a78d','#896952'),32,'#e1c7ab');
        for(const i of [-1,1]){
          box(52*i-10,-16,20,26,'#ebe4d9',2);
          line(52*i-6,-10,52*i+6,-10,'#646464',2);
        }
        plant(0,-7,.62);
      });
      for(let i=0;i<3;i++){
        const u=i*w/3;
        box(u,h-48,w/3,48,gradient(u,h-48,u+45,h,'#bbebff33','#abe5ff08'),0,'#afdcf955');
        line(u,h-48,u,h,'#151a1c',3);
      }
      for(const u of [w*.17,w*.83]){
        line(u,h-44,u-24,h-5,'#d9f3ff12',8);
        line(u+9,h-44,u-15,h-5,'#d9f3ff22',2);
      }
      line(0,h-48,w,h-48,'#cce8edaa',2);
      box(w-8,0,8,h,'#bce7f733',1,'#95b1b6');
    });
  }
  function lounge(x,y,s){
    local(x,y,s,()=>{
      shadow(0,7,120,85);
      box(-97,-61,194,130,'#494641',6,'#635d54');
      box(-90,-54,180,116,'#393836',4,'#777067');
      box(-80,-62,160,55,'#685345',10);
      for(let i=-1;i<=1;i++)box(i*46-22,-49,44,39,'#af8e71',7,'#c7a586');
      for(const k of [-1,1])local(k*52,-39,1,()=>{
        c.rotate(k*.24);box(-12,-12,24,23,k===1?'#82462d':'#514c47',5,'#c49a74');
      });
      box(-79,-66,158,17,'#99785b',8,'#c2a587');
      for(const i of [-1,1])box(i*74-7,-57,14,48,'#b39477',5);
      shadow(1,36,56,27);oval(0,27,39,23,'#141517');oval(0,22,39,23,'#77736d');
      plant(-8,14,.48);box(7,14,15,19,'#d9c9b3',2);
      plant(90,49,.85);
    });
  }
  let previous='',regions=[];
  function paint(){
    const W=map.clientWidth,H=map.clientHeight;
    const agents=IDS.map(id=>dataRef.current?.agentes.find(a=>a.id===id)).filter(Boolean);
    const selected=selectedRef.current;
    const dpr=Math.min(2,devicePixelRatio);
    const key=JSON.stringify([W,H,dpr,agents,selected]);
    if(!W||!H||key===previous)return;
    previous=key;
    layer.width=Math.round(W*dpr); layer.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';
    box(0,0,W,H,'#151619');
    const wide=W/H>1.57, narrow=W/H<.88;
    const cols=wide?4:narrow?2:3, rows=wide?2:3;
    const s=Math.min(W/(cols*232+32),H/(rows*198+(narrow?189:48)));
    const w=W/s,h=H/s,dx=(w-32)/cols,dy=(h-(narrow?189:48))/rows;
    const top=narrow?174:36;
    c.save();c.scale(s,s);
    box(7,19,w-14,h-26,gradient(0,0,w,h,'#414347','#222529'),4,'#55595e');
    for(let x=11;x<w-8;x+=61)line(x,22,x,h-9,'#11131750');
    for(let y=25;y<h-8;y+=48)line(9,y,w-9,y,'#11131750');
    box(7,5,w-14,33,'#1c1e21',2,'#606264');
    for(let i=12;i<w-20;i+=72){
      box(i,9,Math.min(w-i-10,68),24,gradient(0,9,0,33,'#38454d','#81909a'));
    }
    line(10,37,w-10,37,'#d98a55',2);
    box(9,38,w-18,38,gradient(0,38,0,76,'#f9974830','#ff9e4500'));
    const center=i=>16+dx*(i+.5);
    const row=j=>top+dy*(j+.54);
    let slots;
    if(wide){
      meeting(19,49,dx-10,dy-17);
      lounge(center(0),row(1),Math.min(dx/232,dy/165));
      slots=[[1,0],[2,0],[3,0],[1,1],[2,1]];
    }else if(narrow){
      meeting(19,44,dx*1.25,128);
      lounge(center(1)+dx*.12,110,.76);
      slots=[[0,0],[1,0],[0,1],[1,1],[0,2]];
    }else{
      meeting(19,48,dx*1.65,dy-14);
      lounge(center(2)-dx*.1,row(0),Math.min(dx/215,dy/165));
      slots=[[0,1],[1,1],[2,1],[0,2],[1,2]];
    }
    const last=center(cols-1),bottom=row(rows-1);
    for(const k of [-1,1]){
      const y=bottom-11+k*48;
      box(last-80,y-3,160,6,'#161719',3);
      line(last-76,y,last+76,y,'#edaa76',1.5);
    }
    box(last-90,bottom-48,180,74,'#171a1b',6,'#696a66');
    for(let i=-2;i<=2;i++)plant(last+i*34,bottom-12+(i%2)*9,1.19);
    plant(32,h-39,.83);if(!narrow)plant(w-32,68,.8);
    const positions=Object.fromEntries(IDS.map((id,i)=>[id,slots[i].map((n,j)=>j?row(n):center(n))]));
    const visitors={};
    const scene=agents.map(a=>{
      const target=a.status==='revisando'&&a.revisando_de!==a.id&&agents.some(b=>b.id===a.revisando_de)?a.revisando_de:'';
      let [x,y]=positions[target||a.id];
      if(target){
        const index=visitors[target]||0;
        visitors[target]=index+1;
        x+=[67,-67,86,-86][index]; y+=index<2?0:-56;
      }
      return {id:a.id,x:x*s,y:y*s,target,mode:target?'revisando':active(a.status)?'digitando':a.status==='aguardando'?'aguardando':'parado'};
    });
    for(const [i,a] of agents.entries()){
      const [x,y]=positions[a.id];
      if(selected===a.id)box(x-104,y-95,208,180,'#e8783a0e',13,'#d98a5588');
      desk(x,y,a,!scene[i].target);
    }
    for(const p of scene)if(p.target){
      const x=p.x/s,y=p.y/s;
      person(p.id,x,y,true,false);
      const [letters,color]=corp2People[p.id];
      const radius=clamp(12/s,10,14);
      oval(x,y-38,radius+1,radius+1,'#eef0f1');
      oval(x,y-38,radius,radius,color);
      c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#fff';c.font='600 '+radius+font;
      c.fillText(letters,x,y-38);
    }
    c.restore();
    regions=scene.map(p=>({...p,w:29*s,h:(p.target?52:29)*s}));
    for(const [i,a] of agents.entries()){
      const [x,y]=positions[a.id].map(n=>n*s);
      const target=scene[i].target;
      const status=LABELS[a.status]+(target?' · '+agents.find(b=>b.id===target).nome.split(' (')[0]:'');
      const size=clamp(14*s,11,21), l=Math.min(dx*s-10,size*12),t=size*2.95;
      const cy=Math.min(y+59*s,y+dy*s*.44-t/2);
      const accent=selected===a.id?'#e8783a':'#ffffff24';
      box(x-l/2,cy-t/2,l,t,'#161719fa',6,accent);
      const [letters,color]=corp2People[a.id];
      const left=x-l/2+size*1.55;
      oval(left,cy,size,color);
      c.textAlign='center';c.textBaseline='middle';
      c.font='600 '+size*.82+font;c.fillStyle='#fff';c.fillText(letters,left,cy);
      c.textAlign='left';c.font='600 '+size+font;c.fillStyle='#eef0f1';
      c.fillText(a.nome,left+size*1.5,cy-size*.52,l-size*3.55);
      c.font='500 '+Math.max(10,size*.86)+font;
      c.fillStyle=active(a.status)||target?'#efa36f':'#bdc1c6';
      c.fillText(status,left+size*1.5,cy+size*.61,l-size*3.55);
      regions.unshift({id:a.id,x,y:cy,w:l/2,h:t/2});
      regions.push({id:a.id,x,y:y-35*s,w:87*s,h:52*s});
    }
    hits.current=regions;
    canvas.dataset.renderer='2d';canvas.dataset.scene=JSON.stringify(scene);
  }
  function hit(e){
    const r=layer.getBoundingClientRect();
    return regions.find(p=>Math.abs(e.clientX-r.left-p.x)<=p.w&&Math.abs(e.clientY-r.top-p.y)<=p.h);
  }
  layer.onclick=e=>{const p=hit(e);if(p)setSelected(p.id);};
  layer.onpointermove=e=>{layer.style.cursor=hit(e)?'pointer':'default';};
  const resize=new ResizeObserver(paint);
  resize.observe(map);
  const changes=new MutationObserver(paint);
  changes.observe($('team')||root,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
  paint();
  return ()=>{
    changes.disconnect();resize.disconnect();layer.remove();
    canvas.style.cssText=oldStyle;hits.current=[];
    delete canvas.dataset.renderer;delete canvas.dataset.scene;
  };
}

let viewChoice='auto';
let sceneApi=null;
const SHORT3={ceo:'Atlas',claude:'Claude',grok:'Grok',codex:'Codex',kimi:'Kimi'};
const STATUS_TONE={coordenando:'#e8783a',trabalhando:'#e8783a',aguardando:'#d98a55',livre:'#8ea07a',revisando:'#ee4b57'};
const onClick=e=>{
 const box=$('map').getBoundingClientRect();
 const x=e.clientX-box.left,y=e.clientY-box.top;
 const hit=hits.current.find(r=>Math.abs(x-r.x)<=r.w&&Math.abs(y-r.y)<=r.h);
 if(hit)setSelected(hit.id);
};
function setViewChoice(choice){
 viewChoice=choice==='2d'?'2d':'auto';
 restartScene();
}
function resizeScene(){
 sceneApi?.resize?.();
}
function hideOfficeCanvas(){
 canvas.style.opacity='0';
 canvas.style.pointerEvents='none';
 canvas.style.position='absolute';
 canvas.style.inset='0';
}
function startScene(){
 hideOfficeCanvas();
 let alive=true,inner=null;
 const use2d=reason=>{
  if(!alive)return;
  inner=startScene2D(reason);
  sceneApi=null;
 };
 if(viewChoice==='2d'){use2d('Visualização 2D selecionada.');return ()=>{alive=false;inner?.();inner=null}}
 if(motionQuery.matches){use2d('Movimento reduzido: vista estática do escritório.');return ()=>{alive=false;inner?.();inner=null}}
 const boot=async()=>{
  let THREE;
  try{
   THREE=await import(new URL('./vendor/three.module.min.js',location.href).href);
  }catch(e){
   use2d('Não foi possível carregar o motor 3D.');
   return;
  }
  if(!alive)return;
  try{
   inner=bootOffice3D(THREE,()=>{
    if(!alive)return;
    inner?.();
    inner=startScene2D('O contexto WebGL foi perdido.');
    sceneApi=null;
   });
  }catch(e){
   use2d('Falha ao iniciar a cena 3D.');
  }
 };
 boot();
 return ()=>{
  alive=false;
  inner?.();
  inner=null;
  sceneApi=null;
 };
}
function layoutKind(w,h){
 const a=w/Math.max(h,1);
 if(mobile||a<0.92)return 'tall';
 if(a<1.42)return 'square';
 return 'wide';
}
function tunePlan(plan,aspect){
 const next={
  ...plan,
  meet:{...plan.meet},
  coffee:{...plan.coffee},
  table:{...plan.table},
  posts:plan.posts.map(p=>({...p})),
  rugs:plan.rugs.map(r=>({...r})),
  sofas:plan.sofas.map(s=>({...s})),
  plants:plan.plants.map(p=>p.slice()),
  stroll:plan.stroll.map(s=>({...s}))
 };
 if(plan.kind==='tall')return next;
 const target=Math.min(3.4,aspect);
 let bestFD=plan.FD,bestFW=plan.FW,bestScore=-1;
 const fd0=plan.FD,fw0=plan.FW;
 for(let fd=fd0*0.94;fd<=fd0*1.22+0.01;fd+=0.2){
  for(let fw=fw0*0.96;fw<=fw0*(target>2.65?1.32:1.08)+0.01;fw+=0.2){
   const score=viewFill(fw,fd,plan.yaw,plan.pitch,plan.kind,target);
   if(score>bestScore+0.002){bestScore=score;bestFD=fd;bestFW=fw}
  }
 }
 const kz=bestFD/plan.FD,kx=bestFW/plan.FW;
 next.FD=bestFD;next.FW=bestFW;
 const sz=z=>{return z*kz};
 const sx=x=>{return x*kx};
 next.meet.x=sx(next.meet.x);next.meet.z=sz(next.meet.z);
 next.coffee.x=sx(next.coffee.x);next.coffee.z=sz(next.coffee.z);
 next.table.x=sx(next.table.x);next.table.z=sz(next.table.z);
 for(const p of next.posts){p.x=sx(p.x);p.z=sz(p.z)}
 for(const r of next.rugs){r.x=sx(r.x);r.z=sz(r.z);r.w*=kx;r.d*=kz}
 for(const s of next.sofas){s.x=sx(s.x);s.z=sz(s.z)}
 for(const p of next.plants){p[0]=sx(p[0]);p[1]=sz(p[1])}
 for(const s of next.stroll){s.x=sx(s.x);s.z=sz(s.z)}
 return next;
}
function angleRange(kind){
 if(kind==='tall')return {yaw:[0,0.26],pitch:[0.68,0.98]};
 if(kind==='square')return {yaw:[0.22,0.58],pitch:[0.64,0.86]};
 return {yaw:[0.06,0.62],pitch:[0.52,0.74]};
}
function projectBox(FW,FD,yaw,pitch){
 const R=32;
 const px=Math.sin(yaw)*Math.cos(pitch)*R, py=Math.sin(pitch)*R, pz=Math.cos(yaw)*Math.cos(pitch)*R;
 let fx=-px,fy=0.7-py,fz=-pz;
 const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
 let xx=fz,xy=0,xz=-fx;
 const xl=Math.hypot(xx,xy,xz)||1;xx/=xl;xz/=xl;
 const yx=fy*xz-fz*xy, yy=fz*xx-fx*xz, yz=fx*xy-fy*xx;
 const hx=FW/2+0.58,hz=FD/2+0.58;
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 for(const x of [-hx,hx])for(const y of [-0.48,2.85])for(const z of [-hz,hz]){
  const rx=x-px,ry=y-py,rz=z-pz;
  const vx=rx*xx+ry*xy+rz*xz;
  const vy=rx*yx+ry*yy+rz*yz;
  if(vx<minX)minX=vx;if(vx>maxX)maxX=vx;
  if(vy<minY)minY=vy;if(vy>maxY)maxY=vy;
 }
 return {minX,maxX,minY,maxY,aspect:(maxX-minX)/Math.max(1e-4,maxY-minY)};
}
function fitAngles(FW,FD,kind,aspect,yaw0,pitch0){
 const range=angleRange(kind);
 let best=null;
 for(let yaw=range.yaw[0];yaw<=range.yaw[1]+1e-6;yaw+=0.02){
  for(let pitch=range.pitch[0];pitch<=range.pitch[1]+1e-6;pitch+=0.02){
   const box=projectBox(FW,FD,yaw,pitch);
   const err=Math.abs(box.aspect-aspect);
   const pleasant=Math.abs(yaw-yaw0)*0.35+Math.max(0,pitch-pitch0)*0.9;
   const score=err*3.2+pleasant*0.02;
   if(!best||score<best.score)best={yaw,pitch,score,aspect:box.aspect};
  }
 }
 return best;
}
function viewFill(FW,FD,yaw0,pitch0,kind,aspect){
 const fit=fitAngles(FW,FD,kind,aspect,yaw0,pitch0);
 const box=projectBox(FW,FD,fit.yaw,fit.pitch);
 if(box.aspect>=aspect)return aspect/box.aspect;
 return box.aspect/aspect;
}
function floorPlan(kind){
 if(kind==='tall')return {
  kind,FW:11.5,FD:18.2,yaw:0.06,pitch:0.8,
  meet:{x:2.15,z:-3.02,w:5.45,d:3.15},
  coffee:{x:2.65,z:-7.7},
  posts:[
   {id:'ceo',x:-3.05,z:-5.95,face:Math.PI/2,w:2.15,d:0.94,ceo:true},
   {id:'claude',x:-3.3,z:1.15,face:Math.PI/2,w:1.7,d:0.82},
   {id:'grok',x:3.3,z:1.15,face:-Math.PI/2,w:1.7,d:0.82},
   {id:'codex',x:-3.3,z:4.35,face:Math.PI/2,w:1.7,d:0.82},
   {id:'kimi',x:3.3,z:4.35,face:-Math.PI/2,w:1.7,d:0.82}
  ],
  rugs:[
   {mat:'ceo',x:-3.05,z:-5.55,w:3.2,d:2.45},
   {mat:'meet',x:2.15,z:-3.02,w:5.1,d:2.85},
   {mat:'left',x:-3.3,z:2.75,w:2.65,d:5.5},
   {mat:'right',x:3.3,z:2.75,w:2.65,d:5.5},
   {mat:'lounge',x:0,z:7.05,w:4.3,d:2.55}
  ],
  sofas:[{x:-1.12,z:7.35,rot:0.08,alt:false},{x:1.18,z:6.6,rot:Math.PI-0.08,alt:true}],
  table:{x:0.04,z:6.95},
  plants:[[-4.8,-8.0,0.58,0.58],[4.85,8.05,0.58,0.58],[-4.85,8.0,0.52,0.52],[0,0.2,0.36,1.45]],
  stroll:[{x:0,z:2.7},{x:-1.2,z:5.7},{x:1.25,z:5.6},{x:0.1,z:-0.2}]
 };
 if(kind==='square')return {
  kind,FW:15.8,FD:21.2,yaw:0.36,pitch:0.74,
  meet:{x:2.15,z:-6.55,w:5.35,d:3.35},
  coffee:{x:5.55,z:-8.55},
  posts:[
   {id:'ceo',x:-4.55,z:-7.45,face:Math.PI/2,w:2.25,d:0.98,ceo:true},
   {id:'claude',x:-5.15,z:-1.15,face:Math.PI/2,w:1.78,d:0.86},
   {id:'codex',x:-5.15,z:2.55,face:Math.PI/2,w:1.78,d:0.86},
   {id:'grok',x:5.15,z:-0.75,face:-Math.PI/2,w:1.78,d:0.86},
   {id:'kimi',x:5.15,z:2.85,face:-Math.PI/2,w:1.78,d:0.86}
  ],
  rugs:[
   {mat:'ceo',x:-4.55,z:-7.05,w:3.3,d:2.6},
   {mat:'meet',x:2.15,z:-6.55,w:5.0,d:3.05},
   {mat:'left',x:-5.15,z:0.7,w:2.8,d:6.0},
   {mat:'right',x:5.15,z:1.05,w:2.8,d:5.9},
   {mat:'lounge',x:0.05,z:7.55,w:4.5,d:2.8}
  ],
  sofas:[{x:-1.05,z:7.9,rot:0.1,alt:false},{x:1.15,z:7.05,rot:Math.PI-0.08,alt:true}],
  table:{x:0.05,z:7.45},
  plants:[[-2.35,0.55,0.38,2.0],[2.45,0.75,0.38,1.9],[-6.85,-8.85,0.62,0.62],[6.9,8.85,0.62,0.62],[-6.85,8.8,0.52,0.52]],
  stroll:[{x:0.05,z:1.4},{x:-1.6,z:4.8},{x:1.7,z:4.7},{x:0.1,z:-2.6}]
 };
 return {
  kind:'wide',FW:22.2,FD:13.5,yaw:0.58,pitch:0.54,
  meet:{x:1.45,z:-3.8,w:5.8,d:3.55},
  coffee:{x:7.9,z:-5.15},
  posts:[
   {id:'ceo',x:-4.22,z:-4.05,face:Math.PI/2,w:2.4,d:1.02,ceo:true},
   {id:'claude',x:-7.5,z:0.15,face:Math.PI/2,w:1.85,d:0.9},
   {id:'codex',x:-7.5,z:3.15,face:Math.PI/2,w:1.85,d:0.9},
   {id:'grok',x:7.5,z:-0.2,face:-Math.PI/2,w:1.85,d:0.9},
   {id:'kimi',x:7.5,z:2.95,face:-Math.PI/2,w:1.85,d:0.9}
  ],
  rugs:[
   {mat:'ceo',x:-4.22,z:-3.65,w:3.6,d:2.8},
   {mat:'meet',x:1.45,z:-3.8,w:5.45,d:3.25},
   {mat:'left',x:-7.5,z:1.65,w:3.05,d:5.5},
   {mat:'right',x:7.5,z:1.4,w:3.05,d:5.4},
   {mat:'lounge',x:0.1,z:4.25,w:4.8,d:3.0}
  ],
  sofas:[{x:-0.95,z:4.6,rot:0.14,alt:false},{x:1.2,z:3.7,rot:Math.PI-0.1,alt:true}],
  table:{x:0.12,z:4.15},
  plants:[[-3.2,0.45,0.42,2.3],[3.45,0.7,0.42,2.15],[-9.7,-5.45,0.7,0.7],[9.75,5.5,0.7,0.7],[-9.7,5.45,0.56,0.56]],
  stroll:[{x:0.1,z:1.5},{x:-2.1,z:2.0},{x:2.2,z:1.8},{x:0.2,z:-1.15}]
 };
}

function bootOffice3D(THREE,onLost){
 const map=$('map');
 const bootW=map.clientWidth||cw||960,bootH=map.clientHeight||ch||720;
 const KIND=layoutKind(bootW,bootH);
 const PLAN=tunePlan(floorPlan(KIND),bootW/Math.max(bootH,1));
 const FW=PLAN.FW,FD=PLAN.FD;
 const AV=KIND==='tall'?1.32:1.4;
 const gl=document.createElement('canvas');
 gl.className='office-3d';
 gl.setAttribute('aria-hidden','true');
 gl.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;image-rendering:auto;cursor:grab';
 const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:!mobile,alpha:false,powerPreference:'high-performance'});
 map.appendChild(gl);
 const overlay=document.createElement('div');
 overlay.className='office-tags';
 overlay.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2';
 map.appendChild(overlay);
 const style=document.createElement('style');
 style.textContent=[
  '#map .ia-tag{all:unset;position:absolute;pointer-events:auto;transform:translate(-50%,-100%);box-sizing:border-box;display:flex;align-items:center;gap:6px;max-width:calc(100% - 10px);padding:4px 8px 4px 7px;border:1px solid rgba(255,255,255,.12);border-radius:999px;background:rgba(16,16,18,.94);color:#eef0f1;font:600 11px/1 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 8px 18px rgba(0,0,0,.32);white-space:nowrap}',
  '#map .ia-tag i{width:7px;height:7px;border-radius:50%;flex:none;background:#8ea07a}',
  '#map .ia-tag b{font:600 11px/1 "IBM Plex Sans",system-ui,sans-serif;color:#eef0f1}',
  '#map .ia-tag span{color:#b7babf;font:500 10px/1 "IBM Plex Sans",system-ui,sans-serif}',
  '#map .ia-tag[aria-pressed=true]{border-color:#e8783a}',
  '#map .ia-tag.reviewer{border-color:#e88288aa;background:#291c20}',
  '#map .ia-tag em{display:none}',
  '@media(max-width:700px){#map .ia-tag{padding:3px 7px 3px 6px;gap:5px}#map .ia-tag b,#map .ia-tag span{font-size:10px}}'
 ].join('');
 map.appendChild(style);
 canvas.dataset.renderer='3d';
 hideOfficeCanvas();


 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.24;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.setClearColor(0x151619,1);

 const scene=new THREE.Scene();
 scene.fog=new THREE.Fog(0x151619,46,78);
 const camera=new THREE.OrthographicCamera(-8,8,8,-8,0.1,120);
 scene.add(new THREE.HemisphereLight(0xe7e2da,0x494854,mobile?1.7:1.12));
 scene.add(new THREE.AmbientLight(0xc9c4bc,0.28));
 const key=new THREE.DirectionalLight(0xfff1e4,1.22);
 key.position.set(FW*0.38,14,FD*0.42);
 key.castShadow=true;
 key.shadow.mapSize.set(mobile?512:2048,mobile?512:2048);
 key.shadow.camera.near=1;key.shadow.camera.far=48;
 key.shadow.camera.left=-FW*0.7;key.shadow.camera.right=FW*0.7;
 key.shadow.camera.top=FD*0.7;key.shadow.camera.bottom=-FD*0.7;
 key.shadow.bias=-0.0006;key.shadow.normalBias=0.03;
 key.shadow.radius=2.2;
 scene.add(key);
 const fill=new THREE.DirectionalLight(0xd5dee8,0.42);
 fill.position.set(-FW*0.4,8,-FD*0.2);
 if(!mobile)scene.add(fill);
 const rim=new THREE.DirectionalLight(0xf0d2b4,0.16);
 rim.position.set(0,4,FD*0.6);
 if(!mobile)scene.add(rim);

 const GEO={
  box:new THREE.BoxGeometry(1,1,1),
  sph:new THREE.SphereGeometry(1,mobile?12:18,mobile?10:14),
  cyl:new THREE.CylinderGeometry(1,1,1,mobile?12:18),
  pln:new THREE.PlaneGeometry(1,1),
  circ:new THREE.CircleGeometry(1,28)
 };
 const mats=[],texs=[],geos=Object.values(GEO);
 const M=opts=>{const m=new THREE.MeshStandardMaterial(opts);mats.push(m);return m};
 const B=opts=>{const m=new THREE.MeshBasicMaterial(opts);mats.push(m);return m};
 function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=mobile?1:4;
  texs.push(t);
  return t;
 }
 const floorTex=canvasTex(1024,1024,(c,w,h)=>{
  c.fillStyle='#5c564e';c.fillRect(0,0,w,h);
  const plank=28;
  for(let y=0,row=0;y<h;y+=plank,row++){
   const shift=(row%2)*86;
   for(let x=-shift;x<w;x+=196){
    const n=((row*17+x*3)%11);
    const tone=0.9+n*0.016;
    const r=Math.round(118*tone),g=Math.round(110*tone),b=Math.round(100*tone);
    c.fillStyle=`rgb(${r},${g},${b})`;
    c.fillRect(x+1,y+1,194,plank-2);
    c.fillStyle='rgba(255,255,255,.045)';
    c.fillRect(x+10,y+6,70,1);
    c.fillStyle='rgba(40,36,32,.12)';
    c.fillRect(x+40,y+16,90,1);
   }
   c.fillStyle='rgba(36,32,28,.28)';
   c.fillRect(0,y,w,1);
  }
 });
 floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;
 floorTex.repeat.set(FW/7.2,FD/7.2);
 const rugTex=(base,edge)=>canvasTex(256,256,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3)for(let x=(y%6);x<w;x+=3){
   c.fillStyle=((x+y)&3)?'rgba(255,255,255,.018)':'rgba(0,0,0,.04)';
   c.fillRect(x,y,2,2);
  }
  c.strokeStyle=edge;c.lineWidth=8;c.strokeRect(7,7,w-14,h-14);
  c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=2;c.strokeRect(16,16,w-32,h-32);
 });
 const shadowTex=canvasTex(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,6,w/2,h/2,w/2);
  g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.55,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 const nightTex=canvasTex(1024,320,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#0c121c');g.addColorStop(.55,'#141c28');g.addColorStop(1,'#1c1a18');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){
   const x=(i*79)%w,bh=46+((i*37)%108),bw=20+((i*13)%24);
   c.fillStyle=i%2?'#17202c':'#121820';
   c.fillRect(x,h-bh,bw,bh);
   for(let yy=h-bh+8;yy<h-10;yy+=9)for(let xx=x+4;xx<x+bw-4;xx+=7){
    if(((xx+yy+i)&5)>2){c.fillStyle=((xx*yy)&3)?'#cbb892':'#7f96ae';c.fillRect(xx,yy,2,3)}
   }
  }
 });
 function screenTex(accent,wide){
  return canvasTex(wide?192:128,80,(c,w,h)=>{
   c.fillStyle='#10161e';c.fillRect(0,0,w,h);
   c.fillStyle='#1a2330';c.fillRect(0,0,16,h);
   c.fillStyle=accent;c.fillRect(0,0,w,4);
   c.fillStyle='rgba(226,232,238,.18)';
   for(let i=0;i<5;i++)c.fillRect(24,14+i*11,34+((i*17)%(w-64)),4);
   c.fillStyle=accent;c.globalAlpha=.7;
   c.fillRect(w-32,16,20,26);c.globalAlpha=1;
   c.fillStyle='rgba(176,196,210,.32)';
   c.fillRect(w-32,50,20,4);c.fillRect(w-32,58,12,4);
  });
 }

 const MAT={
  floor:M({map:floorTex,roughness:.72,metalness:.04}),
  plinth:M({color:0x141518,roughness:.86,metalness:.08}),
  plinth2:M({color:0x1e2024,roughness:.8,metalness:.1}),
  lip:M({color:0x8d8478,roughness:.5,metalness:.12}),
  wall:M({color:0x2c3036,roughness:.82,metalness:.05}),
  wallIn:M({color:0x3a3f46,roughness:.78,metalness:.04}),
  slat:M({color:0x6a5e52,roughness:.64,metalness:.05}),
  led:M({color:0xe7d3bc,emissive:0xd7b48e,emissiveIntensity:.55,roughness:.4}),
  metal:M({color:0x9aa1aa,roughness:.3,metalness:.66}),
  metalDk:M({color:0x2a2e34,roughness:.36,metalness:.55}),
  frame:M({color:0x8e959e,roughness:.28,metalness:.72}),
  glass:M({color:0xc5d2dc,roughness:.08,metalness:.12,transparent:true,opacity:.24,depthWrite:false}),
  glassBand:M({color:0xc5d0d8,roughness:.18,metalness:.04,transparent:true,opacity:.34,depthWrite:false}),
  walnut:M({color:0x5c4638,roughness:.5,metalness:.06}),
  oak:M({color:0x6e5c4c,roughness:.54,metalness:.05}),
  oakDk:M({color:0x4e4036,roughness:.56,metalness:.05}),
  cream:M({color:0xddd6cc,roughness:.62,metalness:.02}),
  graphite:M({color:0x262a30,roughness:.56,metalness:.14}),
  chair:M({color:0x32363c,roughness:.58,metalness:.08}),
  chairCeo:M({color:0x3c3834,roughness:.54,metalness:.08}),
  olive:M({color:0x4e5c48,roughness:.82,metalness:.02}),
  oliveDk:M({color:0x364238,roughness:.84,metalness:.02}),
  sofa:M({color:0x3c424a,roughness:.86,metalness:.02}),
  sofa2:M({color:0x4a453f,roughness:.86,metalness:.02}),
  cushion:M({color:0xc4bdb2,roughness:.84,metalness:.02}),
  plant:M({color:0x465c42,roughness:.78,metalness:.02}),
  plant2:M({color:0x5d7454,roughness:.76,metalness:.02}),
  pot:M({color:0xcfc8be,roughness:.7,metalness:.04}),
  stone:M({color:0x4a4844,roughness:.42,metalness:.2}),
  paper:M({color:0xece6dc,roughness:.78}),
  lamp:M({color:0xf0e0cc,emissive:0xe8c8a4,emissiveIntensity:.5,roughness:.4}),
  accent:M({color:0xe8783a,roughness:.48,metalness:.12}),
  night:B({map:nightTex}),
  shadow:B({map:shadowTex,transparent:true,depthWrite:false}),
  ring:B({color:0xe8783a,transparent:true,opacity:.85,depthWrite:false}),
  rugCeo:M({map:rugTex('#2a2e32','#8d8478'),roughness:.92}),
  rugL:M({map:rugTex('#262a2e','#7d756c'),roughness:.92}),
  rugR:M({map:rugTex('#282c30','#7d756c'),roughness:.92}),
  rugLounge:M({map:rugTex('#2c2a28','#8a8074'),roughness:.92}),
  rugMeet:M({map:rugTex('#24282c','#6e675e'),roughness:.92})
 };
 const SKIN={ceo:0xc9956c,claude:0xe0b089,grok:0xb07a52,codex:0x8d5a3c,kimi:0xf0c7a8};
 const CLOTH={ceo:0x2a3038,claude:0x8a5042,grok:0x345066,codex:0x56606c,kimi:0x6a4250};
 const HAIR={ceo:0x241c18,claude:0x6a3c28,grok:0x161618,codex:0x2c241e,kimi:0x1c1618};
 const PANT={ceo:0x3e4650,claude:0x534840,grok:0x3c4c5a,codex:0x4a5560,kimi:0x52464a};
 const ACC={ceo:'#e8783a',claude:'#d98a55',grok:'#8eabc0',codex:'#c5cdd6',kimi:'#d7a0a8'};
 const MARK={ceo:0xe8783a,claude:0xd98a55,grok:0x8eabc0,codex:0xc5cdd6,kimi:0xd7a0a8};
 for(const id of IDS){
  MAT['skin_'+id]=M({color:SKIN[id],roughness:.56,metalness:.02});
  MAT['cloth_'+id]=M({color:CLOTH[id],roughness:.66,metalness:.04});
  MAT['hair_'+id]=M({color:HAIR[id],roughness:.74,metalness:.02});
  MAT['pant_'+id]=M({color:PANT[id],roughness:.7,metalness:.03});
  MAT['scr_'+id]=M({map:screenTex(ACC[id],id!=='ceo'&&id!=='grok'),emissive:0x8ddcff,emissiveIntensity:1.2,roughness:.28});
  MAT['scrOff_'+id]=M({map:screenTex('#55606a',true),emissive:0x76bbec,emissiveIntensity:.7,roughness:.4});
  MAT['mark_'+id]=B({color:MARK[id],transparent:true,opacity:.55,depthWrite:false});
 }

 const world=new THREE.Group();
 scene.add(world);
 const pickables=[],obstacles=[],walkPads=[],desks={};

 function mesh(geo,mat,x,y,z,sx,sy,sz,parent=world,cast=true){
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z);
  if(sx!=null)m.scale.set(sx,sy,sz);
  m.castShadow=cast;m.receiveShadow=true;
  parent.add(m);
  return m;
 }
 function block(x,z,w,d,pad=.16){
  obstacles.push({x0:x-w/2-pad,x1:x+w/2+pad,z0:z-d/2-pad,z1:z+d/2+pad});
 }
 function contact(x,z,rx,rz){
  const s=mesh(GEO.pln,MAT.shadow,x,0.034,z,rx*2,rz*2,1,world,false);
  s.rotation.x=-Math.PI/2;s.receiveShadow=false;
  return s;
 }
 function rug(mat,x,z,w,d){
  const m=mesh(GEO.pln,mat,x,0.036,z,w,d,1,world,false);
  m.rotation.x=-Math.PI/2;m.receiveShadow=true;
  return m;
 }
 function localToWorld(x,z,face,lx,lz){
  const c=Math.cos(face),s=Math.sin(face);
  return {x:x+lx*c+lz*s,z:z-lx*s+lz*c};
 }

 mesh(GEO.box,MAT.plinth,0,-0.32,0,FW+1.15,0.32,FD+1.15);
 mesh(GEO.box,MAT.plinth2,0,-0.1,0,FW+0.55,0.12,FD+0.55);
 mesh(GEO.box,MAT.lip,0,-0.028,0,FW+0.28,0.024,FD+0.28,world,false);
 const floor=mesh(GEO.box,MAT.floor,0,0.012,0,FW,0.04,FD,world,false);
 floor.receiveShadow=true;

 const backZ=-FD/2+0.08,sideX=FW/2-0.07,frontZ=FD/2-0.06;
 mesh(GEO.box,MAT.wall,0,1.32,backZ,FW,2.64,0.16);
 mesh(GEO.box,MAT.wallIn,0,1.28,backZ+0.1,FW-0.2,2.5,0.04,world,false);
 const slatN=mobile?22:Math.round(FW*1.7);
 const slats=new THREE.InstancedMesh(GEO.box,MAT.slat,slatN);
 slats.castShadow=true;slats.receiveShadow=true;
 const dummy=new THREE.Object3D();
 for(let i=0;i<slatN;i++){
  dummy.position.set(-FW/2+0.45+i*((FW-0.9)/Math.max(1,slatN-1)),1.28,backZ+0.14);
  dummy.scale.set(0.055,2.22,0.04);
  dummy.updateMatrix();
  slats.setMatrixAt(i,dummy.matrix);
 }
 world.add(slats);
 mesh(GEO.box,MAT.led,0,2.58,backZ+0.16,FW-0.7,0.028,0.03,world,false);
 mesh(GEO.box,MAT.wall,-sideX,1.02,0,0.14,2.04,FD);
 mesh(GEO.box,MAT.wall,sideX,0.2,0,0.14,0.4,FD);
 mesh(GEO.box,MAT.wall,0,0.2,frontZ,FW,0.4,0.12);
 mesh(GEO.box,MAT.led,-sideX+0.1,1.98,0,0.02,0.02,FD-0.5,world,false);
 mesh(GEO.box,MAT.led,sideX-0.1,0.38,0,0.02,0.02,FD-0.5,world,false);

 const winN=KIND==='tall'?2:4;
 const winSpan=KIND==='tall'?3.3:4.4;
 for(let i=0;i<winN;i++){
  const x=(i-(winN-1)/2)*winSpan;
  mesh(GEO.box,MAT.metalDk,x,1.66,backZ+0.12,winSpan-0.7,1.38,0.05,world,false);
  mesh(GEO.pln,MAT.night,x,1.66,backZ+0.16,winSpan-0.92,1.2,1,world,false);
  mesh(GEO.box,MAT.frame,x,1.66,backZ+0.17,0.028,1.22,0.02,world,false);
  mesh(GEO.box,MAT.frame,x,1.66,backZ+0.17,winSpan-0.9,0.028,0.02,world,false);
 }

 const RUGMAT={ceo:MAT.rugCeo,left:MAT.rugL,right:MAT.rugR,lounge:MAT.rugLounge,meet:MAT.rugMeet};
 for(const r of PLAN.rugs)rug(RUGMAT[r.mat],r.x,r.z,r.w,r.d);

 const meet=PLAN.meet;
 function glassWall(x,z,sx,sz){
  const g=mesh(GEO.box,MAT.glass,x,1.18,z,sx,2.12,sz,world,false);
  g.renderOrder=2;
  const band=mesh(GEO.box,MAT.glassBand,x,0.42,z,sx+(sx>sz?0.01:0),0.62,sz+(sz>sx?0.01:0),world,false);
  band.renderOrder=3;
 }
 glassWall(meet.x,meet.z-meet.d/2,meet.w,0.045);
 glassWall(meet.x-meet.w/2,meet.z,0.045,meet.d);
 glassWall(meet.x+meet.w/2,meet.z,0.045,meet.d);
 const doorGap=1.15;
 const frontLeft=(meet.w-doorGap)/2;
 glassWall(meet.x-meet.w/2+frontLeft/2,meet.z+meet.d/2,frontLeft,0.045);
 glassWall(meet.x+meet.w/2-frontLeft/2,meet.z+meet.d/2,frontLeft,0.045);
 const posts=[
  [meet.x-meet.w/2,meet.z-meet.d/2],[meet.x+meet.w/2,meet.z-meet.d/2],
  [meet.x-meet.w/2,meet.z+meet.d/2],[meet.x+meet.w/2,meet.z+meet.d/2],
  [meet.x-doorGap/2,meet.z+meet.d/2],[meet.x+doorGap/2,meet.z+meet.d/2]
 ];
 for(const [px,pz] of posts)mesh(GEO.box,MAT.metalDk,px,1.16,pz,0.07,2.2,0.07,world,false);
 const rails=[
  [meet.x,2.24,meet.z-meet.d/2,meet.w+0.06,0.05,0.06],
  [meet.x,0.06,meet.z-meet.d/2,meet.w+0.06,0.05,0.06],
  [meet.x,1.18,meet.z-meet.d/2,meet.w,0.03,0.03],
  [meet.x-meet.w/2,2.24,meet.z,0.06,0.05,meet.d+0.06],
  [meet.x+meet.w/2,2.24,meet.z,0.06,0.05,meet.d+0.06],
  [meet.x-meet.w/2,1.18,meet.z,0.03,0.03,meet.d],
  [meet.x+meet.w/2,1.18,meet.z,0.03,0.03,meet.d],
  [meet.x-meet.w/2+frontLeft/2,2.24,meet.z+meet.d/2,frontLeft,0.05,0.06],
  [meet.x+meet.w/2-frontLeft/2,2.24,meet.z+meet.d/2,frontLeft,0.05,0.06]
 ];
 for(const f of rails)mesh(GEO.box,MAT.frame,f[0],f[1],f[2],f[3],f[4],f[5],world,false);
 mesh(GEO.box,MAT.accent,meet.x+doorGap/2-0.12,1.02,meet.z+meet.d/2+0.04,0.07,0.025,0.025,world,false);
 const table=mesh(GEO.cyl,MAT.walnut,meet.x,0.74,meet.z,KIND==='tall'?1.28:1.52,0.07,KIND==='tall'?0.7:0.78);
 mesh(GEO.cyl,MAT.metalDk,meet.x,0.36,meet.z,0.09,0.66,0.09);
 mesh(GEO.cyl,MAT.graphite,meet.x,0.05,meet.z,0.42,0.04,0.42);
 block(meet.x,meet.z,KIND==='tall'?2.7:3.2,1.7,0.18);
 const chairN=6;
 for(let i=0;i<chairN;i++){
  const a=i/chairN*Math.PI*2+0.35;
  const rx=KIND==='tall'?1.15:1.38,rz=KIND==='tall'?0.82:0.96;
  const cx=meet.x+Math.cos(a)*rx,cz=meet.z+Math.sin(a)*rz;
  const ch=new THREE.Group();ch.position.set(cx,0,cz);ch.rotation.y=-a+Math.PI/2;world.add(ch);
  mesh(GEO.box,MAT.chair,0,0.46,0,0.42,0.07,0.42,ch);
  mesh(GEO.box,MAT.chair,0,0.8,-0.17,0.42,0.54,0.06,ch);
  mesh(GEO.cyl,MAT.metalDk,0,0.24,0,0.032,0.4,0.032,ch);
 }
 mesh(GEO.box,MAT.graphite,meet.x,1.46,meet.z-meet.d/2+0.16,Math.min(2.05,meet.w-1.2),1.02,0.05);
 mesh(GEO.box,B({map:screenTex('#d7c4ae',true)}),meet.x,1.46,meet.z-meet.d/2+0.2,Math.min(1.9,meet.w-1.35),0.88,0.015,world,false);
 mesh(GEO.box,MAT.metalDk,meet.x,2.08,meet.z,1.15,0.03,0.08,world,false);
 mesh(GEO.box,MAT.lamp,meet.x,2.02,meet.z,1.02,0.035,0.16,world,false);
 const pendant=new THREE.PointLight(0xffe6cc,0.85,5.2,2);
 pendant.position.set(meet.x,1.92,meet.z);if(!mobile)world.add(pendant);
 block(meet.x,meet.z-meet.d/2,meet.w,0.16,0.06);
 block(meet.x-meet.w/2,meet.z,0.14,meet.d,0.06);
 block(meet.x+meet.w/2,meet.z,0.14,meet.d,0.06);
 block(meet.x-meet.w/2+frontLeft/2,meet.z+meet.d/2,frontLeft,0.14,0.05);
 block(meet.x+meet.w/2-frontLeft/2,meet.z+meet.d/2,frontLeft,0.14,0.05);

 const coffee=PLAN.coffee;
 mesh(GEO.box,MAT.stone,coffee.x,0.5,coffee.z,KIND==='tall'?1.7:2.1,1,0.74);
 mesh(GEO.box,MAT.cream,coffee.x,1.03,coffee.z,KIND==='tall'?1.8:2.2,0.05,0.82);
 mesh(GEO.box,MAT.graphite,coffee.x-0.42,1.26,coffee.z,0.38,0.4,0.34);
 mesh(GEO.cyl,MAT.accent,coffee.x+0.28,1.18,coffee.z+0.12,0.065,0.2,0.065);
 block(coffee.x,coffee.z,KIND==='tall'?1.9:2.25,0.86,0.16);
 contact(coffee.x,coffee.z,1.1,0.55);

 function sofa(x,z,rot,mat){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;world.add(g);
  mesh(GEO.box,mat,0,0.28,0,1.72,0.3,0.8,g);
  mesh(GEO.box,mat,0,0.6,-0.31,1.72,0.44,0.16,g);
  mesh(GEO.box,mat,-0.8,0.46,0,0.14,0.3,0.8,g);
  mesh(GEO.box,mat,0.8,0.46,0,0.14,0.3,0.8,g);
  mesh(GEO.box,MAT.cushion,-0.38,0.47,0.04,0.48,0.1,0.4,g);
  mesh(GEO.box,MAT.cushion,0.38,0.47,0.04,0.48,0.1,0.4,g);
  contact(x,z,1.0,0.55);
 }
 for(const s of PLAN.sofas){
  sofa(s.x,s.z,s.rot,s.alt?MAT.sofa2:MAT.sofa);
  block(s.x,s.z,1.85,0.95,0.14);
 }
 mesh(GEO.cyl,MAT.walnut,PLAN.table.x,0.32,PLAN.table.z,0.44,0.055,0.44);
 mesh(GEO.cyl,MAT.metalDk,PLAN.table.x,0.16,PLAN.table.z,0.045,0.28,0.045);
 block(PLAN.table.x,PLAN.table.z,0.95,0.95,0.1);

 function planter(x,z,w,d){
  mesh(GEO.box,MAT.pot,x,0.18,z,w,0.32,d);
  mesh(GEO.box,MAT.oliveDk,x,0.36,z,Math.max(0.12,w-0.08),0.06,Math.max(0.12,d-0.08));
  const along=w>=d;
  const n=Math.max(2,Math.round((along?w:d)*2.1));
  for(let i=0;i<n;i++){
   const t=n===1?0.5:i/(n-1);
   const px=along?x-w/2+0.2+t*(w-0.4):x;
   const pz=along?z:z-d/2+0.2+t*(d-0.4);
   mesh(GEO.sph,i%2?MAT.plant:MAT.plant2,px,0.58,pz,0.15,0.22,0.15);
  }
  block(x,z,w,d,0.1);
  contact(x,z,w*0.55,d*0.55);
 }
 for(const p of PLAN.plants)planter(p[0],p[1],p[2],p[3]);

 function ergoChair(parent,ceo){
  const mat=ceo?MAT.chairCeo:MAT.chair;
  mesh(GEO.box,mat,0,0.48,0,0.48,0.07,0.46,parent);
  mesh(GEO.box,mat,0,0.8,-0.19,0.46,0.52,0.07,parent);
  mesh(GEO.box,mat,-0.27,0.63,0,0.05,0.05,0.34,parent);
  mesh(GEO.box,mat,0.27,0.63,0,0.05,0.05,0.34,parent);
  mesh(GEO.cyl,MAT.metal,0,0.26,0,0.03,0.36,0.03,parent);
  for(let i=0;i<5;i++){
   const a=i/5*Math.PI*2;
   const leg=mesh(GEO.box,MAT.metalDk,Math.cos(a)*0.16,0.08,Math.sin(a)*0.16,0.28,0.03,0.04,parent);
   leg.rotation.y=-a;
  }
 }

 function addDesk(spec){
  const g=new THREE.Group();
  g.position.set(spec.x,0,spec.z);
  g.rotation.y=spec.face;
  g.userData.id=spec.id;
  world.add(g);
  mesh(GEO.box,spec.ceo?MAT.walnut:MAT.oak,0,0.74,0,spec.w,0.055,spec.d,g);
  mesh(GEO.box,MAT.cream,0,0.712,0,spec.w-0.05,0.012,spec.d-0.05,g,false);
  mesh(GEO.box,MAT.graphite,-spec.w/2+0.28,0.38,0.02,0.46,0.68,spec.d-0.12,g);
  mesh(GEO.box,MAT.metal,-spec.w/2+0.28,0.5,spec.d/2-0.02,0.16,0.02,0.02,g,false);
  mesh(GEO.box,MAT.metalDk,spec.w/2-0.08,0.37,-spec.d/2+0.08,0.055,0.7,0.055,g);
  mesh(GEO.box,MAT.metalDk,spec.w/2-0.08,0.37,spec.d/2-0.08,0.055,0.7,0.055,g);
  const dual=spec.ceo||spec.id==='grok';
  if(dual){
   mesh(GEO.box,MAT.metalDk,-0.36,1.15,-spec.d/2+0.14,0.66,0.42,0.04,g);
   mesh(GEO.box,MAT.metalDk,0.38,1.15,-spec.d/2+0.14,0.66,0.42,0.04,g);
   const s1=mesh(GEO.box,MAT['scr_'+spec.id],-0.36,1.15,-spec.d/2+0.17,0.6,0.36,0.01,g,false);
   const s2=mesh(GEO.box,MAT['scr_'+spec.id],0.38,1.15,-spec.d/2+0.17,0.6,0.36,0.01,g,false);
   for(const panel of [s1,s2]){panel.rotation.x=-0.38;panel.position.z+=0.07}
   s1.userData.screen=spec.id;s2.userData.screen=spec.id;
  }else{
   mesh(GEO.box,MAT.metalDk,0.02,1.13,-spec.d/2+0.14,Math.min(1.12,spec.w-0.4),0.4,0.04,g);
   const s=mesh(GEO.box,MAT['scr_'+spec.id],0.02,1.13,-spec.d/2+0.17,Math.min(1.04,spec.w-0.48),0.34,0.01,g,false);
   s.rotation.x=-0.38;s.position.z+=0.066;s.userData.screen=spec.id;
  }
  mesh(GEO.box,MAT.graphite,0.02,0.778,0.15,0.46,0.02,0.16,g,false);
  mesh(GEO.box,MAT.cream,0.36,0.774,0.17,0.08,0.014,0.12,g,false);
  mesh(GEO.cyl,MAT.metalDk,-spec.w/2+0.22,0.9,-0.2,0.024,0.28,0.024,g);
  mesh(GEO.sph,MAT.lamp,-spec.w/2+0.22,1.08,-0.2,0.085,0.055,0.085,g,false);
  const lamp=new THREE.PointLight(0xffe0c2,spec.ceo?0.62:0.42,3.1,2);
  lamp.position.set(-spec.w/2+0.22,1.1,-0.2);
  if(!mobile)g.add(lamp);
  const chair=new THREE.Group();
  chair.position.set(0,0,spec.d/2+0.48);
  g.add(chair);
  ergoChair(chair,spec.ceo);
  const sit=localToWorld(spec.x,spec.z,spec.face,0,spec.d/2+0.48);
  const stand=localToWorld(spec.x,spec.z,spec.face,0.72,spec.d/2+0.42);
  const wait=waitSpot(spec);
  desks[spec.id]={...spec,group:g,sit,stand,wait,lamp,look:spec.face+Math.PI};
  pickables.push(g);
  const bw=Math.abs(Math.cos(spec.face))*spec.w+Math.abs(Math.sin(spec.face))*(spec.d+1.05);
  const bd=Math.abs(Math.sin(spec.face))*spec.w+Math.abs(Math.cos(spec.face))*(spec.d+1.05);
  block(spec.x,spec.z,bw,bd,0.06);
  contact(spec.x,spec.z,spec.w*0.55,0.82);
  walkPads.push(sit,stand,wait);
 }
 function waitSpot(spec){
  const tall=KIND==='tall';
  const aisle=spec.face>0?1:-1;
  if(spec.id==='ceo'){
   return {x:spec.x+aisle*(tall?1.12:1.32),z:spec.z+(tall?1.18:1.28)};
  }
  const back=spec.id==='claude'||spec.id==='grok';
  const side=tall?1.18:1.42;
  const dz=back?(tall?-1.08:-1.22):(tall?1.16:1.32);
  return {x:spec.x+aisle*side,z:spec.z+dz};
 }
 PLAN.posts.forEach(addDesk);

 obstacles.push({x0:-40,x1:-FW/2+0.42,z0:-40,z1:40});
 obstacles.push({x0:FW/2-0.42,x1:40,z0:-40,z1:40});
 obstacles.push({x0:-40,x1:40,z0:-40,z1:-FD/2+0.48});
 obstacles.push({x0:-40,x1:40,z0:FD/2-0.42,z1:40});

 const CELL=0.3,GW=Math.ceil((FW+0.4)/CELL),GH=Math.ceil((FD+0.4)/CELL);
 const OX=-FW/2-0.1,OZ=-FD/2-0.1;
 const keyC=(ix,iz)=>iz*GW+ix;
 function cellOf(x,z){return {ix:clamp(Math.round((x-OX)/CELL),0,GW-1),iz:clamp(Math.round((z-OZ)/CELL),0,GH-1)}}
 function worldOf(ix,iz){return {x:OX+ix*CELL,z:OZ+iz*CELL}}
 function blocked(x,z){
  if(x<-FW/2+0.38||x>FW/2-0.38||z<-FD/2+0.42||z>FD/2-0.36)return true;
  if(walkPads.some(p=>Math.hypot(p.x-x,p.z-z)<0.3))return false;
  return obstacles.some(o=>x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1);
 }
 function nearestFree(x,z,avoid){
  const free=(px,pz)=>!blocked(px,pz)&&(!avoid||avoid.every(a=>Math.hypot(a.x-px,a.z-pz)>0.46));
  if(free(x,z))return {x,z};
  let best=null,bd=1e9;
  for(let r=1;r<20;r++){
   for(let iz=-r;iz<=r;iz++)for(let ix=-r;ix<=r;ix++){
    if(Math.max(Math.abs(ix),Math.abs(iz))!==r)continue;
    const p=worldOf(cellOf(x,z).ix+ix,cellOf(x,z).iz+iz);
    if(free(p.x,p.z)){
     const d=(p.x-x)**2+(p.z-z)**2;
     if(d<bd){bd=d;best=p}
    }
   }
   if(best)return best;
  }
  return {x:0,z:0.3};
 }
 function route(ax,az,bx,bz){
  const a=nearestFree(ax,az),b=nearestFree(bx,bz);
  const s=cellOf(a.x,a.z),e=cellOf(b.x,b.z);
  const start=keyC(s.ix,s.iz),end=keyC(e.ix,e.iz);
  const prev=new Map([[start,null]]),q=[start];
  for(let i=0;i<q.length&&!prev.has(end);i++){
   const k=q[i],ix=k%GW,iz=Math.floor(k/GW);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const nx=ix+dx,nz=iz+dz;
    if(nx<0||nz<0||nx>=GW||nz>=GH)continue;
    const nk=keyC(nx,nz);
    if(prev.has(nk))continue;
    const w=worldOf(nx,nz);
    if(blocked(w.x,w.z))continue;
    prev.set(nk,k);q.push(nk);
   }
  }
  const path=[];
  if(!prev.has(end))return [b];
  for(let n=end;n!=null;n=prev.get(n))path.push(worldOf(n%GW,Math.floor(n/GW)));
  path.reverse();
  return path;
 }

 function makeAvatar(id){
  const g=new THREE.Group();
  g.userData.id=id;
  const skin=MAT['skin_'+id],cloth=MAT['cloth_'+id],hair=MAT['hair_'+id],pant=MAT['pant_'+id];
  const hips=new THREE.Group();hips.position.y=0.9;g.add(hips);
  mesh(GEO.box,cloth,0,0.27,0,0.34,0.4,0.18,hips,false);
  mesh(GEO.box,MAT.cream,0,0.44,0.03,0.14,0.06,0.09,hips,false);
  mesh(GEO.box,cloth,-0.2,0.38,0,0.1,0.12,0.13,hips,false);
  mesh(GEO.box,cloth,0.2,0.38,0,0.1,0.12,0.13,hips,false);
  if(id==='ceo')mesh(GEO.box,MAT.accent,0,0.28,0.095,0.044,0.2,0.014,hips,false);
  const head=new THREE.Group();head.position.set(0,0.52,0);hips.add(head);
  mesh(GEO.sph,skin,0,0.14,0,0.124,0.142,0.118,head,false);
  mesh(GEO.sph,skin,0,0.042,0.018,0.09,0.07,0.08,head,false);
  mesh(GEO.sph,skin,-0.118,0.13,0,0.024,0.034,0.018,head,false);
  mesh(GEO.sph,skin,0.118,0.13,0,0.024,0.034,0.018,head,false);
  mesh(GEO.sph,MAT.graphite,-0.042,0.15,0.102,0.016,0.018,0.011,head,false);
  mesh(GEO.sph,MAT.graphite,0.042,0.15,0.102,0.016,0.018,0.011,head,false);
  mesh(GEO.box,MAT.graphite,-0.042,0.182,0.102,0.04,0.008,0.01,head,false);
  mesh(GEO.box,MAT.graphite,0.042,0.182,0.102,0.04,0.008,0.01,head,false);
  if(id==='kimi'){
   mesh(GEO.sph,hair,0,0.2,-0.01,0.134,0.118,0.128,head,false);
   mesh(GEO.box,hair,-0.118,0.02,-0.01,0.052,0.28,0.088,head,false);
   mesh(GEO.box,hair,0.118,0.02,-0.01,0.052,0.28,0.088,head,false);
  }else if(id==='claude'){
   mesh(GEO.sph,hair,0,0.205,0,0.13,0.098,0.126,head,false);
   mesh(GEO.box,hair,-0.1,0.14,0.02,0.048,0.12,0.094,head,false);
   mesh(GEO.sph,hair,0.038,0.232,0.02,0.078,0.048,0.078,head,false);
  }else if(id==='ceo'){
   mesh(GEO.sph,hair,0,0.205,-0.01,0.128,0.084,0.122,head,false);
   mesh(GEO.box,hair,0,0.16,-0.08,0.2,0.078,0.058,head,false);
  }else{
   mesh(GEO.sph,hair,0,0.2,0,0.126,0.078,0.12,head,false);
  }
  function arm(side){
   const sh=new THREE.Group();sh.position.set(side*0.215,0.4,0);hips.add(sh);
   mesh(GEO.cyl,cloth,0,-0.11,0,0.042,0.2,0.042,sh,false);
   const elbow=new THREE.Group();elbow.position.set(0,-0.22,0);sh.add(elbow);
   mesh(GEO.cyl,cloth,0,-0.085,0,0.036,0.15,0.036,elbow,false);
   mesh(GEO.sph,skin,0,-0.175,0,0.036,0.032,0.034,elbow,false);
   return {sh,elbow};
  }
  function leg(side){
   const hp=new THREE.Group();hp.position.set(side*0.128,0,0);hips.add(hp);
   mesh(GEO.cyl,pant,0,-0.195,0,0.062,0.4,0.062,hp,false);
   const kn=new THREE.Group();kn.position.set(0,-0.39,0);hp.add(kn);
   mesh(GEO.sph,pant,0,0,0,0.058,0.052,0.058,kn,false);
   mesh(GEO.cyl,pant,0,-0.19,0,0.054,0.38,0.054,kn,false);
   mesh(GEO.box,MAT.graphite,0,-0.395,0.035,0.092,0.04,0.15,kn,false);
   return {hp,kn};
  }
  g.userData.parts={hips,head,armL:arm(-1),armR:arm(1),legL:leg(-1),legR:leg(1)};
  g.scale.setScalar(AV);
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
  pickables.push(g);
  world.add(g);
  return g;
 }

 const people=IDS.map((id,i)=>{
  const d=desks[id];
  const av=makeAvatar(id);
  av.position.set(d.sit.x,0,d.sit.z);
  av.rotation.y=d.look;
  const ring=mesh(GEO.circ,MAT.ring,d.sit.x,0.044,d.sit.z,0.38,0.38,1,world,false);
  ring.rotation.x=-Math.PI/2;ring.visible=false;ring.castShadow=false;
  const mark=mesh(GEO.circ,MAT['mark_'+id],d.sit.x,0.04,d.sit.z,0.3,0.3,1,world,false);
  mark.rotation.x=-Math.PI/2;mark.castShadow=false;
  contact(d.sit.x,d.sit.z,0.34,0.34);
  return {id,av,ring,mark,x:d.sit.x,z:d.sit.z,path:[],mode:'parado',target:'',goal:null,state:'',timer:28+i*4,away:false,phase:i*.8,seated:false,placed:false};
 });

 const tags={};
 for(const id of IDS){
  const b=document.createElement('button');
  b.type='button';
  b.className='ia-tag';
  b.dataset.agent=id;
  b.innerHTML='<i></i><b></b><span></span>';
  b.addEventListener('click',ev=>{ev.stopPropagation();setSelected(id)});
  overlay.appendChild(b);
  tags[id]=b;
 }

 const boundPts=[];
 const hx=FW/2+0.62,hz=FD/2+0.62;
 for(const x of [-hx,hx])for(const y of [-0.48,2.85])for(const z of [-hz,hz])boundPts.push(new THREE.Vector3(x,y,z));
 for(const spec of PLAN.posts)boundPts.push(new THREE.Vector3(spec.x,2.15,spec.z));

 let yaw=0,pitch=0,dragYaw=0,dragPitch=0;
 let dragging=false,moved=0,ptrX=0,ptrY=0,ptrId=null;
 let alive=true,raf=0,last=0,lastDraw=0,time=0;
 let viewW=bootW,viewH=bootH;

 function pixelRatio(){
  let pr=Math.min(devicePixelRatio||1,mobile?1:1.5);
  const maxPix=mobile?900000:2800000;
  if(viewW*viewH*pr*pr>maxPix)pr=Math.sqrt(maxPix/(viewW*viewH));
  return Math.max(0.75,pr);
 }
 let cameraFit;
 let fitYaw=PLAN.yaw,fitPitch=PLAN.pitch;
 function applyCamera(){
  const osc=pausedRef.current||motionQuery.matches?0:Math.sin(time*0.09)*0.012;
  const y=fitYaw+yaw+dragYaw+osc;
  const p=clamp(fitPitch+pitch+dragPitch,0.42,1.15);
  const R=32;
  camera.position.set(Math.sin(y)*Math.cos(p)*R,Math.sin(p)*R,Math.cos(y)*Math.cos(p)*R);
  camera.lookAt(0,0.7,0);
  camera.updateMatrixWorld(true);
 }
 function frameCamera(){
  const fit=cameraFit;
  fitYaw=fit.yaw;fitPitch=fit.pitch;
  applyCamera();
  camera.left=-1;camera.right=1;camera.top=1;camera.bottom=-1;
  camera.near=0.1;camera.far=120;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  world.updateMatrixWorld(true);
  const inv=camera.matrixWorldInverse;
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
  const v=new THREE.Vector3();
  for(const p of boundPts){
   v.copy(p);
   world.localToWorld(v);
   v.applyMatrix4(inv);
   if(v.x<minX)minX=v.x;if(v.x>maxX)maxX=v.x;
   if(v.y<minY)minY=v.y;if(v.y>maxY)maxY=v.y;
  }
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const spanX=Math.max(0.2,maxX-minX),spanY=Math.max(0.2,maxY-minY);
  const side=mobile?5:8, top=mobile?12:16, bot=mobile?5:7;
  const usableW=Math.max(40,viewW-side*2), usableH=Math.max(40,viewH-top-bot);
  const fitAspect=usableW/usableH;
  let halfW=spanX*0.5*1.012;
  let halfH=spanY*0.5*1.012;
  if(halfW/halfH>fitAspect)halfH=halfW/fitAspect;
  else halfW=halfH*fitAspect;
  const fullHalfW=halfW*(viewW/usableW);
  const fullHalfH=halfH*(viewH/usableH);
  const shiftY=((top-bot)/2)/viewH*fullHalfH*2;
  camera.left=cx-fullHalfW;camera.right=cx+fullHalfW;
  camera.top=cy+fullHalfH-shiftY;camera.bottom=cy-fullHalfH-shiftY;
  camera.updateProjectionMatrix();
 }
 function resize(){
  const w=map.clientWidth||cw,h=map.clientHeight||ch;
  if(w&&h&&layoutKind(w,h)!==KIND){restartScene();return}
  viewW=w||viewW;viewH=h||viewH;
  frozenView=null;
  cameraFit=fitAngles(FW,FD,KIND,viewW/viewH,PLAN.yaw,PLAN.pitch);
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(viewW,viewH,false);
  gl.style.width=viewW+'px';gl.style.height=viewH+'px';
  frameCamera();
 }
 sceneApi={resize};

 function reviewSlots(destId,taken){
  const d=desks[destId];
  const raw=[];
  const side=d.w/2+0.46;
  raw.push(localToWorld(d.x,d.z,d.face,0,d.d/2+1.63));
  for(const s of [1,-1]){
   raw.push(localToWorld(d.x,d.z,d.face,s*side,d.d/2+0.42));
   raw.push(localToWorld(d.x,d.z,d.face,s*side,d.d/2+0.08));
   raw.push(localToWorld(d.x,d.z,d.face,s*(side+0.28),d.d/2+0.62));
   raw.push(localToWorld(d.x,d.z,d.face,s*0.78,d.d/2+1.02));
  }
  const opts=[];
  for(const p of raw){
   if(blocked(p.x,p.z))continue;
   if(Math.hypot(p.x-d.sit.x,p.z-d.sit.z)<0.62)continue;
   if(Math.hypot(p.x-d.x,p.z-d.z)>2.15)continue;
   if(taken.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<0.58))continue;
   if(opts.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<0.5))continue;
   opts.push(p);
  }
  opts.sort((a,b)=>Math.hypot(a.x-d.sit.x,a.z-d.sit.z)-Math.hypot(b.x-d.sit.x,b.z-d.sit.z));
  return opts;
 }

 function updatePeople(dt){
  const data=dataRef.current;if(!data)return;
  const taken=people.map(p=>({x:p.x,z:p.z}));
  for(const p of people){
   const a=data.agentes.find(x=>x.id===p.id);if(!a)continue;
   p.a=a;
   const home=desks[p.id];
   let dest=null;
   if(a.status==='revisando'&&a.revisando_de&&a.revisando_de!==p.id&&desks[a.revisando_de])dest=a.revisando_de;
   p.target=dest||'';
   if(!dest)p.goalDesk=null;
   let goal;
   if(dest){
    if(p.goalDesk===dest&&p.goal)goal=p.goal;
    else{
     const slots=reviewSlots(dest,taken);
     const desk=desks[dest];
     goal=slots[0]||nearestFree(desk.sit.x+(desk.face?Math.sign(desk.face)*1.05:0.9),desk.sit.z,[desk.sit]);
     if(Math.hypot(goal.x-desk.x,goal.z-desk.z)>2.4)goal=nearestFree(desk.stand.x,desk.stand.z,[desk.sit]);
     p.goal=goal;p.goalDesk=dest;
    }
    taken.push(goal);
   }else if(active(a.status)){
    goal={x:home.sit.x,z:home.sit.z};
   }else{
    goal=home.idle??=nearestFree(home.wait.x,home.wait.z);
   }
   p.away=false;
   p.destGoal=goal;
   if(!p.placed){
    p.x=goal.x;p.z=goal.z;p.path=[];p.placed=true;p.state=a.status+'|'+(dest||'')+'|0|'+goal.x.toFixed(2)+','+goal.z.toFixed(2);
   }
   const state=a.status+'|'+(dest||'')+'|'+(p.away?1:0)+'|'+goal.x.toFixed(2)+','+goal.z.toFixed(2);
   if(state!==p.state){
    p.state=state;
    if(motionQuery.matches){p.x=goal.x;p.z=goal.z;p.path=[]}
    else if(Math.hypot(goal.x-p.x,goal.z-p.z)>0.12)p.path=route(p.x,p.z,goal.x,goal.z);
    else p.path=[];
   }
   if(p.path.length&&!pausedRef.current){
    const n=p.path[0];
    const dx=n.x-p.x,dz=n.z-p.z,dist=Math.hypot(dx,dz);
    const sp=2.15*dt;
    if(dist<=sp){p.x=n.x;p.z=n.z;p.path.shift()}
    else{p.x+=dx/dist*sp;p.z+=dz/dist*sp;p.av.rotation.y=Math.atan2(dx,dz)}
   }
   if(!p.path.length&&Math.hypot(goal.x-p.x,goal.z-p.z)<0.45){p.x=goal.x;p.z=goal.z}
   const moving=p.path.length>0;
   const atGoal=Math.hypot(goal.x-p.x,goal.z-p.z)<0.2;
   p.seated=!moving&&!dest&&active(a.status)&&!p.away&&atGoal;
   if(moving)p.mode='andando';
   else if(dest&&atGoal)p.mode='revisando';
   else if(p.seated)p.mode='digitando';
   else if(a.status==='aguardando')p.mode='aguardando';
   else p.mode='parado';
   if(!moving){
    if(dest&&atGoal)p.av.rotation.y=Math.atan2(desks[dest].x-p.x,desks[dest].z-p.z);
    else if(p.seated)p.av.rotation.y=home.look;
    else p.av.rotation.y=home.look;
   }
  }
 }

 function posePeople(dt){
  for(const p of people){
   const parts=p.av.userData.parts;
   p.phase+=dt*(p.mode==='andando'?8:p.mode==='digitando'?7:0.6);
   p.av.position.set(p.x,0,p.z);
   parts.hips.position.y=p.seated?(0.56/AV):0.82;
   if(p.mode==='andando'){
    const s=Math.sin(p.phase);
    parts.legL.hp.rotation.x=s*0.48;parts.legR.hp.rotation.x=-s*0.48;
    parts.legL.kn.rotation.x=Math.max(0,-s)*0.55;parts.legR.kn.rotation.x=Math.max(0,s)*0.55;
    parts.armL.sh.rotation.x=-s*0.32;parts.armR.sh.rotation.x=s*0.32;
    parts.armL.elbow.rotation.x=-0.28;parts.armR.elbow.rotation.x=-0.28;
    parts.armL.sh.rotation.z=0.05;parts.armR.sh.rotation.z=-0.05;
    parts.head.rotation.set(0.02,0,0);
   }else if(p.mode==='digitando'){
    parts.legL.hp.rotation.x=-1.28;parts.legR.hp.rotation.x=-1.28;
    parts.legL.kn.rotation.x=1.32;parts.legR.kn.rotation.x=1.32;
    parts.armL.sh.rotation.x=-0.92;parts.armR.sh.rotation.x=-0.92;
    parts.armL.elbow.rotation.x=-0.62+Math.sin(p.phase)*0.08;
    parts.armR.elbow.rotation.x=-0.62+Math.sin(p.phase+1.1)*0.08;
    parts.armL.sh.rotation.z=0.16;parts.armR.sh.rotation.z=-0.16;
    parts.head.rotation.x=0.16+Math.sin(p.phase*0.4)*0.03;
    parts.head.rotation.y=Math.sin(p.phase*0.2)*0.05;
   }else{
    parts.legL.hp.rotation.x=0.1;parts.legR.hp.rotation.x=-0.08;
    parts.legL.kn.rotation.x=0.02;parts.legR.kn.rotation.x=0.06;
    parts.armL.sh.rotation.x=0.08;parts.armR.sh.rotation.x=0.08;
    parts.armL.elbow.rotation.x=-0.22;parts.armR.elbow.rotation.x=-0.22;
    parts.armL.sh.rotation.z=0.08;parts.armR.sh.rotation.z=-0.08;
    parts.head.rotation.x=p.mode==='revisando'?0.1:0.02;
    parts.head.rotation.y=0;
   }
   p.ring.position.set(p.x,0.046,p.z);
   p.ring.visible=selectedRef.current===p.id;
   p.mark.position.set(p.x,0.041,p.z);
   const on=p.a&&(active(p.a.status)||p.a.status==='revisando');
   desks[p.id].group.traverse(o=>{
    if(o.userData.screen)o.material=on?MAT['scr_'+p.id]:MAT['scrOff_'+p.id];
   });
   desks[p.id].lamp.intensity=on?(p.id==='ceo'?0.64:0.44):0.14;
  }
 }

 const proj=new THREE.Vector3();
 function toScreen(x,y,z){
  proj.set(x,y,z);
  world.localToWorld(proj);
  proj.project(camera);
  return {x:(proj.x*0.5+0.5)*viewW,y:(-proj.y*0.5+0.5)*viewH};
 }
 function tagBox(tag){
  const w=Math.ceil(tag.offsetWidth||0);
  const h=Math.ceil(tag.offsetHeight||0);
  return {w:Math.max(w,mobile?72:96),h:Math.max(h,20)};
 }
 function clampTag(x,y,w,h){
  const m=mobile?8:6;
  return {
   x:clamp(x,w/2+m,Math.max(w/2+m,viewW-w/2-m)),
   y:clamp(y,h+m,Math.max(h+m,viewH-m))
  };
 }
 function placeTags(){
  const placed=[];
  const bodies=[];
  const list=people.filter(p=>p.a);
  for(const p of list){
   const feet=toScreen(p.x,0,p.z);
   const head=toScreen(p.x,(p.seated?0.56:0.82*AV)+0.66*AV,p.z);
   const radius=Math.max(7,Math.hypot(...[1,0].map(dx=>{
    const edge=toScreen(p.x+dx,0,p.z+1-dx);
    return edge.x-feet.x;
   }))*AV*0.21);
   p.anchor={x:head.x,top:head.y-radius,bottom:feet.y+3,radius};
   bodies.push(p.anchor);
  }
  // Priorize o revisor e teste cada opção contra todos os avatares.
  list.sort((a,b)=>Number(!!b.target)-Number(!!a.target));
  for(const p of list){
   const tag=tags[p.id];
   const key=p.a.status+'|'+p.target+'|'+viewW;
   if(tag.labelKey!==key){
    tag.hidden=false;
    tag.labelKey=key;
    tag.classList.toggle('reviewer',!!p.target);
    tag.querySelector('i').style.background=STATUS_TONE[p.a.status]||'#9a9da2';
    tag.querySelector('b').textContent=SHORT3[p.id];
    const status=tag.querySelector('span');
    status.textContent=p.target?'Revisa '+SHORT3[p.target]:LABELS[p.a.status];
    if(p.target&&tag.scrollWidth>viewW-16)status.textContent='Revisa';
    tag.size=tagBox(tag);
   }
   tag.setAttribute('aria-pressed',String(selectedRef.current===p.id));
   const {w,h}=tag.size;
   const {x,top,bottom,radius}=p.anchor;
   const side=w/2+radius+4;
   const mid=(top+bottom+h)/2;
   const below=bottom+h+2;
   let chosen;
   function tryAt(cx,cy){
    const c=clampTag(cx,cy,w,h);
    if(placed.some(q=>Math.abs(q.x-c.x)<(q.w+w)/2+4&&c.y>q.y-q.h-3&&c.y-h<q.y+3))return false;
    if(bodies.some(q=>Math.abs(q.x-c.x)<w/2+q.radius+2&&c.y>q.top-2&&c.y-h<q.bottom+2))return false;
    chosen=c;
    return true;
   }
   for(const dx of [0,w/4,-w/4,w/2,-w/2]){
    if(tryAt(x+dx,top-3)||tryAt(x+dx,below))break;
    if(!dx&&(tryAt(x+side,mid)||tryAt(x-side,mid)))break;
   }
   for(let step=1;!chosen&&step<=Math.ceil(viewH/(h+4));step++){
    for(const dx of [0,side,-side]){
     if(tryAt(x+dx,top-3-step*(h+4))||tryAt(x+dx,below+step*(h+4)))break;
    }
   }
   tag.hidden=!chosen;
   if(!chosen)continue;
   placed.push({...chosen,w,h});
   tag.style.left=chosen.x+'px';
   tag.style.top=chosen.y+'px';
  }
  for(const id of IDS)if(!people.find(p=>p.id===id&&p.a))tags[id].hidden=true;
 }
 function publishState(){
  const list=people.filter(p=>p.a);
  hits.current=[
   ...list.map(p=>{
    const s=toScreen(p.x,p.seated?0.95:1.15,p.z);
    return {id:p.id,x:s.x,y:s.y,w:mobile?26:24,h:mobile?32:30};
   }),
   ...IDS.map(id=>{
    const d=desks[id];
    const s=toScreen(d.x,0.8,d.z);
    return {id,x:s.x,y:s.y,w:mobile?28:26,h:mobile?20:18};
   })
  ];
  const snapshot=JSON.stringify(list.map(p=>{
   const s=toScreen(p.x,0.1,p.z);
   return {id:p.id,x:Math.round(s.x*10)/10,y:Math.round(s.y*10)/10,mode:p.mode,target:p.target||''};
  }));
  if(canvas.dataset.scene!==snapshot)canvas.dataset.scene=snapshot;
 }

 function pickAt(cx,cy){
  const r=gl.getBoundingClientRect();
  const ndc=new THREE.Vector2(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);
  const ray=new THREE.Raycaster();
  ray.setFromCamera(ndc,camera);
  const found=ray.intersectObjects(pickables,true);
  for(const h of found){
   let o=h.object;
   while(o){if(o.userData&&o.userData.id)return o.userData.id;o=o.parent}
  }
  return null;
 }
 function onDown(e){
  if(e.pointerType==='touch'&&e.isPrimary===false)return;
  dragging=true;moved=0;ptrX=e.clientX;ptrY=e.clientY;ptrId=e.pointerId;
  gl.style.cursor='grabbing';
  try{gl.setPointerCapture(e.pointerId)}catch(err){}
 }
 function onMove(e){
  if(!dragging||e.pointerId!==ptrId)return;
  const dx=e.clientX-ptrX,dy=e.clientY-ptrY;
  moved+=Math.hypot(dx,dy);
  if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)&&moved<18)return;
  ptrX=e.clientX;ptrY=e.clientY;
  dragYaw=clamp(dragYaw+dx*0.004,-0.22,0.22);
  if(e.pointerType!=='touch')dragPitch=clamp(dragPitch+dy*0.003,-0.08,0.08);
  frameCamera();
 }
 function onUp(e){
  if(!dragging||(ptrId!=null&&e.pointerId!==ptrId))return;
  dragging=false;gl.style.cursor='grab';
  if(moved<6){
   const id=pickAt(e.clientX,e.clientY);
   if(id)setSelected(id);
  }
  ptrId=null;
 }
 function onLostCtx(e){e.preventDefault();onLost()}
 gl.addEventListener('pointerdown',onDown);
 gl.addEventListener('pointermove',onMove);
 gl.addEventListener('pointerup',onUp);
 gl.addEventListener('pointercancel',onUp);
 gl.addEventListener('webglcontextlost',onLostCtx);

 let frozenData,frozenSelection,frozenView;
 function tick(now){
  if(!alive)return;
  raf=requestAnimationFrame(tick);
  if(document.hidden){last=0;return}
  const min=mobile?33:20;
  if(lastDraw&&now-lastDraw<min)return;
  const paused=pausedRef.current;
  if(paused){
   const view=[viewW,viewH,yaw+dragYaw,pitch+dragPitch].join(',');
   if(frozenData===dataRef.current&&frozenSelection===selectedRef.current&&frozenView===view){last=now;return}
   frozenData=dataRef.current;frozenSelection=selectedRef.current;frozenView=view;
  }else frozenView=null;
  const dt=paused||!last?0:Math.min(0.08,(now-last)/1000);
  last=now;lastDraw=now;
  if(!paused)time+=dt;
  updatePeople(dt);
  posePeople(paused?0:dt);
  frameCamera();
  renderer.render(scene,camera);
  placeTags();
  publishState();
 }

 resize();
 updatePeople(0);
 posePeople(0);
 frameCamera();
 renderer.render(scene,camera);
 placeTags();
 publishState();
 raf=requestAnimationFrame(tick);
 const ro=new ResizeObserver(()=>{if(alive)resize()});
 ro.observe(map);

 return ()=>{
  alive=false;
  cancelAnimationFrame(raf);
  ro.disconnect();
  gl.removeEventListener('pointerdown',onDown);
  gl.removeEventListener('pointermove',onMove);
  gl.removeEventListener('pointerup',onUp);
  gl.removeEventListener('pointercancel',onUp);
  gl.removeEventListener('webglcontextlost',onLostCtx);
  geos.forEach(g=>g.dispose());
  mats.forEach(m=>m.dispose());
  texs.forEach(t=>t.dispose());
  renderer.dispose();
  try{renderer.forceContextLoss()}catch(e){}
  gl.remove();overlay.remove();style.remove();
  canvas.dataset.renderer='';
  canvas.dataset.scene='';
  hits.current=[];
  if(sceneApi&&sceneApi.resize===resize)sceneApi=null;
 };
}


const $ = (id) => document.getElementById(id);
const root = $("root"), canvas = $("office"), detail = $("detail");
const fonts = { family: '"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', mono: 'ui-monospace,"IBM Plex Mono",SFMono-Regular,Menlo,Consolas,monospace' };
const dataRef = { current: null };
const selectedRef = { current: null };
const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
let manualPause=false;
const pausedRef={current:motionQuery.matches};
const detailRef = { current: detail };
const hits = { current: [] };
let stacked = false, cw = 0, ch = 0, mobile = false, stopScene = null;
let polling = false, pollTimer = 0, sequence = 0, lastData = "";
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
  face.width=face.height=96;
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
    const top=el("h2","","Ficha");
    const close=el("button","","Fechar");
    close.addEventListener("click",()=>setSelected(null));
    top.append(close);
    const body=el("div","bio"), who=el("div","who"), info=el("div");
    info.append(el("h3","",sel.nome),el("div","caption",sel.papel));
    who.append(portrait(sel.id),info);
    body.append(who,el("div","state "+sel.status,sel.status==="revisando"&&sel.revisando_de?"Revisando o trabalho de "+nameOf(sel.revisando_de):status(sel)),el("h4","","Tarefa atual"),el("p","",sel.tarefa||"Sem tarefa"));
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
  $("console").textContent=speaker?speaker.nome+" — "+speaker.balao:"Selecione um membro da equipe para ver a ficha completa.";
  const working=d.agentes.filter(a=>active(a.status)).length;
  const reviewing=d.agentes.filter(a=>a.status==="revisando").length;
  const free=d.agentes.length-working-reviewing;
  $("stat-working").textContent=working;
  $("stat-reviewing").textContent=reviewing;
  $("stat-free").textContent=free;
  $("active-count").textContent=working+reviewing+" de "+d.agentes.length+" ativos";
  const deliveries=$("deliveries");deliveries.replaceChildren();
  d.entregas.forEach(e=>{
    const row=el("div","delivery");
    if(e.quando)row.append(el("div","time",e.quando));
    row.append(el("div","delivery-text",e.texto));deliveries.append(row);
  });
  if(!d.entregas.length)deliveries.append(el("div","caption","Nenhuma entrega registrada."));
  const when=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(parseTime(d.atualizado_em)));
  $("recorded").textContent="Situação registrada em "+when+" (horário de Brasília) · consulta automática a cada 30 s";
  if(focusId)team.querySelector('[data-agent="'+focusId+'"]')?.focus({preventScroll:true});
}
function renderTime(){
  const d=dataRef.current;if(!d)return;
  const mins=Math.max(0,Math.floor((Date.now()-parseTime(d.atualizado_em))/60000));
  let ago;
  if(mins<1)ago="agora";
  else if(mins<60)ago="há "+mins+" min";
  else if(mins<1440)ago="há "+Math.floor(mins/60)+" h";
  else ago="há "+Math.floor(mins/1440)+" d";
  $("updated").textContent="atualizado "+ago;
}
function restartScene(){
  stopScene?.();
  stopScene=null;
  hits.current=[];
  stopScene=startScene();
  updateView();
}
function measure(){
  const wasStacked=stacked;
  stacked=window.matchMedia("(max-width: 959px)").matches;
  detailRef.current=stacked?null:detail;
  if(stacked&&!wasStacked&&selectedRef.current)setSelected(null);
  if(!stacked && detail.parentNode===sheet){
    sheet.close();
    $("panel").append(detail);
  }
  const w=$("map").clientWidth,h=$("map").clientHeight;
  const mob=stacked && w<700;
  if(!dataRef.current||!w||!h)return;
  $("loading").hidden=true;
  const modeChanged=stacked!==wasStacked||mob!==mobile;
  if(stopScene&&!modeChanged){
    if(w===cw&&h===ch)return;
    if(canvas.dataset.renderer==="2d"){cw=w;ch=h;return;} // A planta observa o mapa diretamente.
    if(typeof resizeScene==="function"){
      try{resizeScene(w,h);cw=w;ch=h;return;}
      catch(e){}
    }
  }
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
    if(c.id==="grok_cli")card.title="Limite compartilhado entre Atlas e Grok CLI";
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
      if(reset&&usageDate(reset)!=="—")card.append(el("div","usage-reset","renova "+usageDate(reset)));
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

new MutationObserver(updateView).observe(canvas,{attributes:true,attributeFilter:["data-renderer"]});
function updateView(){
  const btn=$("view");
  if(!btn)return;
  const supported=typeof setViewChoice==="function";
  const forced2d=motionQuery.matches||!supported;
  const is2d=forced2d||canvas.dataset.renderer==="2d";
  if(!forced2d&&!canvas.dataset.renderer){
    btn.firstElementChild.textContent="…";
    btn.disabled=true;
    btn.title="Carregando a vista do escritório";
    btn.setAttribute("aria-label",btn.title);
    return;
  }
  btn.firstElementChild.textContent=is2d?"2D":"3D";
  btn.disabled=motionQuery.matches;
  btn.title=motionQuery.matches
    ?"Vista 2D estática (movimento reduzido pelo sistema)"
    :is2d?"Vista 2D ativa — clique para voltar ao 3D":"Renderização 3D ativa — clique para a vista 2D";
  btn.setAttribute("aria-label",btn.title);
}
$("view").addEventListener("click",()=>{
  if(typeof setViewChoice!=="function")return;
  setViewChoice(canvas.dataset.renderer==="2d"?"auto":"2d");
  updateView();
});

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
  updateView();
  if(stopScene)restartScene();
});
updatePause();
updateView();
measure();
document.fonts.load('20px "IBM Plex Sans"').then(()=>{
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
