/* Claude · 橘子汽水与来信. Camera, shoreline and table have independent depth. */
function LakeScene(canvas,girl,picnic,settings,sound){
  'use strict';
  if(!sound)sound=()=>{};
  const ctx=canvas.getContext('2d',{alpha:false});
  const {min,max,abs,sin,cos,PI,hypot,pow,exp,floor,sqrt}=Math, tau=2*PI;
  const ink='#532d25', edge='#834630', honey='#ffb245', butter='#fff3c0', blush='#ff9481';
  let g=ctx,w,h,dpr,t=0,clock=0,m=1,px=0,py=0,ax=0,ay=0,depth=1;
  let cx,cy,unit,view,season=-1,skyMinute=-1,sky,shore,table,fringe,day,night;
  const hit={},fx=[],events={pet:-30,flower:-30,butterfly:-30,drink:-30,mail:-30,flowers:-30,book:-30,cookies:-30};
  const age=name=>clock-events[name];
  const clamp=(v,a=0,b=1)=>max(a,min(b,v));
  const lerp=(a,b,u)=>a+(b-a)*u;
  const smooth=v=>(v=clamp(v),v*v*(3-2*v));
  const impulse=(a,rate,decay)=>a>4?0:sin(rate*a)*exp(-decay*a);
  function generator(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
  const rand=generator(62018);
  function pen(){g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=true}
  function local(x,y,rot=0,s=1){
    g.save();g.translate(x,y);if(rot)g.rotate(rot);if(s!==1)g.scale(s,s);
  }
  function end(){g.restore()}
  function path(p,c,line,size=4){
    if(typeof p==='string')p=new Path2D(p);
    if(c){g.fillStyle=c;g.fill(p)}
    if(line){g.strokeStyle=line;g.lineWidth=size;g.stroke(p)}
    return p;
  }
  function oval(x,y,rx,ry,c,line,size=3,rot=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,tau);return path(p,c,line,size)
  }
  function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
  function box(x,y,a,b,r,col,line,sw=4){
    const p=new Path2D();
    p.moveTo(x+r,y);p.arcTo(x+a,y,x+a,y+b,r);p.arcTo(x+a,y+b,x,y+b,r);
    p.arcTo(x,y+b,x,y,r);p.arcTo(x,y,x+a,y,r);p.closePath();return path(p,col,line,sw);
  }
  function gradient(y1,y2,...colors){
    const f=g.createLinearGradient(0,y1,0,y2);
    colors.forEach((col,i)=>f.addColorStop(i/(colors.length-1),col));return f
  }
  function bake(x,y,bw,bh,fn,density=1){
    const c=document.createElement('canvas'),prev=g;
    c.width=Math.ceil(bw*density);c.height=Math.ceil(bh*density);g=c.getContext('2d');pen();
    g.scale(c.width/bw,c.height/bh);g.translate(-x,-y);fn();g=prev;
    return ()=>g.drawImage(c,x,y,bw,bh)
  }
  function light(col){
    return bake(-128,-128,256,256,()=>{
      const f=g.createRadialGradient(0,0,0,0,0,128);
      for(const [i,v] of [[0,'ff'],[.18,'df'],[.47,'79'],[.78,'20'],[1,'00']])f.addColorStop(i,col+v);
      rect(-128,-128,256,256,f)
    })
  }
  const warm=light('#ffdc83'),mist=light('#fffbdd'),shadow=light('#844625'),red=light('#ff8079');
  function spot(sprite,x,y,rx,ry,amount=1){
    if(amount<.001)return;local(x,y);g.globalAlpha*=clamp(amount);
    g.scale(rx/128,ry/128);sprite();end()
  }
  const heart=new Path2D('M0 -.48 C-.56 -1.28 -1.63 -.3 0 .93 C1.63 -.3 .56 -1.28 0 -.48Z');
  const shine=new Path2D('M0 -1 Q.12 -.14 .87 0 Q.12 .14 0 1 Q-.12 .14 -.87 0 Q-.12 -.14 0 -1Z');
  function glint(x,y,r,col='#fff9cb',a=0,line){
    if(r<.01)return;local(x,y,a,r);path(shine,col,line,.125);end()
  }
  function love(x,y,r,a=0,col='#ff9084'){
    if(r<.01)return;local(x,y,a,r);path(heart,col,'#993f2d',.108);oval(-.365,-.38,.13,.078,'#fff1dc',null,0,-.57);end()
  }
  function daisy(x,y,r,a=0,color='#fff8dd',line=edge,sw=.062){
    local(x,y,a,r);
    for(let i=0;i<9;i++){
      g.rotate(tau/9);oval(0,-.58,.208,.441,color,line,sw)
    }
    oval(0,0,.317,.317,honey,line,sw);oval(-.095,-.124,.115,.071,'#fff5ba',null,0,-.3);end()
  }
  const palettes=[
    {sky:['#a6d8eb','#f7dcca','#ffdbab','#fff4c3'],cloud:['#fff9da','#fff0cb','#ffc79d'],ridges:['#ebc6b6','#c9bdba','#9bada7'],shore:'#8ca18b',tree:'#78937a',roof:'#dc8162',sea:['#fee7bd','#b9deda','#8dcac8'],gleam:'#fff6c5',linen:['#fff7df','#f9a864','#ef9753'],sun:.335},
    {sky:['#86cef4','#a9e1f7','#c7edfc','#fff9de'],cloud:['#fffee9','#ffffff','#c2daf3'],ridges:['#b8d5e3','#90bfcd','#75adaf'],shore:'#7eae89',tree:'#60947d',roof:'#ed9866',sea:['#c8edf0','#89d9e5','#5ac4cf'],gleam:'#f5fff6',linen:['#fff8de','#efb36c','#f59c64'],sun:.25},
    {sky:['#383766','#6a669c','#b48eb3','#ffb599'],cloud:['#ffcea8','#dca4aa','#9c83ac'],ridges:['#ab85a1','#867598','#655e88'],shore:'#61567a',tree:'#504d71',roof:'#a2596c',sea:['#f4ad9b','#8377ab','#56578a'],gleam:'#ffddb3',linen:['#ffe3c4','#db8470','#bb6766'],sun:.203}
  ];
  const randomList=(n)=>Array.from({length:n},(_,i)=>({i,x:rand(),y:rand(),z:rand(),a:rand()*tau,r:rand()}));
  const ripples=randomList(345),points=randomList(102),drift=randomList(94);
  const clouds=Array.from({length:4},(_,i)=>({i}));
  function cloudShape(seed){
    const rng=generator(seed),bod=new Path2D(),rim=new Path2D();
    for(let i=0;i<13;i++){
      const x=i*29-176,y=-7-rng()*18,rr=19+sin((i+.2)*.24)*(32+rng()*45);
      bod.moveTo(x+rr,y);bod.ellipse(x,y,rr*1.15,rr,0,0,tau);bod.closePath();
      rim.moveTo(x+rr,y+10);rim.ellipse(x,y+10,rr*1.2,rr,0,0,tau);rim.closePath()
    }
    g.save();g.beginPath();g.rect(-232,-155,464,173);g.clip();
    path(bod,day.cloud[0]);path(rim,gradient(-100,13,day.cloud[0],day.cloud[1],day.cloud[2]));
    for(let i=0;i<12;i++){
      const x=i*27-165,y=-11+rng()*22,r=(.5+rng())*19;
      oval(x,y,r*1.8,r*.47,day.cloud[1]+'58')
    }end();
    for(let i=0;i<13;i++)oval(rng()*368-184,12+rng()*17,10+rng()*74,1+rng()*5,day.cloud[i%3]+'cf');
  }
  // The whole cycle is local civil time. No location or network is needed.
  // Each stop has a palette, night lighting amount and warm haze strength.
  const dawn={...palettes[0],sky:['#899ace','#e4b9d0','#ffc59f','#ffedbf'],
    cloud:['#fff1d5','#ffd2bd','#e5a5a1'],ridges:['#d69da4','#ad95a6','#8a90a1'],
    sea:['#ffd4aa','#ddbdcc','#8ab5c7'],shore:'#788680',tree:'#657679',roof:'#c4685c'};
  const sunset={...dawn,sky:['#908cc7','#f2a1a1','#ffac76','#fff0ac'],
    cloud:['#ffe8b6','#ffb18c','#e98a81'],sea:['#ffc087','#e29794','#937fa3'],gleam:'#ffde9e'};
  const midnight={sky:['#161e42','#263461','#484e89','#ac86ab'],cloud:['#aaa7d8','#7679af','#504d7d'],
    ridges:['#665888','#494f7b','#333e66'],shore:'#3d4567',tree:'#293356',roof:'#894c65',
    sea:['#847bb4','#44558b','#283560'],gleam:'#ddd9ff',linen:['#cca9a6','#a76773','#844e65']};
  const stops=[
    [0,midnight,1,.09],[240,midnight,1,.09],[310,palettes[2],.91,.28],
    [375,dawn,.32,.94],[455,palettes[0],.03,.82],[570,palettes[1],0,.3],
    [855,palettes[1],0,.3],[1020,palettes[0],0,.87],[1095,sunset,.28,1],
    [1170,palettes[2],.95,.36],[1320,midnight,1,.09],[1440,midnight,1,.09]
  ];
  function blend(a,b,q){
    if(q<=0)return a;if(q>=1)return b;
    if(Array.isArray(a))return a.map((c,i)=>blend(c,b[i],q));
    const rgb=[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),q)));
    return '#'+rgb.map(c=>c.toString(16).padStart(2,'0')).join('')
  }
  function daylight(minute){
    if(season!==3){
      night=season===2?1:0;
      day={...palettes[season],haze:season===0?.87:night?.37:.3};
      return;
    }
    const i=stops.findIndex(row=>row[0]>minute);
    const [start,p1,n1,h1]=stops[i-1],[finish,p2,n2,h2]=stops[i];
    const u=smooth((minute-start)/(finish-start));
    day={haze:lerp(h1,h2,u)};night=lerp(n1,n2,u);
    for(const key of Object.keys(midnight))day[key]=blend(p1[key],p2[key],u);
  }
  function luminaries(sx,minute){
    const auto=season===3;
    // Keep the disk above the opening between the hills, moving on a vertical arc.
    const fraction=auto?(minute-364)/746:0;
    const sunY=auto?476-314*sin(PI*clamp(fraction)):day.sun*1000;
    const sunrise=auto?smooth((minute-337)/45)*(1-smooth((minute-1091)/45)):1-night;
    const lunarMinute=minute<720?minute+1440:minute;
    const moonPhase=clamp((lunarMinute-1124)/671);
    const moonY=auto?419-270*sin(PI*moonPhase):day.sun*1000;
    const moonlight=auto?smooth((lunarMinute-1124)/54)*(1-smooth((lunarMinute-1741)/54)):night;
    if(night>0){
      g.save();g.globalAlpha=night;
      for(const p of points){
        if(abs(p.x*view-sx)<50&&abs(p.y*327-moonY)<56)continue;
        oval(p.x*view,p.y*327,.6+p.z,.6+p.z,'#fff8cfaa');
        if(p.i%8===0)glint(p.x*view,p.y*327,2+5*p.r,'#fff7d6cc',p.z);
      }
      end()
    }
    if(sunrise>0){
      local(sx,sunY);g.globalAlpha=sunrise;
      spot(warm,0,0,431,305,day.haze);spot(mist,0,0,188,181,.91);
      oval(0,0,51,51,'#fffdea');oval(0,0,61,61,null,'#fffbe650',1.8);end()
    }
    if(moonlight>0){
      local(sx,moonY);g.globalAlpha=moonlight;
      spot(warm,0,0,340,251,day.haze);spot(mist,0,0,152,152,.39);
      oval(0,0,43,43,null,'#fffbe650',1.8);
      path('M10 -32 A33 33 0 1 0 32 9 A28 28 0 0 1 10 -32Z','#fffdea');
      glint(17,-14,9,'#fff2b7',.13);end()
    }
  }
  function makeWorld(minute){
    season=settings.sky;skyMinute=minute;daylight(minute);
    day.sail=blend('#fffcee','#ffe1c7',night);
    day.bird=blend('#fffef0','#ffdcbb',night);
    const W=view,sx=W*.169;
    const density=min(2.35,h*dpr/900,4770/(W+80));
    for(const c of clouds)c.sprite=bake(-264,-168,528,209,()=>cloudShape(414+c.i*963),1.2);
    sky=bake(-40,-32,W+80,565,()=>{
      rect(-40,-32,W+80,565,gradient(-12,488,...day.sky));
      luminaries(sx,minute);
      const rng=generator(297);
      for(let i=0;i<43;i++){
        const x=rng()*W,y=95+rng()*363;
        oval(x,y,8+rng()*110,rng()*3.4+.4,day.cloud[i%2]+'44',null,0,-.02)
      }
    },density);
    shore=bake(-48,215,W+96,569,()=>{
      const rng=generator(1001);
      // Distant headlands recede toward the sunlit gap on the left.
      for(let j=0;j<3;j++){
        const p=new Path2D();p.moveTo(-55,520);
        for(let x=-55;x<=W+64;x+=8){
          const u=x/W,d=min(1,abs(u-.169)*6.5);
          const y=469-(.05+.95*d)*(113-j*27+sin(x*.012+j*6.8)*24+cos(x*.026+j*3.3)*10+13*sin(x*.0065))+sin(x*.017+j*4)*5+6*j;
          p.lineTo(x,y+rng()*2.2)
        }
        p.lineTo(W+60,510);p.closePath();
        path(p,gradient(300,500,day.ridges[j],day.ridges[j],day.ridges[j]+'ce'));
      }
      spot(mist,sx,486,330,150,lerp(.73,.12,night));
      rect(-50,494,W+100,310,gradient(494,744,...day.sea));
      rect(-50,493,W+100,3,day.gleam+'ca');
      spot(mist,sx,529,185,224,.81*(1-night));
      spot(warm,sx,529,185,224,night*.38);
      // The little town and its lighthouse share a distant promontory.
      const port=W*.877;
      for(let i=0;i<160;i++){
        const x=port+(rng()-.33)*max(445,W*.27),y=507+rng()*50;
        const fac=(1-(y-507)/66);
        oval(x,y,rng()*47,1+rng()*2.6,i%3===0?day.roof+'35':day.shore+'3c')
      }
      function tree(x,y,z){
        local(x,y,0,z);oval(0,-19,6,24,day.tree);oval(-2,-23,3.5,18,day.shore);end()
      }
      const L=W-port;
      local(port,502);
      path('M-145 0 Q-122 -15 -70 -18 Q108 -53 '+(L+55)+' -66 V7 L-101 6Z',day.shore);
      for(let x=-110;x<L+45;x+=9){
        const y=-4-(x+110)*.09;
        oval(x,y,9+rng()*19,6+rng()*14,day.tree);
        if(rng()<.3)tree(x,y,.54+.7*rng())
      }
      for(let x=12;x<L+30;x+=27+rng()*10){
        const y=-14-x*.09;
        local(x,y,0,.64+.45*rng());
        rect(-14,-19,30,23,blend('#ffefca','#b78a99',night));rect(5,-19,11,23,blend('#e0ba99','#936c8c',night));
        path('M-18 -18 L-5 -32 H10 L20 -18Z',day.roof);rect(-8,-11,5,8,blend(day.tree,'#ffe989',night));
        rect(9,-12,4,6,blend(day.tree,'#ffd482',night));end();
        if(rng()<.65)tree(x+18,y+4,.55+rng()*.74)
      }
      local(-27,-8);
      path('M-15 0 L-9 -70 H10 L15 0Z',blend('#fff2d7','#efb096',night),day.tree,1.6);
      path('M-12 -49 H11 L13 -31 H-13Z M-15 -73 H15 V-67 H-15Z',day.roof);
      rect(-8,-86,16,14,day.gleam);path('M-8 -72 V-86 H8 V-72 M0 -86 V-70',null,day.tree,2.7);
      path('M-15 -85 L0 -99 L15 -85Z',day.roof,day.roof,2);
      path('M0 -97 V-104 M0 -56 V-60 M0 -12 V-20',null,day.tree,4);
      spot(warm,0,-77,50,32,.89*night);
      end();
      for(let i=0;i<32;i++){
        const x=-117+rng()*(L+155);
        oval(x,-1,12+rng()*20,3+rng()*14,i%2?day.tree:day.shore);
      }
      end();oval(port+61,511,211,2,day.gleam+'98')
    },density);
    table=bake(-48,695,W+96,343,()=>cloth(W),density);
    fringe=bake(-18,-18,450,340,()=>foliage(),density);
  }
  function landscape(){
    const W=view,fold=px*depth,F=py*depth;
    local(-3*fold,-3*F);sky();end();
    if(settings.clouds){
      const banks=[[.04,244,.72],[.29,290,.49],[.75,170,.94],[.96,286,.83],[.52,336,.62],[.13,137,.37],[.87,338,.44],[.41,207,.4]];
      banks.forEach(([u,y,s],i)=>{
        if(view<1000&&i%2)return;
        const band=W+570;
        const x=(u*W+285+t*(4.3+s*1.65)+i*8)%band-285;
        local(x-fold*6,y-F*6+sin(t*.37+i)*3*m,0,s);
        g.globalAlpha=clamp(lerp(.82,.48,night)*settings.clouds/100);
        clouds[i%4].sprite();end()
      })
    }
    local(-9*fold,-6*F);shore();
    if(settings.glow>0){
      const power=settings.glow/100;
      g.save();
      for(const {x,y,z,r,a,i} of ripples){
        const yy=501+pow(y,1.5)*218,dx=.169*W;
        const track=i%3===0,xx=track?dx+(x-.5)*(60+240*y):x*W;
        const sheen=.55+.45*cos(t*(1.16+z*2.24)+a);
        const u=xx+sin(t*.79+a)*10*m;
        g.globalAlpha=clamp(power*(.13+.75*sheen)*(track?1.22:.62));
        oval(u,yy+sin(t*.89+a)*1.8*m,(4+r*32)*(.52+sheen)*(.45+.74*y),.39+1.82*y,track?'#fffeed':i%4?day.gleam:day.tree);
        if(i%17===0||track&&i%8===0){
          g.globalAlpha=clamp(power*sheen);
          glint(u,yy,3+sheen*(r*10+4),'#fffeea')
        }
      }end()
    }
    for(let j=0;j<3;j++){
      const x=([.096,.846,.224][j])*W+sin(t*.083+3*j)*21*m,y=[598,596,537][j]+sin(t*1.82+j)*1.9*m;
      local(x,y,.041*sin(t*1.63+j)*m,[1,.72,.47][j]);
      oval(0,9,52,3,'#fffceccc');
      for(let i=0;i<6;i++)oval(6*sin(t*3+i),18+i*6,24-i*3,1.7,'#fffbe17a');
      path('M-40 -5 H39 L29 6 H-26Z',day.roof);path('M1 -4 V-89',null,day.tree,2.8);
      path('M-3 -83 L-4 -11 H-33Z M5 -76 Q33 -48 32 -12 H5Z',day.sail);
      path('M0 -88 L-19 -84 L0 -79Z',day.roof);end()
    }
    end();
    for(let i=0;i<4;i++){
      const u=i<2?.7:.225;
      const x=u*W+sin(t*.091+i*.25)*48*m+(i%2)*43,y=112+i*23+9*sin(.5*t+3*i)*m;
      local(x,y,-.18,.63+.45*(i%2));const lift=10+6*sin(t*3+i)*m;
      path('M-15 -'+lift+' Q-4 -7 0 0 Q5 -10 17 -'+lift,null,day.bird,3.3);end()
    }
    local(-17*fold,-8*F);table();end();
  }
  function cloth(W){
    // A foreshortened linen tablecloth, with a hand-stitched edge.
    const y=725,[paper,thread,stripe]=day.linen;
    rect(-54,y,W+110,330,paper);
    g.save();g.globalAlpha=.21;
    for(let i=0;i<7;i++){
      const yy=y+26*i+5.9*i*i;
      rect(-55,yy,W+116,14+5.7*i,thread);
    }
    for(let i=-ceilCount();i<ceilCount()+1;i++){
      const u=W*.5;
      const p=new Path2D();p.moveTo(u+i*82,y);p.lineTo(u+i*82+41,y);
      p.lineTo(u+i*130+65,1045);p.lineTo(u+i*130,1045);p.closePath();path(p,stripe);
    }
    function ceilCount(){return Math.ceil(W/158)+1}
    end();rect(-55,y,W+110,324,gradient(y,1049,'#fff8dfae','#fff7e244','#ffe6c002'));
    rect(-55,y-4,W+110,10,'#fff8e5');rect(-55,y+5,W+110,2,'#d8865d88');
    g.setLineDash([8,6]);path('M-48 737 H'+(W+48),null,'#df865c99',2);g.setLineDash([]);
    if(night>0){g.save();g.globalAlpha=night;rect(-55,y-4,W+110,335,'#67487138');end()}
  }
  function leaf(x,y,r,a,c,vein){
    local(x,y,a,r);path('M0 0 Q-.55 -.47 .04 -1 Q.51 -.36 0 0Z',c);
    if(vein)path('M0 0 Q-.11 -.35 .02 -.8',null,vein,.026);end()
  }
  function foliage(){
    const rng=generator(737);
    const colors=blend(['#8eaa77','#a7b873','#bccd86','#dae29a'],['#48455e','#56546c','#78707c','#b89993'],night);
    for(let i=0;i<3;i++){
      const x=55+i*74,y=167-i*52;
      for(let j=0;j<14;j++)oval(rng()*x,rng()*y,24+18*rng(),20+rng()*17,colors[2]);
    }
    for(let j=0;j<8;j++){
      const endX=50+j*45,endY=240*(1-j/8)+rng()*65-45;
      const branch=new Path2D();branch.moveTo(-15,-32);branch.quadraticCurveTo(endX*.73,15,endX,endY);
      path(branch,null,colors[0],4);
      for(let k=1;k<=10;k++){
        const f=k/10;
        const x=-15*(1-f)**2+endX*(1.46*f-.46*f*f),y=-32*(1-f)**2+30*f*(1-f)+endY*f*f;
        leaf(x,y,39+rng()*32,1.65+f*.49+(k%2?-.72:1.03)+.6*rng(),colors[floor(rng()*3)],colors[3]);
        oval(x+3,y+12,2.8,2.8,colors[3])
      }
    }
    for(const [x,y,r] of [[45,166,18],[115,94,24],[212,41,14],[31,39,16],[134,109,9],[189,25,10],[60,180,8],[303,44,10]]){
      daisy(x,y,r,rng(),blend('#ffffed','#efced3',night),null)
    }
  }
  function frameLeaves(){
    const width=min(1,view/1820);
    for(let i=0;i<2;i++){
      local(i?view+12: -10,-8,-.036+.023*m*sin(t*.56+i));
      g.scale((i?-1:1)*width*(i?1:.88),width*(i?1:.95));fringe();end()
    }
  }

  const picnicFlowers=bake(-78,-205,384,275,()=>{
    const rng=generator(879);
    for(let i=0;i<51;i++){
      const x=rng()*190, z=1-x/385;
      leaf(x,28+rng()*42,(86+rng()*157)*z,(rng()-.21)*1.7,
        ['#82a066','#9bb775','#c5cf7b','#96a755'][i%4],'#e4dc92')
    }
    for(const [x,y,r,c] of [[10,-129,48,0],[71,-98,39,1],[134,-34,49,0],[213,-17,24,1],[83,5,28,0],[9,-9,57,1],[147,-99,19,0],[267,10,22,0]]){
      daisy(x,y,r,rng(),c?'#ffc475':'#fffcef','#bb7b43',.042)
    }
  });
  function corners(){
    const s=min(1,view/2100);
    for(let i=0;i<2;i++){
      local(i?view+5:-12,1007,-.02+m*.023*sin(t*.9+2*i));
      g.scale(i?-s:s,s);picnicFlowers();end()
    }
  }
  // Rigid pieces pivot in illustration coordinates. Rebuild just the parts of the two
  // book spines occluded by the shoes, so the books stay still when she kicks her feet.
  const curlMask=new Path2D('M481 0 H751 V119 L608 119 L565 143 Q573 160 592 174 Q554 169 533 151 L484 141Z');
  const hem='M423 946 Q430 937 441 945 Q454 960 479 956 Q483 935 509 958 Q528 976 555 969 Q566 955 578 966 L596 978';
  const boots=new Path2D(hem+' C583 1016 539 1040 518 1086 Q528 1098 495 1124 C496 1139 477 1154 477 1167 L473 1211 Q470 1226 441 1228 C426 1247 365 1244 368 1206 Q368 1186 389 1170 L430 1100 L433 1065 Q381 1106 343 1196 Q335 1206 276 1168 Q262 1156 280 1127 Q289 1114 306 1110 L330 1082 Q313 1065 348 1054 L355 1042 Q352 1015 377 1019Z');
  const hair=bake(468,-2,292,194,()=>{g.clip(curlMask);g.drawImage(girl,0,0)});
  const feet=bake(251,935,365,316,()=>{
    g.save();g.clip(boots);g.drawImage(girl,0,0);end();path(boots,null,'#421f1b',5.3)
  });
  const base=bake(0,0,1254,1254,()=>{
    const mask=new Path2D();mask.rect(0,0,1254,1254);mask.addPath(curlMask);
    g.clip(mask,'evenodd');g.drawImage(girl,0,0);
    // Continue the gold tooling along each spine behind the swinging legs.
    const cover=new Path2D('M423 944 L597 977 Q592 1004 572 1037 Q544 1075 550 1095 L544 1133 Q509 1167 527 1254 H249 L249 1114 L312 1061 L325 1041 L340 1004 L379 1001Z');
    g.save();g.clip(cover);
    rect(240,939,365,163,'#918b6b');
    path('M314 1004 L600 1018',null,'#f9c77b',6);
    path('M217 1075 L608 1097 L612 1256 H212Z','#af5d3e');
    path('M217 1075 L608 1097',null,'#361813',7);
    path('M235 1099 L604 1120 M222 1210 L589 1227',null,'#fbc16e',6);
    path('M284 1079 L572 1095',null,'#371711',7);
    g.globalCompositeOperation='destination-out';
    path('M231 1224 L562 1237 V1255 H231Z','#fff');g.globalCompositeOperation='source-over';
    path('M231 1224 L562 1237',null,'#3e221d',8);end();
    path('M395 967 Q392 956 410 942 L434 941 L402 979Z','#ce9c83','#6b392a',3.3);
    path('M506 163 Q554 137 598 145 L592 176 L535 168Z','#fc915b');
    path('M498 168 Q547 137 597 145',null,'#43201b',8);
  });
  const skirt=bake(350,881,300,125,()=>{
    g.clip(new Path2D(hem+' L626 986 V878 H385 L388 948Z'));
    g.drawImage(girl,0,0);
  });
  // A closed-eye drawing for blink and smile frames. Its edges sit just below the fringe.
  const eyelids=bake(435,415,400,142,()=>{
    path('M440 485 L470 470 L493 465 L476 512 L443 495Z','#fc915c');
    path('M799 428 Q829 428 831 435 L809 462 L799 461Z','#fc905c');
    path('M495 460 Q537 453 572 457 Q590 479 610 486 L601 537 Q572 549 520 546 Q496 536 479 495 Z',gradient(455,550,'#fce8dc','#fde9dc','#fde3d5'));
    path('M679 454 Q701 428 790 428 L805 437 Q810 484 779 521 Q745 524 702 512 L690 493Z',gradient(420,532,'#fce8dc','#fce8dc','#fde5d7'));
    path('M456 461 Q464 482 479 498 M802 413 Q810 452 801 495',null,'#8d3821',5.4);
    path('M497 454 Q490 482 478 498 Q487 533 511 548 M778 421 Q792 432 805 434 Q813 498 777 530',null,'#4b2018',6);
    path('M567 449 Q586 474 608 484',null,'#53261b',5);
    path('M483 522 Q529 466 592 503 Q544 485 499 529 Q493 531 483 522 M703 486 Q735 434 800 475 Q794 485 787 485 Q743 453 703 486','#47211d');
  });
  function catEar(x,y,rot,flip){
    local(x,y,rot);g.scale(flip,1);
    const p='M-87 60 Q-73 -64 -36 -110 Q-9 -141 88 -31 M-44 29 Q-32 -43 -18 -54 Q0 -57 39 -20';
    path(p,null,'#fffbf2',31);path(p,null,'#ffae48',17);path(p,null,'#fff8e3',6);end()
  }
  function whiskers(x,y,s){
    local(x,y);g.scale(s,1);
    const p='M0 -10 L69 -30 M0 12 L62 22';path(p,null,'#fffbf1',27);path(p,null,'#ffae48',18);path(p,null,'#fffbe7',7);end()
  }
  function character(){
    const ag=age('pet'),bf=age('book'),flowerAge=age('flower');
    const nuzzle=impulse(ag,10,2.7),chuckle=impulse(bf,8,2.2);
    const quiet=settings.blink?m:0;
    const tilt=.005*quiet*sin(t*1.7)+.024*nuzzle;
    local(641,998,tilt);g.translate(-641,-998);
    base();
    const swing=quiet*(.051*sin(t*2.3)+.014*sin(t*4.6+.9))+.101*chuckle+.086*nuzzle;
    local(505,959,swing);g.translate(-505,-959);
    path('M421 921 L595 961 L589 979 Q513 955 504 964 Q462 944 416 956Z','#f8d1bc');
    spot(shadow,391,1153,153,92,.4);feet();end();
    skirt();path(hem,null,'#8c513b',3.1);
    local(558,155,quiet*(.051*sin(t*2.13)+.026*sin(t*3.38))+.29*impulse(ag,14,2.35)+.15*chuckle);g.translate(-558,-155);hair();end();
    const blinkPhase=t%11.37;
    const wink=settings.blink&&m>0&&[[2.74,.148],[6.73,.157],[7.04,.113],[10.92,.136]].some(([start,span])=>blinkPhase>=start&&blinkPhase<start+span);
    if(wink||ag<1.91)eyelids();
    if(ag<2.36){
      const f=clamp(min(ag*8,(2.36-ag)*2.3));
      spot(red,547,562,79,38,f*.68);spot(red,750,536,69,39,f*.67);
      g.save();g.globalAlpha=f;
      local(634,324,0,.81+.19*f+.075*nuzzle);g.translate(-634,-324);
      catEar(430,252,-.16+.12*nuzzle,1);catEar(760,195,.24-.11*nuzzle,-1);
      whiskers(483,543,-1);whiskers(803,499,1);end();end();
    }
    if(flowerAge<2){
      const p=clamp(flowerAge/1.85);
      local(845,258,tau*(1-(1-p)**3),1+.107*sin(p*PI));
      g.globalAlpha=clamp(min(11*p,(1-p)*6));
      daisy(0,0,113,0,'#ff9949','#52271c',.072);
      glint(-13,-12,22,'#fff9ba',p*3);end();
    }
    if(bf<2)spot(mist,665,810,100,101,.74*sin(PI*bf*.5));
    if(settings.glow>0){
      const phase=(t+.31)%5.8;
      if(phase<1.81)glint(555+16*sin(phase),751+8*cos(phase),21*sin(phase*PI/1.81),'#fff9b4',phase*.3);
    }
    end();
  }
  const glass=bake(-165,-440,345,447,()=>g.drawImage(picnic,0,0,651,887,-152,-434,319,434),1.95);
  const flowers=bake(-279,-500,560,505,()=>g.drawImage(picnic,774,0,1000,887,-277,-491,554,491),1.72);
  function jar(){
    const a=age('drink'),jolt=impulse(a,12,3.8);
    local(-40,1232,.066*jolt);hit.drink=[-40,1017];glass();
    for(let j=0;j<12;j++){
      const p=(t*.29+j*.37)%1, x=-101+(j*93)%161+sin(6*p+j)*4, y=-60-p*235;
      if(y< -160&&y>-218)continue;
      const r=(3+j%5)*sin(p*PI);
      oval(x,y,r,r,'#fff8e339','#fff9d4cc',1.8);
    }
    glint(-103,-260,13+4*m*sin(2.5*t),'#ffffff',-.15);
    if(a<2.56){
      for(let j=0;j<27;j++){
        const p=(a-(j%8)*.098)/(1.14+(j%6)*.14);
        if(p<0||p>1)continue;
        const x=-30+65*sin(7.76*j)+p*116*cos(j*4.32)+sin(9*p+j)*18,y=-327-p*(132+(j*103)%204);
        const r=(8+j%6*4.1)*pow(sin(p*PI),.55);
        if(j%7===0)love(x,y,r*1.15,sin(4*p)*.25);
        else{
          oval(x,y,r,r,'#fffcd55a','#fffbec',3.5);
          oval(x-r*.27,y-r*.38,r*.35,r*.16,'#fffeef',null,0,-.58)
        }
      }
    }
    end()
  }
  function basket(){
    const a=age('flowers'),jolt=impulse(a,11,3);
    local(1316,1235,.065*jolt);flowers();hit.flowers=[1316,1007];end()
  }
  function wing(side,beat){
    local(side*85,-9,side*beat);g.scale(side,1);
    path('M-13 30 Q70 63 83 18 Q111 10 113 -22 Q142 -40 131 -69 Q126 -79 111 -70 Q64 -44 -14 -56Z','#fff6de',ink,6);
    path('M79 17 Q58 26 34 14 M113 -21 Q74 -6 58 -13',null,'#d98957',4);end()
  }
  function envelope(){
    const a=age('mail'),open=smooth(min(a*2.4,(3.8-a)*1.5));
    const x=10+28*sin(t*.82)*m-19*px*depth,y=373+26*m*sin(t*1.55)-13*py*depth-16*open;
    hit.mail=[x,y];hit.open=open;
    local(x,y,-.16+.088*m*sin(t*1.64)+.13*open);
    const b=m*.19*sin(4.85*t)+.31*impulse(a,15,1.64);
    wing(-1,b);wing(1,b);
    const flapY=-78+103*cos(open*PI);
    box(-111,-76,222,156,16,'#ffdcac',ink,8);
    if(open>.5){
      path('M-107 -70 L-12 '+flapY+' Q0 '+(flapY-10)+' 13 '+flapY+' L108 -70Z','#f6ab68',ink,7);
      local(0,26-(open-.5)*190,.045);
      box(-95,-72,190,133,10,'#fffaf0',ink,6);
      daisy(-44,-27,27,0,'#ff9f43',edge,.08);
      path('M-1 -37 H65 M0 -17 H43 M-67 11 H59',null,'#dfac7c',7);end()
    }
    path('M-110 -67 L0 19 L110 -67 V68 Q110 78 97 78 H-96 Q-111 78 -111 64Z','#fff4cf',ink,7);
    path('M-102 71 L-23 4 M101 70 L22 3',null,'#a85432',5);
    if(open<=.5)path('M-106 -68 Q-106 -78 -94 -78 H96 Q107 -78 107 -67 L12 '+flapY+' Q1 '+(flapY+11)+' -12 '+flapY+'Z','#fff9e3',ink,7);
    love(0,11,35,.02,'#ff835c');end();
    if(open>0)love(x+109,y-141-43*open,36*open,.31)
  }
  function butterfly(x,y,speed,a,sz){
    local(x,y,a,sz);
    for(const sign of [-1,1]){
      local(0,0,sign*.26);g.scale(sign*(.68+.31*cos(speed)),1);
      path('M0 2 C4 -35 64 -59 45 -15 Q42 -8 31 -2 C62 16 25 53 0 8Z','#ffd787',edge,4.5);
      oval(29,-21,9,6,'#fffcdd',null,0,-.54);oval(20,14,6,6,'#fff5c6');end()
    }
    path('M-7 -21 Q1 -15 1 0 Q2 -17 9 -21 M0 0 V15',null,ink,4.8);end()
  }
  const glyph={
    C:'M23 -20 C10 -39 -24 -31 -24 0 C-24 32 9 40 24 19',
    L:'M-17 -28 V27 H23',A:'M-25 30 L-8 -22 Q0 -38 8 -22 L25 30 M-17 11 H17',
    U:'M-22 -28 V7 C-22 38 22 38 22 7 V-28',
    D:'M-21 -28 V28 H-5 C35 28 35 -28 -5 -28Z',
    E:'M21 -27 H-18 V28 H21 M-18 0 H13'
  };
  const cookies=Array.from('CLAUDE',(c,i)=>{
    const paint=bake(-75,-74,152,151,()=>{
      box(-63,-56,126,123,27,'#d88547',ink,6.8);
      box(-63,-64,126,121,27,'#ffcb7a',ink,6.3);
      box(-53,-54,106,100,21,i%2?'#ffdfad':'#fff5d9','#eea251',3.5);
      for(const u of [-1,1])for(const v of [-1,1])oval(u*39,v*34-4,3,3,'#e9aa74');
      local(0,-4);path(glyph[c],null,i%2?'#935030':'#a25c35',16);end()
    },1.4);
    return {x:476+i*140,y:[1262,1280,1291,1290,1278,1257][i],tilt:[-.16,.065,-.084,.113,-.083,.17][i],last:-20,paint}
  });
  let sequence=0,lastKey=-20,hover='';
  function biscuits(){
    if(!settings.keys)return;
    if(clock-lastKey>5)sequence=0;
    for(const [i,k] of cookies.entries()){
      const j=clock-k.last,party=age('cookies')-.085*i;
      const lift=impulse(j,12,4)*57+(party>0&&party<1.4?abs(sin(6*party))*72*exp(-party*1.4):0);
      const x=k.x-19*px*depth,y=k.y-8*py*depth-lift-8*(hover==='key'+i);
      hit['key'+i]=[x,y];
      spot(shadow,x+1,k.y+54,83,18,.46);
      local(x,y,k.tilt+.17*impulse(j,11,4));
      const lit=i<sequence||age('cookies')<3.2;
      if(lit)spot(warm,0,0,124,124,.93);
      k.paint();if(lit)glint(48,-50,17+4*sin(t*5+i),butter,.22,edge);end()
    }
  }
  const pollen=['#fff6cc','#ffe2a3','#ffbc68','#ffded0','#ffffff'];
  const petalShape=new Path2D('M0 -1 C1 -1 .72 .73 0 1 C-.83 .3 -.68 -1 0 -1');
  function petal(x,y,r,theta,c,turn){
    local(x,y,theta,r);g.scale(.3+.7*abs(cos(turn)),1);
    path(petalShape,c,'#c7755533',.09);
    path('M0 .85 Q-.13 .34 .05 -.5 Q.35 .22 0 .85','#ffe7be98');end()
  }
  function ambient(){
    if(settings.petals<1)return;
    const count=min(drift.length,Math.floor((24+7*view/1000)*settings.petals/100));
    for(let i=0;i<count;i++){
      const e=drift[i],v=(e.y+t*(.022+.053*e.r))%1;
      const x=((e.x*view+t*26+200+sin(t*1.44+e.a)*47+sin(e.a+.7*t)*87)%(view+330))-165;
      const y=v*1040-32;
      g.save();g.globalAlpha=clamp(min(v*8,(1-v)*7))*(.51+e.r*.43);
      if(i%4===0)glint(x,y,5+6*e.r+3*cos(t*1.5+e.a),'#fffdf1',e.a*.25);
      else if(i%4===1)oval(x,y,3+e.z*2,3+e.z*2,'#fffcd7be');
      else petal(x,y,6+9*e.z,t*.82+e.a+.3*sin(t*2),pollen[i%5],e.a+t*2.7);
      end()
    }
  }
  function scatter(x,y,n,kind,v0=180){
    for(let i=0;i<n;i++){
      const a=(i+rand()*.76)*tau/n,s=(.35+rand()*.77)*v0;
      const type=kind==='pet'?(i%2?'heart':'light'):kind==='daisy'?(i%2?'petal':'flower'):kind;
      const k=kind==='trail';
      fx.push({x,y,vx:cos(a)*s,vy:sin(a)*s-(k?29:121),type,color:pollen[floor(rand()*5)],a,
        age:0,life:(k?.44:1.25)*(1+rand()*.7),size:(k?9:17)*(1+rand()*.95)})
    }
    if(fx.length>115)fx.splice(0,fx.length-115)
  }
  function plane(){
    const a=age('book');
    if(a>=3.32)return;
    const q=a/3.32;
    function at(k){
      if(k<.54){
        const p=k/.54,r=1-p;
        return [r**3*664+3*r*r*p*1040+3*r*p*p*1405+p**3*1450,r**3*792+3*r*r*p*630+3*r*p*p*739+p**3*411]
      }
      const p=(k-.54)/.46,r=1-p;
      return [r**3*1450+3*r*r*p*1505+3*r*p*p*1145+p**3*825,r**3*411+3*r*r*p*104+3*r*p*p*193-p**3*161]
    }
    const [x,y]=at(q),[x1,y1]=at(q+.004);
    g.save();g.globalAlpha=clamp(min(9*q,8*(1-q)));
    const ribbon=new Path2D();for(let i=0;i<=48;i++)ribbon.lineTo(...at(max(0,q-.47+i*.47/48)));
    g.setLineDash([13,17]);path(ribbon,null,'#fffcf5',6);g.setLineDash([]);
    local(x,y,Math.atan2(y1-y,x1-x),.53+.49*sin(PI*q));
    g.scale(1,.75+.21*cos(4*PI*q));
    path('M113 0 L-70 26 L-77 -28Z','#e79151',ink,6);
    path('M113 0 L-108 -78 L-56 -10Z','#fffae1',ink,6);
    path('M113 0 L-56 -10 L-80 36Z','#f6b577',ink,5);
    path('M113 0 L-41 6 L-97 65Z','#fff6d7',ink,6);
    path('M-45 22 L-62 38',null,'#ff9e60',6);end();end()
  }
  function bursts(dt){
    plane();
    for(let i=fx.length-1;i>=0;i--){
      const e=fx[i],k=(e.age+=dt)/e.life;
      if(k>=1){fx.splice(i,1);continue}
      e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=exp(-.94*dt);e.vy+=(e.type==='heart'?-41:124)*dt;
      const r=e.size*clamp(min(.27+6*k,3*(1-k))),a=e.a+k*3;
      g.save();g.globalAlpha=clamp(2.1*(1-k));
      if(e.type==='heart')love(e.x,e.y,r,.45*sin(a));
      else if(e.type==='flower')daisy(e.x,e.y,r,a,e.color,edge,.082);
      else if(e.type==='petal'||e.type==='trail')petal(e.x,e.y,r,a,e.color,5*k+e.a);
      else glint(e.x,e.y,r,e.color,.72*a,edge);
      end()
    }
  }
  function finale(){
    const ageParty=age('cookies');
    if(ageParty>5.7)return;
    for(let i=0;i<42;i++){
      const f=points[i],p=(ageParty-f.y*1.55)/(2.86+1.21*f.r);
      if(p<=0||p>=1)continue;
      const x=lerp(cx*1000/h,f.x*(view+250)-125,1-(1-p)**3)+65*sin(p*8+f.a);
      const y=887-4*p*(1-p)*(560+442*f.z)+221*p;
      const r=min(1,view/1120)*(11+f.r*18)*clamp(min(7*p,5*(1-p))),a=p*6+f.a;
      const dist=hypot((x-cx*1000/h)/(231*unit*1000/h),(y-(cy-790*unit)*1000/h)/(167*unit*1000/h));
      if(dist<1)continue;
      g.save();g.globalAlpha=smooth((dist-1)*1.7);
      if(i%6===0)love(x,y,r,.51*cos(a));
      else if(i%3===0)glint(x,y,r,'#fff8c1',a,edge);
      else daisy(x,y,.91*r,a,['#ffab51','#fffce1','#ffcc78','#ffe5b3'][i%4],edge,.062);
      end()
    }
  }
  let trailX=-9999,trailY=-9999;
  function target(x,y){
    const near=(pt,rx,ry=rx)=>pt&&((x-pt[0])/rx)**2+((y-pt[1])/ry)**2<1;
    if(settings.keys){
      for(let i=0;i<6;i++){
        const p=hit['key'+i];if(p&&abs(x-p[0])<=66&&abs(y-p[1])<=67)return 'key'+i;
      }
    }
    if(near(hit.butterfly,80,72))return 'butterfly';
    if(near(hit.mail,213,104)||hit.open>.5&&near([hit.mail[0],hit.mail[1]-105],95,70))return 'mail';
    if(near([845,258],115))return 'flower';
    if(near([635,378],330,259)||near([616,96],125,92))return 'pet';
    if(near([606,793],186,99)||near([530,711],65,113))return 'book';
    if(near(hit.drink,143,218)||near([-145,898],42,114)||near([43,923],91,99))return 'drink';
    if(near([1316,1031],262,206)||(near(hit.flowers,252,266)&&!near([1316,865],148,60)))return 'flowers';
    return ''
  }
  function touch(x,y,click=false){
    if(!unit)return false;
    ax=clamp(2*x/w-1,-1,1);ay=clamp(2*y/h-1,-1,1);
    const u=(x-cx)/unit+636,v=(y-cy)/unit+1249;
    if(!click&&settings.trail&&hypot(x-trailX,y-trailY)>max(6,19*unit)*100/settings.trail){
      if(trailX>=0)scatter(u,v,1,'trail',38);trailX=x;trailY=y;
    }
    hover=settings.interact?target(u,v):'';
    if(!click||!hover)return !!hover;
    if(hover.startsWith('key')){
      const i=Number(hover.slice(3));
      lastKey=clock;cookies[i].last=clock;scatter(...hit[hover],6,'light',95);
      sequence=sequence===i?i+1:i===0?1:0;
      sound("cookie",i,sequence===6);
      if(sequence===6){events.cookies=clock;sequence=0}
      return true;
    }
    events[hover]=clock;
    sound(hover);
    if(hover==='pet'){scatter(319,182,4,'pet',154);scatter(951,216,5,'pet',176)}
    if(hover==='flower')scatter(845,258,11,'daisy',230);
    if(hover==='flowers')scatter(1316,908,21,'daisy',306);
    if(hover==='butterfly')scatter(...hit.butterfly,6,'light',116);
    return true;
  }
  function leave(){ax=ay=0;hover='';trailX=-9999;trailY=-9999}
  function resize(){
    w=max(1,innerWidth);h=max(1,innerHeight);view=w/h*1000;
    dpr=min(devicePixelRatio||1,2,5120/w,3200/h);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);pen();season=-1;
  }
  function frame(dt,minute){
    if(w!==innerWidth||h!==innerHeight||abs(dpr-min(devicePixelRatio||1,2,5120/w,3200/h))>.01)resize();
    m=settings.motion/100;clock+=dt;
    if(m)t+=dt;
    const response=1-exp(-dt*6);
    px+=(ax-px)*response;py+=(ay-py)*response;depth=settings.parallax/100;
    if(settings.sky===3){
      if(!Number.isFinite(minute)){
        const now=new Date();minute=now.getHours()*60+now.getMinutes()
      }
      minute=clamp(floor(minute),0,1439)
    }else minute=-1;
    // Only the solar minute, viewport or selected theme invalidates the scenery cache.
    if(settings.sky!==season||minute!==skyMinute)makeWorld(minute);
    g.setTransform(canvas.width/view,0,0,canvas.height/1000,0,0);
    landscape();frameLeaves();ambient();
    unit=min(h/1590,w/2140)*settings.scale/100;
    const center=w*.5+settings.offset/100*max(0,w*.5-unit*1025);
    cx=center-px*unit*depth*26;
    cy=h*.852-py*unit*depth*17;
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    local(cx,cy,0,unit);g.translate(-636,-1249);
    g.imageSmoothingQuality=unit*dpr<.81?'medium':'low';
    spot(shadow,674,1239,728,97,.46);spot(shadow,-52,1225,210,48,.5);spot(shadow,1300,1224,310,60,.5);
    character();basket();jar();envelope();
    const flutter=age('butterfly'),rise=flutter>3?0:sin(flutter*PI/3);
    const bx=1253+72*m*cos(t*.88)-158*rise,by=592+39*m*sin(t*1.78)-239*rise;
    butterfly(bx,by,10*t,-.28+.27*sin(t*2.05)*m,1.12);
    hit.butterfly=[bx,by];
    biscuits();bursts(dt);end();
    g.setTransform(canvas.width/view,0,0,canvas.height/1000,0,0);
    corners();finale();
    if(season===3&&night>0){
      g.save();g.globalAlpha=night*.116;rect(0,0,view,1000,'#26224d');end();
    }
  }
  resize();return {frame,touch,leave};
}
