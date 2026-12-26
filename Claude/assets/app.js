(function(){
  'use strict';
  const definitions={"sky":["湖畔时光",3,[["随时间",3],["蜜橘",0],["晴空",1],["暮色",2]]],
    "scale":["主体大小",100,60,110,1],
    "offset":["水平位置",0,-100,100,1],
    "parallax":["鼠标视差",100,0,180,5],
    "motion":["动作幅度",100,0,150,5],
    "clouds":["流云浓度",100,0,150,5],
    "petals":["飘落花瓣",100,0,200,5],
    "glow":["湖面波光",100,0,150,5],
    "trail":["花瓣拖尾",65,0,160,5],
    "blink":["眨眼与小动作",true],
    "keys":["CLAUDE 字母饼干",true],
    "interact":["轻触互动",true],
    "sound":["互动音效",false],
    "soundvolume":["音量",45,0,100,1],
    "fps":["帧率上限",60,[["跟随屏幕",0],["60 帧",60],["30 帧",30]]],
    "showpanel":["展开调节面板",false]};
  const defaults=Object.fromEntries(Object.entries(definitions).map(([name,d])=>[name,d[1]]));
  const settings={...defaults}, key='claude.lakeside.v1';
  const $=id=>document.getElementById(id);
  const canvas=$('scene'),panel=$('panel'),handle=$('handle');
  const fields={};
  const audio=wallpaperSounds(settings);
  const preview=$('time-preview');
  let previewMinute=null,localMinute=0,checkedSecond=-1;
  function timeOfDay(){
    if(settings.sky!==3)return null;
    if(previewMinute!==null)return previewMinute;
    const second=Math.floor(Date.now()/1000);
    if(second!==checkedSecond){
      const now=new Date(),value=now.getHours()*60+now.getMinutes();
      checkedSecond=second;
      if(value!==localMinute){localMinute=value;displayTime(value)}
    }
    return localMinute;
  }
  function displayTime(value){
    const pad=n=>String(n).padStart(2,'0');
    const text=pad(Math.floor(value/60))+':'+pad(value%60);
    preview.value=value;preview.setAttribute('aria-valuetext',text);
    $('day-hour').textContent=text;
    $('clock-label').textContent=previewMinute===null?'本地时间':'正在预览';
    $('live').hidden=previewMinute===null;
    $('hint').hidden=previewMinute!==null;
  }
  function goLive(){
    previewMinute=null;checkedSecond=-1;
    if(settings.sky===3)displayTime(timeOfDay());
  }
  preview.oninput=()=>{previewMinute=Number(preview.value);displayTime(previewMinute)};
  $('live').onclick=goLive;
  let scene=null,last=0,request=0,paused=false,cap=0,cornerTimer;
  function next(){
    if(!request&&!paused&&!document.hidden&&scene)request=requestAnimationFrame(tick);
  }
  let balance=0;
  function tick(now){
    request=0;if(paused||document.hidden)return;
    const hz=Math.min(cap||1000,settings.fps||1000);
    const interval=1000/hz, elapsed=last?Math.max(0,now-last):interval;
    if(elapsed+balance>=interval-.48){
      balance=Math.max(-.6,Math.min(interval*.92,elapsed+balance-interval));
      last=now;scene.frame(Math.min(.06,elapsed/1000),timeOfDay());
    }
    next();
  }
  function play(){
    audio.sync(paused||document.hidden);
    checkedSecond=-1;
    if(request)cancelAnimationFrame(request);request=last=balance=0;next();
  }
  function show(open){
    if(!open)goLive();
    panel.hidden=!open;handle.hidden=open;handle.style.display=open?'none':'';
    handle.setAttribute('aria-expanded',String(open));document.body.classList.remove('hot');
    if(open&&scene)scene.leave();
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({...settings,showpanel:false}))}catch(_){}
  }
  function change(name,raw,persist=false){
    if(!Object.prototype.hasOwnProperty.call(definitions,name))return;
    const [label,def,a,b]=definitions[name];
    let v=raw;
    if(typeof def==='boolean')v=raw===true||raw===1||raw==='true'||raw==='1';
    else{
      v=Number(raw);if(!Number.isFinite(v))return;
      if(Array.isArray(a))v=a.some(([s,k])=>k===v)?v:def;
      else v=Math.min(b,Math.max(a,Math.round(v)));
    }
    settings[name]=v;
    if(name==='sound'||name==='interact'||name==='soundvolume')audio.sync(paused||document.hidden);
    if(fields[name])fields[name](v);
    if(name==='showpanel')show(v);
    if(name==='fps')balance=0;
    if(persist)save();
  }
  function controls(){
    for(const [name,[text,def,a,b,step]] of Object.entries(definitions)){
      if(name==='showpanel')continue;
      if(Array.isArray(a)){
        const buttons=a.map(([title,value])=>{
          const bt=document.createElement('button');bt.textContent=title;
          if(name==='sky'){
            const swatch=document.createElement('i');
            swatch.style.background=['#ffad57','#76c9ef','#766395','linear-gradient(135deg,#76c9ef,#ffbd65 49%,#766395 55%)'][value];
            bt.prepend(swatch);
          }
          bt.onclick=()=>change(name,value,true);$(name).appendChild(bt);return bt;
        });
        fields[name]=v=>{
          buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(v===a[i][1])));
          if(name==='sky'){$('daylight').hidden=v!==3;goLive()}
        };
      }else{
        const label=document.createElement('label'),input=document.createElement('input');
        label.textContent=text;input.id='set-'+name;input.setAttribute('aria-label',text);
        if(typeof def==='boolean'){
          input.type='checkbox';input.onchange=()=>change(name,input.checked,true);
          fields[name]=v=>{input.checked=v};$(name==='sound'?'audio':'switches').appendChild(label);
        }else{
          const out=document.createElement('output');label.appendChild(out);
          Object.assign(input,{type:'range',min:a,max:b,step});
          input.oninput=()=>change(name,input.value,true);
          // Forward dragging explicitly for desktop hosts that don't focus native range controls.
          const drag=e=>{
            const bounds=input.getBoundingClientRect();
            const part=(e.clientX-bounds.left-7.5)/Math.max(1,bounds.width-15);
            change(name,a+step*Math.round(part*(b-a)/step),true);
          };
          input.onpointerdown=e=>{
            if(e.button!==0)return;
            e.preventDefault();input.focus({preventScroll:true});
            input.setPointerCapture(e.pointerId);drag(e);
          };
          input.onpointermove=e=>{if(input.hasPointerCapture(e.pointerId))drag(e)};
          fields[name]=v=>{
            input.value=v;out.textContent=name==='offset'?(v===0?'居中':(v<0?'左 ':'右 ')+Math.abs(v)+'%'):v+'%';
            input.style.setProperty('--pos',100*(v-a)/(b-a)+'%');
          };
          $(name==='soundvolume'?'audio':'sliders').appendChild(label);
        }
        label.appendChild(input);
      }
      fields[name](def);
    }
    handle.onclick=()=>show(true);$('close').onclick=()=>show(false);
    $('reset').onclick=()=>{
      for(const name of Object.keys(defaults))if(name!=='showpanel')change(name,defaults[name]);
      save()
    };
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
      if(e.code==='KeyH')show(panel.hidden);if(e.key==='Escape')show(false)
    });
    window.addEventListener('pointermove',e=>{
      if(!panel.hidden)return;
      const hot=e.clientX>innerWidth-189&&e.clientY<92;
      if(hot){clearTimeout(cornerTimer);cornerTimer=0;document.body.classList.add('hot')}
      else if(!cornerTimer&&document.body.classList.contains('hot'))cornerTimer=setTimeout(()=>{cornerTimer=0;document.body.classList.remove('hot')},450);
    });
    document.documentElement.addEventListener('mouseleave',()=>{
      document.body.classList.remove('hot');if(scene)scene.leave()
    });
    canvas.addEventListener('pointermove',e=>{
      if(scene&&panel.hidden)canvas.style.cursor=scene.touch(e.clientX,e.clientY)?'pointer':'default'
    });
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      if(!panel.hidden){show(false);return}
      if(scene&&!paused&&!document.hidden)scene.touch(e.clientX,e.clientY,true)
    });
  }
  controls();
  try{
    const stored=JSON.parse(localStorage.getItem(key)||'{}');
    for(const prop of Object.keys(stored))if(prop!=='showpanel')change(prop,stored[prop]);
  }catch(_){}
  window.wallpaperPropertyListener={
    applyUserProperties(props){
      for(const id of Object.keys(props||{}))if(props[id]&&typeof props[id]==='object'&&'value' in props[id])change(id,props[id].value);
    },
    applyGeneralProperties(props){
      if(props&&props.fps!==undefined){
        cap=Math.max(0,Number(props.fps)||0);balance=0
      }
    },
    setPaused(value){paused=!!value;play()}
  };
  document.addEventListener('visibilitychange',play);
  function load(src){
    return new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src
    });
  }
  Promise.all([load('assets/claude.png'),load('assets/picnic.png')]).then(([girl,picnic])=>{
    scene=new LakeScene(canvas,girl,picnic,settings,audio.play);
    scene.frame(0,timeOfDay());next()
  });
})();
