/* All positions on the floating island are in the dragon illustration's own units. */
function DreamScene(canvas, dragon, settings, sound) {
  'use strict';
  if(!sound)sound=()=>{};
  const ctx = canvas.getContext('2d', {alpha:false});
  const {PI,sin,cos,abs,min,max,pow,exp,atan2,hypot} = Math, TAU = 2*PI;
  const clamp = (x,a,b)=>max(a,min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
  let seed=81993;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  let g=ctx, w=0,h=0,ratio=1, time=0, phase=0, dx=0,dy=0, aimX=0,aimY=0;
  let sky, lastSky=-1, x0=0,y0=0, unit=1, angle=0, pose=[], activeKey=-1, order=0, lastHit=-20;
  let petTime=-20, starTime=-20, moonTime=-20, pillowTime=-20, wishTime=-20, moveX=-999,moveY=-999;
  const strokes='#75618f',deep='#52385f',pale='#a18abd',cream='#fff1b9',gold='#ffda85',pink='#ffb6cb';
  function pen(c){c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'}
  function path(p,fill,line,width=6) {
    const b=typeof p==='string'?new Path2D(p):p;
    if(fill){g.fillStyle=fill;g.fill(b)}
    if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(b)}
    return b;
  }
  function oval(x,y,rx,ry,c,edge,sw=4,rot=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,TAU);path(p,c,edge,sw)
  }
  function fade(y0,y1,...colors){
    const f=g.createLinearGradient(0,y0,0,y1);
    colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f;
  }
  function local(x,y,a=0,s=1){g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1)g.scale(s,s)}
  function end(){g.restore()}
  // Cache painted details at illustration scale; shadows are sprites, without per-frame filters.
  function bake(x,y,width,height,paint,density=1){
    const c=document.createElement('canvas');c.width=Math.ceil(width*density);c.height=Math.ceil(height*density);
    const prev=g; g=c.getContext('2d');pen(g);g.scale(density,density);g.translate(-x,-y);paint();g=prev;
    return ()=>g.drawImage(c,x,y,width,height);
  }
  function light(col){
    return bake(-128,-128,256,256,()=>{
      const f=g.createRadialGradient(0,0,0,0,0,128);
      for(const [i,v] of [[0,'ff'],[.18,'da'],[.47,'73'],[.78,'1f'],[1,'00']])f.addColorStop(i,col+v);
      g.fillStyle=f;g.fillRect(-128,-128,256,256)
    })
  }
  const sun=light('#ffeb97'), milk=light('#fffcf7'), shadow=light('#9171c2'), rose=light('#ff939b');
  function spot(sprite,x,y,rx,ry,alpha){
    if(alpha<=.001)return;local(x,y);g.globalAlpha*=min(1,alpha);g.scale(rx/128,ry/128);sprite();end();
  }
  const shine=new Path2D('M0 -1 Q.12 -.16 .86 0 Q.13 .13 0 1 Q-.13 .14 -.86 0 Q-.12 -.16 0 -1Z');
  const heart=new Path2D('M0 -.43 C-.62 -1.2 -1.42 -.3 0 .86 C1.42 -.3 .62 -1.2 0 -.43Z');
  const starPath=new Path2D('M-15 -82 Q0 -104 15 -82 L39 -48 Q42 -43 50 -42 L82 -33 Q109 -27 91 -4 L67 25 Q62 30 62 38 L62 75 Q62 100 38 91 L8 79 Q0 75 -8 79 L-39 91 Q-62 100 -62 74 L-62 38 Q-62 30 -67 24 L-90 -4 Q-109 -26 -83 -34 L-49 -42 Q-43 -43 -39 -49Z');
  function glint(x,y,s,col,a=0,line=null){
    if(s<=.001)return;
    local(x,y,a,s);path(shine,col,line,.13);end();
  }
  function star(x,y,r,a=0,c=cream,edge=strokes,face=false,thick=6){
    local(x,y,a,r/100);path(starPath,c);
    g.save();g.clip(starPath);
    path('M-106 4 Q-50 99 23 63 Q111 27 75 -65 L121 -54 V112 H-100Z',c===cream?'#ffd999':'#b99ee732');
    oval(-28,-46,7,14,'#ffffffda',null,0,.65);oval(-47,-29,4,4,'#ffffffca');
    end();path(starPath,null,edge,thick*100/r);
    if(face){
      oval(-30,7,5,10,deep);oval(30,7,5,10,deep);
      path('M-8 17 Q0 27 8 17',null,deep,4.5);
      oval(-44,23,12,6,'#ffac9d');oval(44,23,12,6,'#ffac9d')
    }
    end();
  }
  const clouds=[0,1,2].map(i=>bake(-208,-115,416,205,()=>{
    const shapes=[
      'M-136 47 C-216 45 -205 -40 -127 -36 C-107 -83 -51 -99 -12 -69 C36 -124 120 -77 125 -29 C195 -36 227 40 143 47 C119 51 101 47 80 49 Q38 71 -14 51 Q-59 72 -103 49Z',
      'M-145 50 C-222 29 -196 -42 -113 -36 C-73 -120 42 -113 69 -51 Q138 -65 149 -14 C221 -4 210 62 130 52 Q59 65 0 54 Q-59 74 -99 48Z',
      'M-133 54 C-212 56 -213 -18 -142 -21 Q-125 -72 -57 -55 C-29 -110 82 -105 107 -40 C192 -41 220 38 156 46 Q103 58 65 48 Q0 73 -44 52 Q-73 62 -133 54Z'
    ];
    const p=new Path2D(shapes[i]);local(0,12);path(p,'#a79cdd4d');end();
    path(p,fade(-90,59,'#ffffff','#ffffff','#fcfaff'));g.save();g.clip(p);
    path('M-206 -52 C-210 60 -112 36 -100 32 Q-55 53 -16 38 Q30 58 85 38 C176 55 215 -21 216 -57 L248 105 H-230Z','#dcd5ff38');end();
  }));
  const cloudSlots=[[-.02,.27,.13],[.131,.72,.13],[.244,.093,.086],[.055,.94,.082],[.36,.789,.093],[.61,.925,.083],[.805,.145,.142],[.95,.487,.118],[.834,.81,.094],[.517,.41,.136],[.011,.077,.076],[.69,.617,.128]];
  const dust=Array.from({length:270},(_,i)=>({x:random(),y:random(),r:random(),a:random()*TAU,d:random(),i}));
  const skies=[
    ['#e6e3ff','#f3efff','#fff5fa','#fffdf6','#8971c4','#ffafbd','#ffd57b','#ffffff'],
    ['#d6edff','#eaf5ff','#f6f6ff','#fffbf5','#759be0','#ffabb9','#ffcf70','#ffffff'],
    ['#34345f','#605389','#af8db3','#e7abbe','#cec8ff','#ffd3de','#ffe392','#ffffff']
  ];
  function makeSky(){
    lastSky=settings.sky;
    const cs=skies[lastSky];
    sky=bake(0,0,w,h,()=>{
      g.fillStyle=fade(0,h,...cs.slice(0,3));g.fillRect(0,0,w,h);
      local(.5*w,h*.43); g.scale(w*.53,h*.73);
      let f=g.createRadialGradient(0,0,0,0,0,1); f.addColorStop(0,cs[3]+(lastSky===2?'37':'e6'));f.addColorStop(1,cs[3]+'00');
      g.fillStyle=f;g.fillRect(-1,-1,2,2);end();
    },min(1,ratio,2600/w));
  }
  function background(t,par,m){
    if(lastSky!==settings.sky)makeSky();
    sky(); const cs=skies[lastSky],night=lastSky===2;
    const k=min(h/1000,w/1100),warp=max(0,(w/h-1.4)*.07);
    if((settings.clouds/100)>0){
      let i=0;
      for(const [u,v,s] of cloudSlots){
        const z=.4+.6*(i%4)/3,band=w+550*k;
        const x=((u*w+275*k+t*(3+z*1.7)*k+60*k*m*sin(t*.036+i*7))%band)-275*k;
        const y=v*h+8*k*m*sin(.24*t+i*2)-20*k*z*par*dy;
        local(x-25*k*z*par*dx,y,0,(s+warp*.05)*k*3.63);
        g.globalAlpha=min(.96,(.47+z*.36)*(settings.clouds/100))*(night?.25:1);
        clouds[i++%3]();end();
      }
    }
    if((settings.sparkles/100)<=0)return;
    const n=min(dust.length,Math.floor((80+w/h*36)*(settings.sparkles/100)));
    g.save();
    for(let j=0;j<n;j++){
      const f=dust[j],a=f.a, z=.22+f.d*.78;
      const x=w*f.x+k*(sin(a+t*.23)*12*m-dx*par*40*z);
      const y=h*f.y+k*(cos(t*.26+a)*22*m-dy*par*33*z);
      const pulse=.6+.4*cos(t*(.86+f.d)*m+a), r=(1.4+f.r*3.1)*k;
      const col=cs[4+(j%4)];
      g.globalAlpha=min(1,(settings.sparkles/100)*2)*(.22+.53*pulse);
      if(j%3===0)glint(x,y,r*(1.5+pulse),col,.22*sin(a+t*.21*m));
      else if(j%8===1)oval(x,y,r+1,r+1,null,'#ffffff',1.8*k);
      else oval(x,y,r,r,col);
    }
    end();
  }
  // Satin ribbon passes behind the cloud. The tiny stitched line stays inside each fold.
  function ribbon(p,w=34,front='#d2c4ff'){
    const curve=new Path2D(p);path(curve,null,strokes,w+10);path(curve,null,front,w);
    g.setLineDash([12,14]);path(curve,null,'#fff9ffcf',3.2);g.setLineDash([]);
  }
  const orbit=bake(-264,0,2050,1330,()=>{
    ribbon('M295 1134 C-298 919 -275 595 97 466 S653 299 903 165 C1125 54 1373 2 1485 155 C1590 299 1675 663 1563 842 C1444 1036 1391 1169 1032 1151 C766 1136 549 1231 295 1134Z',30,fade(50,1192,'#d4c4fc','#b9b5f9','#d9bdf4'));
    local(-90,565,-.63);
    path('M-70 -18 Q-70 -31 -56 -31 H56 Q70 -31 70 -18 V18 Q70 31 56 31 H-56 Q-70 31 -70 18Z','#fffbff',strokes,6);
    path('M-36 -30 H36 V30 H-36Z','#ae98e2',strokes,5);
    glint(0,0,22,cream);oval(-52,0,5,5,pale);oval(52,0,5,5,pale);end();
  });
  const bow=bake(-227,-184,470,405,()=>{
    ribbon('M-10 9 C-51 70 -136 8 -154 90 S-100 178 -184 189',33,'#b5a2e9');
    ribbon('M13 9 C58 41 61 138 154 104 Q203 87 212 51',36,'#c5b2fa');
    const left='M-8 0 C-53 -33 -176 -50 -159 20 C-142 90 -34 77 -8 0Z';
    const right='M0 0 C-10 -78 27 -183 88 -125 C142 -73 76 -5 0 0Z';
    path(left,'#e7dffc',strokes,8);path(right,'#e7dffc',strokes,8);
    path('M-8 0 C-134 -19 -139 54 -84 61 C-143 78 -205 -27 -123 -26 Q-62 -32 -8 0Z','#ac98df',strokes,6);
    path('M0 1 C16 -93 69 -131 94 -70 C107 -106 81 -149 44 -136 C-11 -112 -10 -42 0 1Z','#b099e5',strokes,6);
    path('M-4 2 Q-100 113 -158 29 Q-170 14 -163 -3 Q-127 49 -4 2Z','#cab5f7',strokes,7);
    path('M-3 0 Q116 -30 86 -124 Q129 -93 97 -44 Q72 -2 -3 0Z','#d0baff',strokes,7);
    path('M-115 24 Q-96 28 -68 25 M38 -87 Q28 -73 22 -51',null,'#fefcff',5);
    star(0,0,48,.21,cream,deep,false,6);
  });
  const bed=bake(-122,378,1770,845,()=>{
    const outline='M85 993 C-55 1007 -131 859 -32 760 C-123 625 16 472 166 537 C220 375 441 386 552 501 Q715 437 854 562 C931 398 1131 416 1194 527 C1362 408 1599 544 1549 732 C1698 869 1529 1033 1392 996 C1339 1143 1151 1161 1049 1081 C984 1219 768 1211 683 1126 C584 1203 438 1198 362 1104 C243 1161 122 1093 85 993Z';
    const p=path(outline,fade(491,1145,'#fffaff','#fffefe','#fffdfc'));
    g.save();g.clip(p);
    path('M-50 619 Q-27 754 66 753 C-49 833 -1 1009 154 930 C181 1053 291 1071 382 1023 C481 1107 599 1083 691 1066 C802 1145 954 1110 1044 1009 C1190 1092 1332 1020 1366 907 C1466 942 1607 861 1548 732 L1690 731 L1685 1276 H-120 L-118 591Z','#ede7ff');
    path('M-56 640 Q-80 806 27 826 C-29 894 61 1009 118 961 Q247 1121 364 1080 Q520 1204 697 1100 C794 1191 989 1162 1040 1049 C1167 1148 1331 1065 1380 960 Q1494 971 1580 887 L1616 1219 H-93Z','#dacffa');
    path('M41 628 C149 519 293 625 312 705 Q287 573 106 564 M1360 731 Q1522 661 1547 721 Q1536 621 1451 615','#f1eaff');
    spot(shadow,768,841,755,252,.28);
    end();path(p,null,strokes,8);
    path('M85 993 Q113 991 141 977 M1393 995 Q1400 975 1396 952 M1549 732 Q1544 753 1530 773 M1049 1081 L1063 1054 M-32 760 Q-9 739 11 738',null,strokes,7);
    oval(80,889,17,10,'#fff');oval(1284,987,30,13,'#fff',null,0,-.39);
    glint(1450,860,39,cream,-.18,pale);glint(1495,814,17,'#e6d2ff',.22,pale);
    glint(1072,1020,29,'#f1dcff',.32,pale);oval(1109,1001,6,6,'#baa8e7');
  });
  const moon=bake(-159,-159,320,320,()=>{
    const m='M34 -124 C-98 -170 -189 7 -90 99 C-12 171 99 110 116 48 Q120 31 102 40 C-1 89 -73 -57 34 -105 Q56 -115 34 -124Z';
    const q=path(m,fade(-124,124,'#fff9d2','#fff0af','#ffdf98'));
    g.save();g.clip(q);
    path('M-106 -100 Q-146 56 -21 98 Q61 119 120 33 L112 137 H-147Z','#ffcf8d');
    path('M-119 -14 Q-107 -91 -41 -111',null,'#fffef3',12);
    end();path(q,null,strokes,7);
    path('M-62 23 Q-44 33 -36 17',null,deep,6);oval(-65,47,16,8,'#ffa593');
    oval(-93,-35,6,6,'#fffdf4');
  });
  // Rounded custom letterforms on five individual ceramic keycaps.
  const letters={
    A:'M-33 35 L-12 -26 Q0 -52 12 -26 L33 35 M-24 10 H24',
    S:'M27 -28 C-24 -56 -53 -4 0 0 C53 3 25 57 -30 28',
    T:'M-34 -31 H34 M0 -30 V35',
    R:'M-26 35 V-33 H4 C39 -33 39 7 5 7 H-23 M3 8 L32 36'
  };
  const caps=[[-18,991,-.34],[130,1097,.115],[301,1149,-.09],[480,1161,.145],[652,1141,-.16]].map(([x,y,a],i)=>{
    const c='ASTRA'[i],p= i%2===0;
    return {x,y,a,age:99,k:0,v:0,paint:bake(-110,-116,220,234,()=>{
      const key='M-83 -36 Q-83 -77 -42 -79 Q0 -81 42 -79 Q82 -77 82 -36 V42 Q82 82 42 84 Q0 87 -42 84 Q-83 82 -83 41Z';
      path(key,p?'#ddd2fa':'#b6a0e6',strokes,7);
      path('M-78 -38 Q-78 -73 -43 -75 Q1 -78 43 -75 Q77 -74 78 -37 V28 Q78 62 43 65 Q0 69 -42 65 Q-79 63 -78 26Z',p?'#fffeff':'#d9caff');
      path('M-62 -44 Q-61 -59 -39 -59 H-24',null,'#ffffffce',7);
      local(0,-6);path(letters[c],null,p?'#a08ac8':'#7e66ae',21);end();
    },1.15)};
  });
  // Rigid joints overlap under the back hair and skirt. Every frame samples the unchanged PNG.
  const wingEdge='M878 512 C913 515 950 512 967 534 C991 485 1059 486 1091 517 Q1092 502 1099 490';
  const lockEdge='M1177 628 C1272 667 1269 768 1185 790';
  const hemEdge='M1185 790 Q1208 812 1197 824 Q1238 837 1247 854';
  const pieces=[
    {name:'wing',box:[840,304,416,275],joint:[937,503],
     cut:'M925 311 H1254 V484 H1100 L1098 490 L1091 518 C1059 486 991 485 967 534 C950 512 913 515 878 512 C915 487 951 462 939 438 Q940 396 914 389 L925 366Z',
     sample:'M925 311 H1254 V477 H1106 L1095 495 L1082 502 C1043 476 982 487 964 524 Q937 510 894 506 Q939 477 944 441 L940 417 L914 389 L925 366Z',
     extend(){
       path('M914 477 Q990 429 1099 486 L1086 553 L940 565 L866 518Z',fade(471,545,'#e5d3f5','#e8d7f7'));
       path('M1106 475 Q1090 504 1088 544',null,'#412a4e',6);
     }},
    {name:'tail',box:[1124,317,412,581],joint:[1202,746],
     cut:'M1271 324 H1536 V880 L1263 874 L1247 854 Q1238 837 1197 824 Q1208 812 1185 790 C1269 768 1272 667 1177 628 L1212 602 L1236 486Z',
     sample:'M1271 324 H1536 V880 L1273 868 L1254 846 Q1240 833 1204 821 Q1212 813 1194 792 C1270 765 1278 674 1186 627 L1212 602 L1236 486Z',
     extend(){
       path('M1144 623 Q1209 641 1238 622 C1305 662 1346 801 1321 820 Q1262 853 1178 858Z',fade(637,858,'#faf4fc','#eddff7','#d3b9eb'));
       path('M1144 623 Q1209 641 1238 622 M1294 836 Q1253 853 1181 856',null,'#412a4e',7);
     }},
    {name:'curl',box:[302,72,195,190],joint:[376,230],
     cut:'M306 72 H496 V161 L422 188 L385 213 Q397 235 420 246 Q394 258 348 242 L309 227Z',
     sample:'M306 72 H496 V161 L422 188 L385 213 Q397 235 415 246 Q379 252 350 239 L309 227Z'}
  ];
  const core=bake(0,0,1536,1024,()=>{
    const mask=new Path2D();mask.rect(0,0,1536,1024);
    for(const part of pieces)mask.addPath(new Path2D(part.cut));
    g.save();g.clip(mask,'evenodd');g.drawImage(dragon,0,0);end();
    path('M934 425 C951 462 915 487 877 513',null,'#412a4e',6);
    path(wingEdge,null,'#412a4e',6.8);
    path(lockEdge,null,'#5b416d',5.1);path(hemEdge,null,'#412a4e',6.6);
    path('M345 253 Q376 214 404 204 L423 246 L390 257Z','#fff9ff');
    path('M340 259 Q371 225 403 205',null,'#412a4e',7);
  });
  for(const p of pieces){
    p.paint=bake(...p.box,()=>{
      if(p.extend)p.extend();
      g.save();g.clip(new Path2D(p.sample||p.cut));g.drawImage(dragon,0,0);end();
    });
  }
  function articulate(i,theta){
    const p=pieces[i],[x,y]=p.joint;
    local(x,y,theta);g.translate(-x,-y);p.paint();end()
  }
  function petSpring(age,duration,freq){
    return age>=duration?0:sin(age*freq)*exp(-5*age/duration);
  }
  // The plushie's outline follows the sleeping pose, including the nod when petted.
  const pillow=new Path2D('M235 818 Q241 781 313 727 Q320 632 382 625 Q431 624 476 663 L506 669 Q518 721 574 727 L597 757 Q561 825 607 857 Q598 896 634 924 Q608 953 516 925 L449 978 Q370 1026 344 896 Q226 878 235 818Z');
  function pillowReaction(){
    const age=time-pillowTime;
    if(age>=2.1)return;
    const strength=min(1,age*7,(2.1-age)*1.25);
    const beat=.78+.22*cos(9*age-1.5);
    g.save();g.clip(pillow);
    spot(sun,435,846,260,225,.39*beat*strength);
    spot(rose,378,826,55,35,.98*strength);spot(rose,544,781,48,33,.98*strength);
    glint(313,762,34*strength*beat,'#fffefa',.2);
    glint(418,922,23*strength*beat,'#fffefa',-.15);end();
    const rise=1-exp(-1.65*age);
    local(317-115*rise,790-170*rise+.7*sin(6*age),-.28+.18*sin(age*5),42*strength);
    path(heart,'#ffafc3','#bd749a',.1);oval(-.29,-.33,.12,.07,'#fff');end();
  }
  function sleeper(t,m){
    const age=time-petTime,nuzzle=petSpring(age,2,8.4);
    const breath=sin(t*1.64-.35)+.14*sin(t*3.28), tip=sin(t*1.21-1.4);
    const flutter=petSpring((t+5)%13.8,2.25,11.6);
    const tilt=.0105*m*breath+.031*nuzzle, lift=-4*m*breath+24*nuzzle;
    pose.sleeper={tilt,lift};
    local(423,909,tilt);g.translate(-423,-909+lift);
    articulate(1,m*(.073*tip+.018*sin(t*2.42-1.1))+.18*petSpring(age,2.8,7.1));
    articulate(0,m*(.04*sin(t*1.64-.95)-.024*tip-.105*flutter)-.215*petSpring(age,2.3,14));
    core();
    pillowReaction();
    articulate(2,m*(.063*sin(t*1.64-.9)+.046*tip)-.32*petSpring(age,2.6,12.4));
    const smile=age>2.4?0:min(1,age*6,(2.4-age)*1.2);
    if(smile>0){
      spot(rose,486,624,71,39,.78*smile);spot(rose,656,552,63,41,.78*smile);
      local(581,605,-.45);g.globalAlpha=min(1,smile*2);
      path('M-13 2 Q0 -2 12 2 Q9 14 0 14 Q-9 14 -13 2Z','#f599a0','#693e52',3.5);end();
    }
    end();
  }
  let swing=0,swSpeed=0;
  function pendants(t,m,dt){
    // Gravity and damping act on the ornaments, with short impulses on a tap.
    swSpeed+=(-16*sin(swing)-2.55*swSpeed+sin(1.82*t)*1.62*m)*dt;
    swing=clamp(swing+swSpeed*dt,-.68,.68);
    for(const [x,y,len,r,off] of [[1247,1080,154,53,0],[1422,957,168,41,2.3]]){
      const theta=swing*(.8+off*.14)+.077*sin(1.44*t+off)*m;
      local(x,y,theta);
      path('M0 -50 V'+len,null,strokes,5);oval(0,len*.34,12,12,'#fffcff',strokes,5);
      local(0,len*.63,PI/4);path('M-12 -12 H12 V12 H-12Z','#e1d2fc',strokes,5);end();
      star(0,len,r,.13*sin(t*1.3+off)*m,cream,strokes,false,5);end()
    }
  }
  const smallStar=bake(-131,-135,264,270,()=>star(0,0,107,0,cream,deep,true,7));
  function drawStar(t,par,m){
    const age=time-starTime,q=age<1?1-pow(1-age,3):1;
    const x=-124+22*m*sin(t*.81)-dx*27*par;
    const y=326+24*m*sin(t*1.62)-dy*29*par-92*sin(q*PI);
    pose.star=[x,y];
    spot(sun,x,y,196,190,.61*(settings.glow/100));
    local(x,y,-.17+.16*m*sin(t*1.18)+TAU*q,1+.13*sin(q*PI));
    smallStar();end();
    glint(x-92,y-60,27,'#fff',.15);glint(x+96,y+40,21,'#ffeca1',.2,strokes);
  }
  const zPath=new Path2D('M-15 -15 H16 L-16 15 H16');
  function snooze(t,m){
    if(!settings.sleepy)return;
    const sleep=clamp((time-petTime-1.08)*2,0,1);
    for(let i=0;i<3;i++){
      const p=((t/5.7+i/3+.22)%1),s=(.67+1.4*p);
      const x=96-83*p+sin(p*TAU)*18, y=414-363*p;
      local(x,y,.22*cos(p*TAU)-.23,s);g.globalAlpha=min(1,p*7,(1-p)*6)*sleep;
      path(zPath,null,'#9b86bd',14);path(zPath,null,'#fffaff',6.7);end()
    }
  }
  function keyboard(t,par,m,dt){
    if(!settings.keys)return;
    caps.forEach((key,i)=>{
      const phase=t*1.56-.68*i,age=key.age+=dt;
      key.v+=(-96*key.k-8.4*key.v)*dt;key.k+=key.v*dt;
      const x=key.x-29*dx*par+4*sin(phase*.5)*m;
      const y=key.y-28*dy*par+13*sin(phase)*m+key.k;
      pose[i]=[x,y];local(x,y,key.a+m*.05*cos(phase)+.0041*key.k);
      if((i<order&&time-lastHit<5)||time-wishTime<2.8||activeKey===i)spot(sun,0,0,155,152,.78);
      key.paint();
      if(i<order||age<.6||time-wishTime<2.8)glint(59,-65,20+3*sin(t*3),cream,.18,strokes);
      end();
    });
  }
  function decorations(t,m){
    const list=[[130,412,34,.23,cream],[-216,831,36,-.23,'#fef9ff'],[1690,462,40,.12,cream],[1742,548,22,-.13,'white'],[865,186,31,.17,cream],[54,1228,22,.22,'white'],[913,1226,28,0,'white'],[1244,267,26,.1,cream],[1205,316,14,-.2,'#fff'],[1554,902,23,.26,'#fff']];
    list.forEach(([x,y,r,rot,col],i)=>{
      const f=sin(t*1.8+i*4);
      glint(x,y+8*m*sin(t+i),r*(1+.13*f*m),col,rot+.13*f*m,strokes);
    });
  }
  const fx=[];
  function sprinkle(x,y,n,kind,scale=1){
    const colors=[cream,'#fff8ff',pink,'#e6d5ff','#ffd889'];
    for(let j=0;j<n;j++){
      const a=n>2?(j+random()*.75)*TAU/n:random()*TAU,v=(46+random()*190)*scale,k=kind==='trail';
      const spread=kind==='pet'?54:kind==='star'?48:kind==='key'?29:0;
      fx.push({x:x+spread*cos(a),y:y+spread*sin(a),vx:k?random()*35-18:v*cos(a),vy:k?-random()*42:v*sin(a)-(kind==='pet'?147:75),r:k?9+random()*10:13+random()*22,kind:kind==='pet'&&j%2===0?'heart':kind,col:colors[j%5],a,life:k?.48+random()*.44:1.1+random()*.99,age:0});
    }
    if(fx.length>112)fx.splice(0,fx.length-112);
  }
  function fireflies(dt){
    for(let j=fx.length-1;j>=0;j--){
      const e=fx[j];e.age+=dt;
      if(e.age>=e.life){fx.splice(j,1);continue}
      const k=e.age/e.life,s=e.r*min(1,(1-k)*2,.42+k*4);
      e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=exp(-.85*dt);e.vy+=(e.kind==='heart'?-26:87)*dt;
      g.save();g.globalAlpha=min(1,1.55*(1-k));
      if(e.kind==='heart'){
        local(e.x,e.y,.36*sin(k*6+e.a),s*1.6);path(heart,'#ffb8ce','#ac7397',.092);oval(-.27,-.3,.115,.07,'#fff');end()
      }else glint(e.x,e.y,s,e.col,e.a+k*2,e.kind==='trail'?'#ac92d5':'#9071af');
      end()
    }
  }
  function shootingStars(dt){
    const age=time-wishTime;
    if(age>4.8)return;
    for(let i=0;i<10;i++){
      const p=(age-.23*i)/2.36;
      if(p<0||p>1)continue;
      const x=w*(1.16-1.45*p),y=h*(.01+(i*7%10)*.084+.47*p-.15*sin(p*PI)),r=h*(.022+i%3*.006);
      local(x,y,-atan2(h*(.47-.15*PI*cos(p*PI)),w*1.45),r);
      g.globalAlpha=min(1,p*6,(1-p)*6);
      const grad=g.createLinearGradient(0,0,11,0);grad.addColorStop(0,'#ffe59abb');grad.addColorStop(1,'#fffef700');
      path('M0 -.44 L12 0 L0 .44Z',grad);
      spot(sun,0,0,2.4,2.3,.78);glint(0,0,1.2,'#fff8dd',.32,'#cc9b80');end();
    }
  }
  function resize(){
    w=max(1,innerWidth);h=max(1,innerHeight);ratio=min(devicePixelRatio||1,2,5120/w,3200/h);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    pen(g);lastSky=-1;
  }
  function frame(dt){
    if(w!==innerWidth||h!==innerHeight||abs(ratio-min(devicePixelRatio||1,2,5120/w,3200/h))>.01)resize();
    time+=dt;
    const m=settings.motion/100,par=settings.parallax/100;
    if(m>0)phase+=dt;
    const t=phase;
    if(time-lastHit>5)order=0;
    const f=1-exp(-dt*5.75);
    dx+=(aimX-dx)*f;dy+=(aimY-dy)*f;
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    background(t,par,m);shootingStars(dt);
    unit=min(h/1555,w/2160)*settings.scale/100;
    const bob=sin(t*1.02)*16*m;
    const center=.5*w+settings.offset/100*max(0,.5*w-1055*unit);
    x0=center-27*unit*par*dx; y0=.50*h+unit*(bob-24*par*dy);
    angle=.011*m*sin(t*.86+.23)+par*dx*.008;
    spot(shadow,center,y0+unit*(703-bob*.9),unit*(625+bob),unit*44,.18*clamp((113-settings.scale)/10,0,1));
    local(x0,y0,angle,unit);g.translate(-762,-634);
    g.imageSmoothingQuality=unit*ratio<.78?'medium':'low';
    local(25*dx*par,19*dy*par+6*m*sin(t*.97));
    orbit();
    if(settings.glow>0){
      // Follow the top cubic of the stitched ribbon from the wing towards the knot.
      const f=(t*.15+.42)%1,r=1-f;
      const x=r**3*903+3*r*r*f*1125+3*r*f*f*1373+f**3*1485;
      const y=r**3*165+3*r*r*f*54+3*r*f*f*2+f**3*155;
      const brightness=sin(PI*f)*settings.glow/100;
      spot(milk,x,y,57,57,.82*brightness);glint(x,y,26*brightness,'#ffffff',-.12);
    }
    end();
    local(10*dx*par,10*dy*par);
    pendants(t,m,dt);
    local(1485+13*dx*par,155+10*dy*par+5*sin(t*.97)*m,.32+.062*m*sin(t*1.33));bow();end();
    end();
    const moonAge=time-moonTime, rock=petSpring(moonAge,2.65,8);
    const shimmer=moonAge<2.2?sin(PI*pow(moonAge/2.2,.63)):0;
    const mx=1067+14*dx*par+12*rock,my=163+13*m*cos(t*1.31)+13*dy*par-14*shimmer;
    pose.moon=[mx,my];
    spot(sun,mx,my,258+55*shimmer,239+55*shimmer,(.72+.36*shimmer)*(settings.glow/100));
    local(mx,my,-.18+.09*m*sin(t)+.46*rock,.95);moon();end();
    const a=t*1.05;
    spot(milk,mx+50,my-36,88,88,.95*(settings.glow/100));
    glint(mx+50,my-36,47+7*m*cos(a*2)+13*shimmer,cream,.18+.19*m*sin(a)-.46*rock,strokes);
    glint(mx+111,my-96,20,'#fff',0,pale);
    decorations(t,m);
    local(6*par*dx,6*par*dy+3*m*sin(t*1.03-.8));bed();end();
    sleeper(t,m);
    snooze(t,m);keyboard(t,par,m,dt);
    drawStar(t,par,m);
    if((settings.glow/100)>0){
      const xx=358+m*21*cos(1.14*t),yy=683+m*18*sin(1.14*t);
      spot(sun,xx,yy,66,64,(settings.glow/100)*(.36+.17*sin(2*t)));
      g.save();g.globalAlpha=min(1,.75*(settings.glow/100));
      glint(xx,yy,24+6*m*sin(t*2),'#fff',.22);
      glint(729,272,18+6*m*sin(t*2.1),'#fffef4',.31);end();
    }
    fireflies(dt);end();
  }
  function touch(x,y,click=false){
    aimX=clamp(2*x/w-1,-1,1);aimY=clamp(2*y/h-1,-1,1);
    const a=(x-x0)/unit,b=(y-y0)/unit;
    const u=a*cos(angle)+b*sin(angle)+762,v=-a*sin(angle)+b*cos(angle)+634;
    if(!click&&(settings.trail/100)>0&&hypot(x-moveX,y-moveY)>max(6,14*unit)/(settings.trail/100)){
      if(moveX>=0)sprinkle(u,v,(settings.trail/100)>1.35?2:1,'trail');
      moveX=x;moveY=y;
    }
    activeKey=-1;
    if(!settings.interact||!pose.star)return false;
    const near=(pt,r)=>pt&&hypot(pt[0]-u,pt[1]-v)<r;
    if(settings.keys){
      let kd=110;
      for(let i=0;i<5;i++)if(near(pose[i],kd)){activeKey=i;kd=hypot(u-pose[i][0],v-pose[i][1])}
      if(activeKey>=0){
        if(click){
          const i=activeKey;lastHit=time;
          caps[i].v=-560;caps[i].age=0;sprinkle(...pose[i],7,'key',.68);
          order=i===order?order+1:(i===0?1:0);
          sound("cap",i,order===5);
          if(order===5){
            order=0;wishTime=time;swSpeed=1.65;
            caps.forEach((k,j)=>k.v=-530-j*84);sprinkle(765,330,18,'star',1.35);
          }
        }
        return true;
      }
    }
    if(near(pose.star,132)){
      if(click){sound('star');starTime=time;swSpeed=2.22;sprinkle(u,v,12,'star',1.32)}return true;
    }
    if(near(pose.moon,138)){
      if(click){sound('moon');moonTime=time}
      return true;
    }
    if(near([427,810],255)){
      const {tilt,lift}=pose.sleeper;
      const px=423+(u-423)*cos(tilt)+(v-909)*sin(tilt);
      const py=909-lift-(u-423)*sin(tilt)+(v-909)*cos(tilt);
      g.save();g.resetTransform();
      const onPillow=g.isPointInPath(pillow,px,py);
      end();
      if(onPillow){
        if(click){sound('pillow');pillowTime=time}
        return true;
      }
    }
    if(((u-515)/377)**2+((v-391)/342)**2<1||near([585,133],125)||near([240,276],100)||near([1376,617],209)||near([1068,418],134)){
      if(click){sound('pet');petTime=time;swSpeed=-1.72;sprinkle(313,168,6,'pet');sprinkle(734,126,6,'pet',.83)}return true;
    }
    return false;
  }
  function leave(){aimX=aimY=0;moveX=-999;activeKey=-1}
  resize();return {frame,touch,leave};
}
