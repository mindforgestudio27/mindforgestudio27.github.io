{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join()+')';

/* A canvas that fits its box, and only runs while it is on screen */
function stage(c,draw,resize){
  const s={c,g:c.getContext('2d'),w:0,h:0,on:false,last:0};
  const fit=()=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width||!r.height)return;s.w=r.width;s.h=r.height;c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);s.g.setTransform(d,0,0,d,0,0);resize&&resize(s);draw(s,0,performance.now()/1000)};
  const loop=t=>{if(!s.on)return;const dt=Math.min(.05,(t-s.last)/1000||0);s.last=t;draw(s,dt,t/1000);requestAnimationFrame(loop)};
  new ResizeObserver(fit).observe(c);
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!s.on){s.on=true;s.last=performance.now();requestAnimationFrame(loop)}else if(!v)s.on=false}).observe(c);
  s.fit=fit;return s;
}

/* 1. The forge */
{
const HOT=[[255,240,205],[255,150,50],[255,84,20]],COOL=[[196,176,255],[176,190,255],[147,236,246]];
let hot,cool,glowH,glowC,heat=calm?0:1,swing=0,since=0,shake=0,flash=0,sparks=[],L={};
const text=document.querySelector('.heroText'),img=new Image();img.src='logo.webp';
const tint=cols=>{const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const x=k.getContext('2d'),g=x.createLinearGradient(0,0,k.width,k.height*.4);cols.forEach((c,i)=>g.addColorStop(i/2,'rgb('+c+')'));x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=g;x.fillRect(0,0,k.width,k.height);return k};
const halo=new Image();halo.src='glow.webp';
const soft=c=>{const o=document.createElement('canvas');o.width=halo.width;o.height=halo.height;const x=o.getContext('2d');x.drawImage(halo,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,o.width,o.height);return o};
const place=s=>{const side=s.w>=640&&s.w>s.h||s.w>=900,cx=side?s.w*.755:s.w/2,room=side?s.w*.43:s.w*.86,end=side?s.h*.93:text.offsetTop+text.querySelector('h1').offsetTop-s.h*.03,space=end-(side?s.h*.14:70),lw=Math.min(room,space/.95,1050),lh=lw*.597,aw=lw*.62,floor=side?end:end-Math.max(0,space-lw*.95)*.3,top=floor-aw*.42;L={cx,lw,lh,ly:top-lh-lw*.085,aw,floor,top}};
function burst(x,y,n,p){for(let i=0;i<n&&sparks.length<420;i++){const a=-Math.PI/2+(Math.random()-.5)*2.5,v=(120+Math.random()*560)*p;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,k:.55+Math.random()*1.1,s:.8+Math.random()*2.2})}}
function anvil(g){const {cx,top,aw,floor}=L,h=floor-top,X=u=>cx+u*aw,Y=v=>top+v*h;
  const body=()=>{g.beginPath();g.moveTo(X(-.34),Y(0));g.lineTo(X(.42),Y(0));g.lineTo(X(.42),Y(.26));g.quadraticCurveTo(X(.2),Y(.3),X(.17),Y(.5));g.quadraticCurveTo(X(.18),Y(.72),X(.34),Y(.8));g.lineTo(X(.34),Y(1));g.lineTo(X(-.3),Y(1));g.lineTo(X(-.3),Y(.8));g.quadraticCurveTo(X(-.14),Y(.72),X(-.13),Y(.5));g.quadraticCurveTo(X(-.16),Y(.34),X(-.34),Y(.3));g.quadraticCurveTo(X(-.56),Y(.24),X(-.68),Y(.03));g.quadraticCurveTo(X(-.5),Y(.06),X(-.34),Y(0));g.closePath()};
  body();let q=g.createLinearGradient(0,top,0,floor);q.addColorStop(0,'#5a4d50');q.addColorStop(.3,'#383033');q.addColorStop(1,'#1d191b');g.fillStyle=q;g.fill();
  g.save();body();g.clip();q=g.createLinearGradient(X(-.3),0,X(.42),0);q.addColorStop(.55,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=q;g.fillRect(X(-.7),top,aw*1.2,h);
  q=g.createRadialGradient(cx,top,0,cx,top,aw*.6);q.addColorStop(0,`rgba(255,130,40,${.2+.6*heat})`);q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(X(-.7),top,aw*1.2,h);g.restore();
  g.fillStyle=rgb([190,170,168],[255,205,140],heat);g.beginPath();g.moveTo(X(-.34),Y(0));g.lineTo(X(.42),Y(0));g.lineTo(X(.42),Y(.045));g.lineTo(X(-.34),Y(.045));g.fill();
  g.fillStyle=rgb([120,96,100],[255,226,160],heat);g.beginPath();g.roundRect(cx+aw*.02,top-aw*.05,aw*.28,aw*.05,aw*.012);g.fill()}
function hammer(g){const {cx,top,aw}=L,k=swing>0?Math.sin(Math.min(1,(1-swing)/.42)*Math.PI/2):0,back=swing>0&&swing<.58?ease(1-swing/.58):0,a=mix(-1.75,0,swing>0?(swing>=.58?k*k:1-back):0),px=cx+aw*1.02,py=top-aw*.125;
  if(swing<=0)return;g.save();g.globalAlpha=clamp(1.9+a*1.1,0,1);g.translate(px,py);g.rotate(-a);const len=aw*.86,hh=aw*.15;
  let q=g.createLinearGradient(0,-aw*.03,0,aw*.03);q.addColorStop(0,'#9a6a45');q.addColorStop(1,'#5a3823');g.fillStyle=q;g.beginPath();g.roundRect(-len,-aw*.024,len+aw*.05,aw*.048,aw*.02);g.fill();
  q=g.createLinearGradient(-len-hh*.5,0,-len+hh*.5,0);q.addColorStop(0,'#8b7d80');q.addColorStop(.45,'#5e5255');q.addColorStop(1,'#2f282a');g.fillStyle=q;g.beginPath();g.roundRect(-len-hh*.45,-hh*.95,hh*.9,hh*1.45,hh*.12);g.fill();g.fillStyle='rgba(255,190,120,'+(.25+.6*heat)+')';g.fillRect(-len-hh*.36,hh*.42,hh*.72,hh*.08);g.restore()}
function draw(s,dt,t){const g=s.g;g.clearRect(0,0,s.w,s.h);
  if(!calm){since+=dt;if(since>3.4&&swing<=0)hit();if(swing>0){const b=swing;swing-=dt*1.75;if(b>.58&&swing<=.58)land()}heat=Math.max(0,heat-dt*.36);shake=Math.max(0,shake-dt*4);flash=Math.max(0,flash-dt*5)}
  const {cx,lw,lh,ly,top,aw}=L;let q=g.createRadialGradient(cx,top,0,cx,top,lw*.95);q.addColorStop(0,`rgba(255,110,30,${.16+.34*heat})`);q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(cx-lw,top-lw,lw*2,lw*2);
  if(hot&&glowH){const y=ly+Math.sin(t*1.1)*3*(calm?0:1)-shake*7,gx=cx-lw*.75,gy=y-lw*.25,gw=lw*1.5,gh=gw*332/450;g.globalAlpha=.5*heat;g.drawImage(glowH,gx,gy,gw,gh);g.globalAlpha=.16*(1-heat);g.drawImage(glowC,gx,gy,gw,gh);g.globalAlpha=1;g.drawImage(cool,cx-lw/2,y,lw,lh);g.globalAlpha=ease(heat);g.drawImage(hot,cx-lw/2,y,lw,lh);g.globalAlpha=1}
  anvil(g);hammer(g);
  g.globalCompositeOperation='lighter';g.lineCap='round';sparks=sparks.filter(p=>{p.l-=dt*p.k;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>L.floor&&p.vy>0){p.y=L.floor;p.vy*=-.38;p.vx*=.6}if(p.l<=0)return false;g.strokeStyle=p.l>.6?'#ffe9bd':p.l>.3?'#ffa040':'#d8480f';g.globalAlpha=Math.min(1,p.l*1.6);g.lineWidth=p.s;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.022,p.y-p.vy*.022);g.stroke();return true});g.globalAlpha=1;
  if(flash>0){q=g.createRadialGradient(cx+aw*.16,top,0,cx+aw*.16,top,aw*.5);q.addColorStop(0,`rgba(255,240,205,${flash*.9})`);q.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=q;g.fillRect(cx-aw,top-aw,aw*2,aw*2)}g.globalCompositeOperation='source-over'}
function land(){heat=1;shake=1;flash=1;burst(L.cx+L.aw*.16,L.top,85,clamp(L.lw/520,.6,1.15))}
function hit(){since=0;if(calm){heat=heat?0:1;s.fit();return}if(swing<=0)swing=1}
const s=stage($('forge'),draw,place);
img.onload=()=>{hot=tint(HOT);cool=tint(COOL);s.fit()};
halo.onload=()=>{glowH=soft('#ff7a26');glowC=soft('#9fb4ff');s.fit()};
$('forge').addEventListener('click',e=>{const r=e.target.getBoundingClientRect();if(!calm)burst(e.clientX-r.left,e.clientY-r.top,26,.6);hit()});$('strike').addEventListener('click',hit);
}

/* 2. A plain block of metal that twists as you scroll */
{
const N=12,quads=[];for(let f=0;f<6;f++)for(let i=0;i<N;i++)for(let j=0;j<N;j++){const P=(a,b)=>{const u=a/N*2-1,v=b/N*2-1;return[[u,v,1],[v,u,-1],[1,u,v],[-1,v,u],[v,1,u],[u,-1,v]][f]};const v=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],[a,b,c]=v,u=b.map((q,n)=>q-a[n]),w=c.map((q,n)=>q-a[n]);/* every face winds outward */if((u[1]*w[2]-u[2]*w[1])*a[0]+(u[2]*w[0]-u[0]*w[2])*a[1]+(u[0]*w[1]-u[1]*w[0])*a[2]<0)v.reverse();quads.push(v)}
let p=0,shown=-1;const li=[...$('steps').children],box=$('rule');
stage($('ingot'),(s,dt,t)=>{const r=box.getBoundingClientRect(),goal=calm?.5:clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);p+=(goal-p)*(dt?Math.min(1,dt*7):1);
  const k=p<.3?0:p<.68?1:2;if(k!==shown&&!calm){shown=k;li.forEach((e,i)=>e.classList.toggle('on',i===k))}
  const tw=ease(clamp((p-.24)/.34,0,1)),pl=ease(clamp((p-.62)/.3,0,1)),g=s.g,R=Math.min(s.w,s.h)*.235,time=calm?0:t,ry=.62+time*.22+p*2.2,rx=-.5,hop=pl*Math.abs(Math.sin(time*2.6)),sq=1-pl*.2*(1-Math.min(1,hop*4)),cy=s.h*.54-hop*s.h*.12;
  g.clearRect(0,0,s.w,s.h);
  const heat=clamp(Math.sin(clamp((p-.16)/.62,0,1)*Math.PI)*1.25,0,1);
  let q=g.createRadialGradient(s.w/2,cy,0,s.w/2,cy,R*2.5);q.addColorStop(0,`rgba(${rgb([150,130,255],[255,110,30],heat).slice(4,-1)},.34)`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,s.w,s.h);
  g.save();g.translate(s.w/2,s.h*.54+R*1.75);g.scale(1,.2);g.fillStyle=`rgba(0,0,0,${.5-hop*.28})`;g.beginPath();g.arc(0,0,R*(1.3-hop*.25),0,TAU);g.fill();g.restore();
  const cs=Math.cos(ry),sn=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
  const T=v=>{let[x,y,z]=v;const l=Math.hypot(x,y,z),b=pl*.55;x=mix(x,x/l*1.35,b);y=mix(y,y/l*1.35,b);z=mix(z,z/l*1.35,b);const a=y*tw*.95+pl*.35*Math.sin(time*2.600+y*2.2),c=Math.cos(a),d=Math.sin(a);[x,z]=[x*c-z*d,x*d+z*c];const pinch=1-tw*.2*(1-y*y);x*=pinch/Math.sqrt(sq);z*=pinch/Math.sqrt(sq);y*=(1+tw*.16)*sq;[x,z]=[x*cs-z*sn,x*sn+z*cs];[y,z]=[y*cx-z*sx,y*sx+z*cx];return[x,y,z]};
  const cold=[[70,58,66],[206,192,205]],fire=[[168,38,8],[255,214,130]],fin=[[88,66,190],[165,240,248]];
  quads.map(a=>{const v=a.map(T),[A,B,C]=v,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],wx=C[0]-A[0],wy=C[1]-A[1],wz=C[2]-A[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const n=Math.hypot(nx,ny,nz)||1;nx/=n;ny/=n;nz/=n;const mz=(v[0][2]+v[2][2])/2;return{v,z:mz,nz,l:clamp(.32+.62*(nx*-.45+ny*-.72+nz*.52),0,1)}}).filter(a=>a.nz>-.25).sort((a,b)=>a.z-b.z).forEach(({v,l})=>{const base=[0,1,2].map(i=>mix(mix(mix(cold[0][i],cold[1][i],l),mix(fin[0][i],fin[1][i],l),pl),mix(fire[0][i],fire[1][i],l),heat*(1-pl*.55)));g.fillStyle=g.strokeStyle='rgb('+base.map(Math.round)+')';g.lineWidth=1;g.beginPath();v.forEach((e,i)=>{const f=4.6/(4.6-e[2]),X=s.w/2+e[0]*R*f,Y=cy+e[1]*R*f;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill();g.stroke()});
});
}

/* 3. The golf shot: a real Orbit Golf level, running on the game's own numbers */
{
const say=$('say'),c=$('golf'),pics=new Image();pics.src='planets.webp';
const PULL=2e7,MAXACC=2600,BR=14,MAXPOW=950,REST=.35,ICE=.45,STEP=1/240,RAD=Math.PI/180;
const LEVEL={start:-60,hole:-120,p:[{x:200,y:1080,r:100,m:1,i:1},{x:420,y:690,r:90,m:1.2,i:2},{x:500,y:290,r:120,m:1.1,i:0}]};
let wide,k,ox,oy,P,hole,ha,B,ball,st='rest',on=0,ang=0,back=[0,0],aim=null,trail=[],shots=0,wait=0,acc=0,slow=1,stars=[],pop=[],key={a:0,l:150,on:false};
const tell=(b,t)=>{say.innerHTML='';const e=document.createElement('b');e.textContent=b;say.append(e,t?' '+t:'')};
const stand=()=>{const p=P[on],d=p.r+BR;ball={x:p.x+Math.cos(ang)*d,y:p.y+Math.sin(ang)*d,vx:0,vy:0,rt:0,tt:0,ti:-1}};
const begin=()=>{on=0;ang=(LEVEL.start+(wide?90:0))*RAD;shots=0;st='rest';trail=[];aim=null;stand()};
function lay(q){const v=q.w>q.h*1.05,turn=v!==wide;wide=v;
  /* sideways screens get the same level turned on its side */
  P=LEVEL.p.map(p=>wide?{...p,x:1280-p.y,y:p.x}:p);B=wide?[-150,-150,1430,870]:[-150,-150,870,1430];ha=(LEVEL.hole+(wide?90:0))*RAD;const e=P[2];hole=[e.x+Math.cos(ha)*e.r,e.y+Math.sin(ha)*e.r];
  const X=wide?[60,1270]:[40,680],Y=wide?[50,650]:[20,1220],room=q.h-58;k=Math.min(q.w/(X[1]-X[0]),room/(Y[1]-Y[0]));ox=q.w/2-(X[0]+X[1])/2*k;oy=room/2-(Y[0]+Y[1])/2*k;
  if(!stars.length)for(let i=0;i<150;i++)stars.push([Math.random(),Math.random(),Math.random()*1.5+.4,Math.random()*TAU]);if(turn||!ball)begin()}
/* one physics step: 1 in the hole, 3 lost in space, 4 come to rest */
function step(b){const h=STEP;let ax=0,ay=0,t=-1;
  for(const p of P){const dx=p.x-b.x,dy=p.y-b.y,q=Math.max(dx*dx+dy*dy,1),d=Math.sqrt(q),a=Math.min(PULL*p.m/q,MAXACC);ax+=dx/d*a;ay+=dy/d*a}
  b.vx+=ax*h;b.vy+=ay*h;b.x+=b.vx*h;b.y+=b.vy*h;b.hit=0;
  P.forEach((p,i)=>{const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||1;if(d>=p.r+BR)return;const nx=dx/d,ny=dy/d;b.x=p.x+nx*(p.r+BR);b.y=p.y+ny*(p.r+BR);
    const vn=b.vx*nx+b.vy*ny;if(vn<0){if(vn<-120)b.hit=-vn;b.vx-=(1+REST)*vn*nx;b.vy-=(1+REST)*vn*ny}
    const n=b.vx*nx+b.vy*ny,f=Math.exp(-3.5*h);b.vx=n*nx+(b.vx-n*nx)*f;b.vy=n*ny+(b.vy-n*ny)*f;t=i});
  const sp=Math.hypot(b.vx,b.vy);if(Math.hypot(b.x-hole[0],b.y-hole[1])<26&&sp<380)return 1;
  if(t>=0){if(b.ti!==t){b.ti=t;b.tt=0}b.tt+=h;if(b.tt>3){const z=Math.exp(-Math.min(14,(b.tt-3)*7)*h);b.vx*=z;b.vy*=z}}else{b.ti=-1;b.tt=0}
  if(t>=0&&Math.hypot(b.vx,b.vy)<30){b.rt+=h;if(b.rt>.25)return 4}else b.rt=0;
  return b.x<B[0]||b.x>B[2]||b.y<B[1]||b.y>B[3]?3:0}
const power=v=>{const l=Math.hypot(v.x,v.y)||1,p=Math.min(l*4,MAXPOW);return{vx:v.x/l*p,vy:v.y/l*p,f:p/MAXPOW,l}};
function fire(v){aim=null;const a=power(v);if(a.l<15)return;back=[on,ang];Object.assign(ball,{vx:a.vx,vy:a.vy,rt:0,tt:0,ti:-1});st='fly';acc=0;slow=1;trail=[];shots++;tell('Flying.')}
const burst=(x,y,n,v)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());pop.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:['#ffd85a','#93ecf6','#fff','#ff8a3c'][i%4]})}};
function fly(dt){let r=0;if(slow===1){const b={...ball};for(let i=0;i<80;i++){const q=step(b);if(q===1)slow=.28;if(q)break}}
  acc+=dt*slow;while(acc>=STEP&&!r){acc-=STEP;r=step(ball);if(ball.hit)burst(ball.x,ball.y,7,ball.hit*.35)}
  trail.push([ball.x,ball.y]);if(trail.length>30)trail.shift();
  if(r===1){st='in';wait=0;burst(hole[0],hole[1],70,330);tell(shots===1?'Hole in one.':'It’s in.',shots===1?'You’re a natural.':`That took ${shots} shots. Can you do it in one?`)}
  else if(r===3){shots++;[on,ang]=back;st='rest';trail=[];stand();tell('Drifted into deep space.','One extra stroke. Go again.')}
  else if(r===4){on=ball.ti;ang=Math.atan2(ball.y-P[on].y,ball.x-P[on].x);st='rest';trail=[];stand();tell('Landed.','Play your next shot from here.')}}
function draw(q,dt,t){const g=q.g;g.clearRect(0,0,q.w,q.h);
  for(const[x,y,r,f]of stars){g.globalAlpha=calm?.7:.5+.4*Math.sin(t*1.3+f);g.fillStyle='#dfe6ff';g.beginPath();g.arc(x*q.w,y*q.h,r,0,TAU);g.fill()}g.globalAlpha=1;
  if(st==='fly')fly(dt);else if(st==='in'){wait+=dt;trail.shift();const z=Math.min(1,dt*10);ball.x+=(hole[0]-ball.x)*z;ball.y+=(hole[1]-ball.y)*z;if(wait>3.4)begin()}
  g.save();g.translate(ox,oy);g.scale(k,k);
  P.forEach((p,i)=>{for(let j=0;j<3;j++){const u=calm?(j+1)/4:(t*.16+j/3)%1;g.strokeStyle=`rgba(170,195,255,${.3*Math.min(u,1-u)*2})`;g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,p.r*(2.7-u*1.7),0,TAU);g.stroke()}
    const h=g.createRadialGradient(p.x,p.y,p.r*.9,p.x,p.y,p.r*1.4);h.addColorStop(0,['rgba(90,190,255,.45)','rgba(90,180,255,.42)','rgba(255,110,240,.4)'][p.i]);h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.beginPath();g.arc(p.x,p.y,p.r*1.4,0,TAU);g.fill();
    if(pics.complete&&pics.width)g.drawImage(pics,p.i*512,0,512,512,p.x-p.r,p.y-p.r,p.r*2,p.r*2);
    const d=g.createLinearGradient(p.x-p.r*.6,p.y-p.r*.7,p.x+p.r*.6,p.y+p.r*.8);d.addColorStop(.5,'rgba(5,8,30,0)');d.addColorStop(1,'rgba(5,8,30,.5)');g.fillStyle=d;g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill()});
  /* the Beacon */
  g.save();g.translate(hole[0],hole[1]);g.rotate(ha+Math.PI/2);const bl=170+(calm?0:Math.sin(t*3)*6);let b=g.createLinearGradient(0,0,0,-bl);b.addColorStop(0,'rgba(125,240,250,.75)');b.addColorStop(1,'rgba(125,240,250,.12)');g.fillStyle=b;g.beginPath();g.moveTo(-9,0);g.lineTo(-24,-bl);g.lineTo(24,-bl);g.lineTo(9,0);g.fill();
  b=g.createLinearGradient(0,0,0,-bl);b.addColorStop(0,'#fff');b.addColorStop(1,'rgba(200,250,255,.5)');g.fillStyle=b;g.beginPath();g.moveTo(-3,0);g.lineTo(-8,-bl*.8);g.lineTo(8,-bl*.8);g.lineTo(3,0);g.fill();
  g.fillStyle='#04060e';g.strokeStyle='#8ff2fb';g.lineWidth=4;g.beginPath();g.ellipse(0,2,29,11,0,0,TAU);g.fill();g.stroke();g.restore();
  /* the comet's fire */
  const n=trail.length;g.globalCompositeOperation='lighter';trail.forEach(([x,y],i)=>{const u=(i+1)/n;g.globalAlpha=u*u*.5;g.fillStyle=rgb([255,70,30],[255,215,110],u*u);g.beginPath();g.arc(x,y,3+u*21,0,TAU);g.fill()});g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const v=aim||(st==='rest'&&key.on&&document.activeElement===c?{x:Math.cos(key.a)*key.l,y:Math.sin(key.a)*key.l}:null);
  if(v&&st==='rest'){const a=power(v);if(a.l>15){const s={...ball,vx:a.vx,vy:a.vy,rt:0,tt:0,ti:-1};for(let i=0;i<340;i++){const r=step(s);if(s.ti>=0||r)break;if(i%12===11){g.globalAlpha=1-i/420;g.fillStyle='#fff';g.beginPath();g.arc(s.x,s.y,6-i*.008,0,TAU);g.fill()}}g.globalAlpha=1;
    const hue=187-187*a.f,ux=v.x/a.l,uy=v.y/a.l,z=Math.min(a.l,170)*.75,a0=Math.atan2(uy,ux);g.lineCap='round';g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=5+a.f*4;g.beginPath();g.moveTo(ball.x,ball.y);g.lineTo(ball.x-ux*z,ball.y-uy*z);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(ball.x-ux*z,ball.y-uy*z,11,0,TAU);g.fill();
    g.lineWidth=7;g.strokeStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(ball.x,ball.y,38,0,TAU);g.stroke();g.strokeStyle=`hsl(${hue} 100% 62%)`;g.beginPath();g.arc(ball.x,ball.y,38,a0+Math.PI-TAU*a.f,a0+Math.PI);g.stroke();
    g.save();g.translate(ball.x+ux*(58+a.f*14),ball.y+uy*(58+a.f*14));g.rotate(a0);g.fillStyle=`hsl(${hue} 100% 62%)`;g.beginPath();g.moveTo(22,0);g.lineTo(-10,-17);g.lineTo(-3,0);g.lineTo(-10,17);g.fill();g.restore()}}
  else if(st==='rest'){const u=calm?.4:(t*.8)%1;g.strokeStyle=`rgba(255,255,255,${.75*(1-u)})`;g.lineWidth=4;g.beginPath();g.arc(ball.x,ball.y,20+u*32,0,TAU);g.stroke()}
  const br=BR*(st==='in'?Math.max(0,1-wait*1.6):1);if(br>.5){const o=g.createRadialGradient(ball.x-4,ball.y-5,1,ball.x,ball.y,br);o.addColorStop(0,'#fff');o.addColorStop(1,'#c9cfe6');g.fillStyle=o;g.beginPath();g.arc(ball.x,ball.y,br,0,TAU);g.fill()}
  pop=pop.filter(p=>{p.l-=dt*1.1;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;g.globalAlpha=clamp(p.l*1.5,0,1);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,5,0,TAU);g.fill();return p.l>0});g.globalAlpha=1;g.restore()}
stage(c,draw,lay);
const world=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left-ox)/k,y:(e.clientY-r.top-oy)/k}};
const near=e=>{const p=world(e);return st==='rest'&&Math.hypot(p.x-ball.x,p.y-ball.y)<Math.max(95,58/k)};
let from=null;
/* only a touch that starts on the ball aims; anywhere else still scrolls the page */
c.addEventListener('touchstart',e=>{if(e.touches.length===1&&near(e.touches[0]))e.preventDefault()},{passive:false});
c.addEventListener('pointerdown',e=>{if(!near(e))return;c.setPointerCapture(e.pointerId);key.on=false;from=world(e);aim={x:0,y:0}});
c.addEventListener('pointermove',e=>{if(!aim)return;const p=world(e);aim={x:from.x-p.x,y:from.y-p.y}});
c.addEventListener('pointerup',()=>aim&&fire(aim));c.addEventListener('pointercancel',()=>{aim=null});
c.addEventListener('keydown',e=>{const m={ArrowLeft:['a',-.04],ArrowRight:['a',.04],ArrowUp:['l',5],ArrowDown:['l',-5]}[e.key];if(!m&&e.key!==' ')return;e.preventDefault();if(st!=='rest')return;if(!key.on){key.on=true;key.a=ang}else if(m){key[m[0]]+=m[1];key.l=clamp(key.l,20,238)}else fire({x:Math.cos(key.a)*key.l,y:Math.sin(key.a)*key.l})});
}

/* Gameplay clip plays only while it is on screen */
{const v=$('clip');if(calm)v.controls=true;else new IntersectionObserver(e=>e[0].isIntersecting?v.play().catch(()=>{v.controls=true}):v.pause(),{threshold:.25}).observe(v)}

/* What's in the game: drifts by itself, and waits while someone is touching it */
{
const box=$('strip'),list=box.firstElementChild,one=[...list.children];
if(calm)list.querySelectorAll('svg').forEach(s=>{s.setCurrentTime(1);s.pauseAnimations()});
else{
  for(let i=0;i<2;i++)one.forEach(e=>{const c=e.cloneNode(true);c.setAttribute('aria-hidden','true');list.append(c)});
  let pos=0,hold=0,over=false,on=false,last=0,drag=null;const wait=()=>{hold=performance.now()+1800};
  const run=t=>{if(!on)return;const dt=Math.min(.05,(t-last)/1000),len=list.scrollWidth/3;last=t;
    if(drag||over||t<hold)pos=box.scrollLeft;else{pos+=38*dt;box.scrollLeft=pos}
    if(pos>=len*2-1||pos<=0&&t<hold){pos+=pos<=0?len:-len;box.scrollLeft=pos;if(drag)drag.s+=drag.s<len?len:-len}
    requestAnimationFrame(run)};
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();pos=box.scrollLeft;requestAnimationFrame(run)}else if(!v)on=false}).observe(box);
  for(const n of['touchstart','touchmove','touchend','wheel','keydown'])box.addEventListener(n,wait,{passive:true});
  box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=true});box.addEventListener('pointerleave',()=>{over=false});
  box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){drag={x:e.clientX,s:box.scrollLeft};box.setPointerCapture(e.pointerId)}});
  box.addEventListener('pointermove',e=>{if(drag){box.scrollLeft=drag.s+drag.x-e.clientX;wait()}});
  for(const n of['pointerup','pointercancel'])box.addEventListener(n,()=>{drag=null});
}
}

/* 4. The river */
{
const hill=(g,s,y,a,f,p,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,s.h);for(let x=0;x<=s.w+12;x+=12)g.lineTo(x,y-a*(Math.sin(x*f+p)+.55*Math.sin(x*f*2.3+p*2)+.25*Math.sin(x*f*5.1+p)));g.lineTo(s.w,s.h);g.fill()};
const bark=[...Array(26)].map((_,i)=>[i/26*TAU+Math.sin(i*7)*.07,Math.sin(i*13.7)*.5+.5,Math.sin(i*5.3)*.5+.5]);
stage($('river'),(s,dt,t)=>{const g=s.g,{w,h}=s;if(calm)t=4;const hz=h*.56,sy=hz-h*.085-Math.min(w,h)*.05,sx=w*(w>700?.68:.6),sr=Math.min(w,h)*.11;
  let q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,'#f3c79a');q.addColorStop(.55,'#f8b27c');q.addColorStop(1,'#ffdca6');g.fillStyle=q;g.fillRect(0,0,w,hz+2);
  q=g.createRadialGradient(sx,sy,0,sx,sy,sr*5);q.addColorStop(0,'rgba(255,246,214,.95)');q.addColorStop(1,'rgba(255,220,160,0)');g.fillStyle=q;g.fillRect(0,0,w,hz);g.fillStyle='#fff6dc';g.beginPath();g.arc(sx,sy,sr,0,TAU);g.fill();
  hill(g,s,hz-h*.075,h*.030,.0042,1,'#e39a78');hill(g,s,hz-h*.032,h*.026,.0061,3.4,'#b9695b');hill(g,s,hz-h*.004,h*.014,.0105,.6,'#7c3f42');
  q=g.createLinearGradient(0,hz,0,h);q.addColorStop(0,'#f2b183');q.addColorStop(.3,'#a4605c');q.addColorStop(1,'#1a1113');g.fillStyle=q;g.fillRect(0,hz,w,h-hz);
  for(let i=0;i<34;i++){const u=i/34,y=hz+4+u*u*(h-hz),l=(30+u*170)*(.6+.4*Math.sin(i*9.1)),x=sx+Math.sin(i*4.7+t*.35)*(18+u*w*.24);g.globalAlpha=.55*(1-u);g.fillStyle='#ffe9bd';g.beginPath();g.ellipse(x,y,l,1.2+u*2.4,0,0,TAU);g.fill()}
  g.globalAlpha=1;
  const L=Math.min(w*.74,760),R=L*.082,cx=w/2+Math.sin(t*.25)*w*.025,cy=hz+(h-hz)*.46+Math.sin(t*.9)*3,spin=t*.55,tilt=Math.sin(t*.5)*.012;
  g.save();g.translate(cx,cy);g.rotate(tilt-.035);
  g.fillStyle='rgba(26,12,14,.45)';g.beginPath();g.ellipse(0,R*1.05,L*.54,R*.62,0,0,TAU);g.fill();
  const x0=-L/2,x1=L/2;g.beginPath();g.moveTo(x0,-R);g.lineTo(x1,-R);g.ellipse(x1,0,R*.42,R,0,-Math.PI/2,Math.PI/2);g.lineTo(x0,R);g.ellipse(x0,0,R*.42,R,0,Math.PI/2,-Math.PI/2);g.closePath();
  q=g.createLinearGradient(0,-R,0,R);q.addColorStop(0,'#c98a5c');q.addColorStop(.35,'#8a5238');q.addColorStop(1,'#3a1f1c');g.fillStyle=q;g.fill();g.save();g.clip();
  for(const[a,b,c]of bark){const f=a+spin,z=Math.cos(f);if(z<.05)continue;const y=-Math.sin(f)*-R;g.strokeStyle=`rgba(45,20,18,${.65*z})`;g.lineWidth=1+2.2*z;g.beginPath();const p=x0+b*L*.45,e=p+L*(.18+c*.4);g.moveTo(p,y);g.bezierCurveTo(mix(p,e,.33),y-R*.07,mix(p,e,.66),y+R*.07,e,y);g.stroke()}
  for(const[u,f0]of[[.24,0],[.62,2.4],[.8,4.4]]){const f=f0+spin,z=Math.cos(f);if(z<.1)continue;const y=Math.sin(f)*R;g.fillStyle='#4a2620';g.beginPath();g.ellipse(x0+u*L,y,R*.26,R*.2*z,0,0,TAU);g.fill();g.strokeStyle='#d9a06f';g.lineWidth=2;g.stroke()}
  g.restore();
  g.fillStyle='#e8b98a';g.beginPath();g.ellipse(x0,0,R*.42,R,0,0,TAU);g.fill();g.strokeStyle='#a56a45';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.ellipse(x0,0,R*.42*i/4,R*i/4,0,0,TAU);g.stroke()}g.beginPath();g.moveTo(x0,0);g.lineTo(x0+Math.sin(spin)*R*.4,-Math.cos(spin)*R*.95);g.stroke();
  g.restore();
  for(let i=0;i<5;i++){const u=(t*.16+i/5)%1;g.globalAlpha=.4*(1-u);g.strokeStyle='#ffe2bd';g.lineWidth=2;g.beginPath();g.ellipse(cx,cy+R*1.05,L*(.52+u*.16),R*(.7+u*1.4),0,.12*Math.PI,.88*Math.PI);g.stroke()}
  g.globalAlpha=1;for(let i=0;i<4;i++){const x=((i*.31+t*.008*(1+i*.3))%1.5-.25)*w,y=hz+(i-1.500)*h*.022;q=g.createRadialGradient(x,0,0,x,0,w*.34);q.addColorStop(0,'rgba(255,240,218,.5)');q.addColorStop(1,'rgba(255,240,218,0)');g.save();g.translate(0,y);g.scale(1,.1);g.fillStyle=q;g.fillRect(x-w*.34,-w*.34,w*.68,w*.68);g.restore()}
});
/* running water, made in the browser, only when asked for */
let ac,vol;const b=$('listen');b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A){b.textContent='Sound is not available here';return}ac=new A();const n=ac.sampleRate*6,buf=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=.985*l+.015*(Math.random()*2-1);d[i]=l*5}for(let i=0;i<3000;i++)d[i]=mix(d[n-3000+i],d[i],i/3000)}const src=ac.createBufferSource();src.buffer=buf;src.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.5;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.17;lg.gain.value=240;lfo.connect(lg).connect(f.frequency);vol=ac.createGain();vol.gain.value=0;src.connect(f).connect(vol).connect(ac.destination);src.start();lfo.start()}ac.resume();vol.gain.setTargetAtTime(on?.5:0,ac.currentTime,.5);b.setAttribute('aria-pressed',on);b.textContent=on?'Quiet the water':'Listen to the water'});
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
}

/* 5. Say hello: the form writes the email, the visitor's own mail app sends it */
{
const f=$('hello'),note=$('sent'),mail=$('email'),box=$('message');
const bad=(el,t)=>{note.textContent=t;el.setAttribute('aria-invalid','true');el.focus()};
f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f),get=n=>(d.get(n)||'').trim(),name=get('name'),from=get('email'),text=get('message');mail.removeAttribute('aria-invalid');box.removeAttribute('aria-invalid');
  if(!from||!mail.checkValidity())return bad(mail,from?'That email address doesn’t look right.':'Add your email so we can reply.');
  if(!text)return bad(box,'Write a few words first.');
  const a=document.createElement('a');a.href='mailto:mindforgestudio27@gmail.com?subject='+encodeURIComponent(d.get('topic')+(name?' from '+name:''))+'&body='+encodeURIComponent(text+'\n\n'+(name?name+'\n':'')+'Reply to: '+from);document.body.append(a);a.click();a.remove();
  note.textContent='Your email app should be open with the message ready. Press send there. If nothing opened, write to mindforgestudio27@gmail.com.'});
}
}
