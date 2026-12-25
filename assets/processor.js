/* Orthographic scene, projected from three independently moving rounded solids.
   All geometry, reflections, faces and moving light sources are drawn locally. */
(() => {
  'use strict';
  const canvas=document.getElementById('processor');
  const ctx=canvas && canvas.getContext('2d');
  if(!ctx || !window.Path2D || !Path2D.prototype.roundRect || !window.DOMMatrix) return;
  const art=canvas.parentElement;
  const hero=art.closest('.hero');
  const pi=Math.PI, tau=2*pi;
  const {sin,cos,max,min}=Math;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const rounded=(x,y,w,h,r)=>{
    const p=new Path2D(); p.roundRect(x,y,w,h,r);return p;
  };
  function stops(gradient,palette){
    palette.forEach((value,i)=>{
      if(Array.isArray(value)) gradient.addColorStop(clamp(value[0],0,1),value[1]);
      else gradient.addColorStop(i/(palette.length-1),value);
    });
    return gradient;
  }
  const line=(x,y,u,v,colors)=>stops(ctx.createLinearGradient(x,y,u,v),colors);
  const radial=(x,y,r,colors)=>stops(ctx.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(shape,fill,width=0,edge='') {
    if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
    if(width){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(shape)}
  }
  function ellipse(x,y,w,h,start=0,end=tau){
    const p=new Path2D();p.ellipse(x,y,w,h,0,start,end);return p;
  }
  function wash(x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    ctx.fillStyle=radial(0,0,1,[color, [0.52,color.slice(0,7)+'30'],color.slice(0,7)+'00']);
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function point(x,y,intensity=1){
    ctx.save();ctx.globalAlpha=intensity;
    wash(x,y,15,13,'#ff2224f0'); wash(x,y,21,2.1,'#ff3739d0');
    paint(ellipse(x,y,2.3,1.85),'#ffdfd5');ctx.restore();
  }

  // Project an X/Z plane and the near half of its extruded edge. For a rounded
  // square only three of the four corner arcs appear on the visible side.
  function plate(y,size,r,a,pitch){
    const ca=cos(a),sa=sin(a), d=size/2-r;
    const radius=d*(ca+sa)+r, corner=d*(ca-sa);
    function face(drop=0,inset=0){
      const s=size-2*inset;
      const plane=new Path2D();
      plane.addPath(rounded(-s/2,-s/2,s,s,max(r-inset,2)),new DOMMatrix([ca,sa*pitch,-sa,ca*pitch,0,y+drop]));
      return plane;
    }
    function side(top,bottom,inset=0){
      const path=new Path2D(), R=r-inset;
      function rim(up,offset){
        const arc=(x,z,b,e)=>path.ellipse(x,y+offset+pitch*z,R,R*pitch,0,b,e,up);
        const left=-radius+r, right=radius-r, mid=corner;
        if(up) {
          arc(left,mid,pi,a+pi/2);
          arc(mid,right,a+pi/2,a);
          arc(right,-mid,a,0);
        } else {
          arc(right,-mid,0,a);
          arc(mid,right,a,a+pi/2);
          arc(left,mid,a+pi/2,pi);
        }
      }
      rim(true,top);
      if(bottom!==undefined){rim(false,bottom);path.closePath()}
      return path;
    }
    return {face,side,radius,corner};
  }

  // Light stops move with the edge normals as the view turns.
  function polished(body,glass,phase) {
    const {radius:R,corner:m}=body;
    const f=clamp(.5+m/(2*R)+.017*sin(phase),.415,.585);
    if(glass) return line(-R,0,R,0,[
      [0,'#680308'],[.005,'#ff272b'],[.012,'#ffb1a5'],[.025,'#ff2628'],[.044,'#810006'],
      [.088,'#e90009'],[.103,'#ff272b'],[.127,'#710207'],[.24,'#590007'],
      [f-.14,'#99000a'],[f-.106,'#f11118'],[f-.073,'#a8000c'],[f-.042,'#ff1017'],
      [f-.022,'#fa4541'],[f-.006,'#ff9c8c'],[f+.006,'#ff4037'],[f+.031,'#c30008'],
      [f+.058,'#f6000b'],[f+.12,'#740108'],[.755,'#920005'],[.846,'#d2000a'],
      [.885,'#650005'],[.936,'#fd1d1b'],[.947,'#ff9086'],[.976,'#c50006'],[.994,'#ff4a4d'],[1,'#790309']
    ]);
    return line(-R,0,R,0,[
      [0,'#16171b'],[.009,'#494a53'],[.023,'#60616c'],[.05,'#24252a'],[.095,'#101114'],
      [.22,'#1e1d21'],[f-.115,'#36373e'],[f-.062,'#454650'],[f-.036,'#60626d'],
      [f,'#303136'],[f+.066,'#141418'],[f+.12,'#0c0d0e'],[.78,'#111217'],[.916,'#18191d'],
      [.947,'#383941'],[.981,'#272931'],[1,'#0d0e12']
    ]);
  }
  function bevel(body,isGlass) {
    const R=body.radius, f=.5+body.corner/(2*R);
    const tint=isGlass?'#ff383c':'#80828d';
    const dark=isGlass?'#930009':'#292930';
    return line(-R,0,R,0,[[0,tint],[.033,'#ffebe5'],[.068,tint],[.13,dark],
      [.225,'#ffc3b5'],[.32,tint],[f-.046,dark],[f+.02,'#fff1ea'],[f+.08,tint],
      [.78,dark],[.86,tint],[.946,'#ffe7dd'],[.962,tint],[1,dark]]);
  }

  function housing(y,size,angle,pitch,h,time,base) {
    const b=plate(y,size,55,angle,pitch);
    const side=b.side, rim=bevel(b,false), R=b.radius;
    paint(side(0,h),polished(b,false,time));
    paint(side(h-8,h-3),null,1.3,'#0004');
    paint(side(h-4,h),'#090a0e99');
    paint(side(h),null,1.7,'#060708b0');
    paint(side(0,7),'#08090d9e');
    paint(side(1),null,1.8,rim);
    paint(side(7),null,1.3,'#ffffff30');
    paint(side(10,base?16:13), '#110d12',1.1,'#06070b');
    const strip=base?13:11.5;
    paint(side(strip),null,10,'#ff181a22');
    paint(side(strip),null,3.4,line(-R,0,R,0,['#ce1417','#f52c2f','#ff5949','#ff2027','#b0000a']));
    paint(side(strip),null,1.35,line(-R,0,R,0,['#ff7164','#fff2c9','#f81e25','#ffe8dc','#f52322']));
    if(base){
      const d=pitch*sin(angle)/cos(angle);
      ctx.save();ctx.clip(side(18,h-4));
      for(let n=0;n<3;n++){
        const x=-140+n*11, z=y+pitch*(size/2/cos(angle))+d*x+30;
        paint(ellipse(x,z,2.6,3.15),n===2?'#ff403f':'#141418',1,'#050507');
      }
      ctx.restore();
    }
    const face=b.face();
    paint(face,line(-R,y-80,R*.7,y+90,['#4d4c54','#1f2127','#292a31','#111216']),2.3,rim);
    paint(b.face(-1,6),line(0,y-105,0,y+144,['#24252a','#111115','#393338','#17171c']),1.2,'#09090e');
    ctx.save();ctx.clip(face);
    wash(-15,y+16,R*1.12,134,'#030407fa');
    wash(0,y+78,R*.77,50,'#ff1e21a9');
    wash(R*.82,y-2,73,38,'#ff11168d');
    wash(-R*.78,y,74,33,'#f60c1898');
    paint(b.face(-1,16),null,1.6,'#ff384a66');
    ctx.restore();
    paint(side(0),null,1.35,rim);
    return b;
  }

  // Three separate chrome inlays form the EduDare emblem.
  function insignia(y,angle,pitch,time){
    const a=angle-.73;
    const ca=cos(a), sa=sin(a);
    function shape(offset){
      const path=new Path2D();
      for (let n=0;n<3;n++){
        const dx=-92+(1-n)*25, dz=-86+68*n, w=n===1?133:181;
        const p=new Path2D();
        p.moveTo(dx+15,dz);p.lineTo(dx+w+15,dz);p.lineTo(dx+w-10,dz+39);p.lineTo(dx-10,dz+39);p.closePath();
        path.addPath(p,new DOMMatrix([ca,pitch*sa,-sa,pitch*ca,0,y+offset]));
      }
      return path;
    }
    ctx.lineJoin='round';
    paint(shape(3),'#50020590',4,'#4b000537');
    for(let i=0;i<5;i++){
      paint(shape(-i),line(-96,0,108,0,['#ffe2cb','#ae7067','#e2aba0','#793c35','#ffc8ad']),1,'#daa899');
    }
    const light=sin(time)*52;
    paint(shape(-6),line(-110+light,y-60,137+light,y+96,['#f8e6d9','#ffffff','#f3ede9','#fffdf6']),1.65,'#fff8ee');
  }
  function glassLid(y,a,pitch,h,t) {
    const b=plate(y,351,54,a,pitch), R=b.radius, f=b.corner, rim=bevel(b,true);
    const outline=b.face();
    paint(b.side(0,h),polished(b,true,t),1.5,'#ff171e');
    paint(b.side(h-6,h),'#ff484747');
    paint(b.side(h-1),null,2.4,rim);
    paint(b.side(h-6),null,1.25,'#ffb4aa70');
    paint(b.side(5,10),'#73000955');
    paint(b.side(7),null,1.4,'#ff695f66');
    paint(outline,line(-R,-5,R,450,['#ff4843','#ad000d','#690007','#b60110','#f32125']),3.4,rim);
    paint(b.face(0,5),line(-120,y-90,100,y+125,['#ff211c','#ba0e15','#7e010d','#d00810']),1.4,'#870406');
    ctx.save();ctx.clip(b.face(0,7));
    const shift=46*sin(t);
    wash(shift-110,y-120,230,150,'#ff4a3ea8');
    wash(100,y-25,229,175,'#460009c1');
    wash(f,y+R*pitch-5,142,62,'#ff160ada');
    const sheen=line(-220+shift,y-80,220+shift,y+40,[[0,'#ffffff00'],[.25,'#ffb29324'],[.44,'#ffdadd03'],[.88,'#ff302800'],[1,'#ffeeef28']]);
    paint(outline,sheen);
    ctx.restore();
    paint(b.face(0,8),null,1.9,line(-R,0,R,0,['#ffb5ab','#ff493d','#f32c28','#ffd5c0','#ee140e']));
    paint(b.side(1),null,3.2,rim);
    paint(b.side(4),null,1,'#ffaaaaac');
    const tip=y+R*pitch;
    wash(f,tip+3,59,10,'#ff3629e8');
    wash(f,tip+2,33,2.2,'#ffece5fa');
    wash(-R+3,y+f*pitch,15,13,'#ff3429ad');
    wash(R-4,y-f*pitch,21,17,'#ff524683');
    insignia(y,a,pitch,t);
  } 

  function stage(t){
    const y=473;
    const g=line(-330,y-100,185,y+90,['#52566174','#2f323c40','#0d0e1266']);
    wash(6,y+31,358,161,'#040509b0');
    for(const r of [332,302,264]){
      const h=r*.445;
      paint(ellipse(0,y+2,r,h),null,1.6,'#ffffff12');
      paint(ellipse(0,y,r,h),null,2,g);
    }
    const R=302,H=R*.445;
    for(let i=0;i<3;i++) {
      const a=i*tau/3+t*.36;
      const x=R*cos(a),z=y+H*sin(a);
      for(let n=0;n<14;n++){
        const end=a-.025*n;
        paint(ellipse(0,y,R,H,end-.026,end),null,2,'rgba(255,49,51,'+(.87-.06*n)+')');
      }
      point(x,z);
    }
    for(let i=0;i<96;i++){
      const a=i*tau/96;
      const s=(i%4?3:7);
      ctx.beginPath();ctx.moveTo(319*cos(a),y+142*sin(a));ctx.lineTo((319+s)*cos(a),y+(142+.45*s)*sin(a));
      ctx.lineWidth=1.35;ctx.strokeStyle=i%4?'#ffffff21':'#ffffff52';ctx.stroke();
    }
    wash(-4,y+32,260,111,'#000000dc');
    wash(-10,y+47,242,92,'#ff0d131c');
    wash(0,y+103,172,30,'#ff141341');
  }

  let width=900,scale=1, t=0, enabled=document.documentElement.classList.contains('motion-on');
  const animateEntry=enabled;
  let px=0,py=0,bias=0,fly=0;
  const state={x:0,y:0,open:0,vx:0,vy:0,vopen:0};
  function step(key,destination,dt){
    const v='v'+key;
    state[v]+= (destination-state[key])*67*dt;
    state[v]*=Math.exp(-11*dt);
    state[key]+=state[v]*dt;
  }
  function draw(){
    ctx.setTransform(scale,0,0,scale,width/2,0);ctx.clearRect(-452,-1,904,673);
    const entrance=animateEntry ? Math.exp(-3.9*t)*cos(t*4.6) : 0;
    const yaw=.734+state.x*.24+.075*sin(t*.65)-.17*entrance;
    const pitch=.52+state.y*.06+.018*sin(t*.74);
    const along=Math.sqrt(1-pitch*pitch)/.854;
    const open=state.open;
    const center=337+6*sin(t*1.51)-14*entrance;
    const distance=103+4.5*sin(t*1.51-.8)+open*30+28*entrance;
    stage(t);
    wash(1,center,308,235,'#e5000828');
    const base=center+distance-10;
    const dy=sin(t*1.51-1.1)*3;
    housing(base,345,yaw,pitch,53*along,t,true);
    housing(center-10+dy,346,yaw+.016*sin(t*1.45),pitch,39*along,t,false);
    glassLid(center-10-distance, yaw+.015*sin(t),pitch,45*along,t*.92);
  }

  let visible=true, frame=0, last=0, mounted=false;
  function render(now){
    frame=0;
    if(!visible || document.hidden) return;
    const dt=last ? clamp((now-last)/1000,0,.044):0;
    if (dt && dt<.016) {frame=requestAnimationFrame(render);return}
    last=now;
    if (enabled) {
      t+=dt;
      fly=max(0,fly-dt);
      step('x',px,dt); step('y',py,dt);
      step('open',fly>0?1:bias,dt);
    }
    draw();
    if(enabled)frame=requestAnimationFrame(render);
  }
  function invalidate(){
    cancelAnimationFrame(frame);
    last=0;
    frame=requestAnimationFrame(render);
  }
  function resize(){
    const size=canvas.getBoundingClientRect().width;
    if(!size)return;
    width=Math.round(min(1740,size*clamp(window.devicePixelRatio||1,1.5,2.25)));
    if (mounted && canvas.width===width) return;
    scale=width/900;
    canvas.width=width;canvas.height=Math.round(670*scale);
    draw();
    art.classList.add('live');
    mounted=true;
    invalidate();
  }
  function track(e){
    if(!enabled || e.pointerType==='touch')return;
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width-.5;
    const y=(e.clientY-box.top)/box.height-.5;
    px=clamp(2*x,-1,1);
    py=clamp(2*y,-1,1);
    bias=clamp(1.25-3*Math.hypot(x,y),0,1)*.62;
  }
  function settle(){px=py=bias=0}
  hero.addEventListener('pointermove', track,{passive:true});
  hero.addEventListener('pointerleave',settle);
  hero.addEventListener('pointerdown',e=>{
    if (!enabled || e.target.closest('a,button')) return;
    const box=canvas.getBoundingClientRect();
    if (Math.abs((e.clientX-box.left)/box.width-.5)<.31) fly=.85;
  },{passive:true});
  document.addEventListener('edudaremotion', e=>{
    enabled=e.detail;
    if(!enabled)settle();
    invalidate();
  });
  document.addEventListener('visibilitychange',invalidate);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if(!visible)settle();
      invalidate();
    }).observe(hero);
  }
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(art);
  window.addEventListener('resize',resize,{passive:true});
  resize();
})();

