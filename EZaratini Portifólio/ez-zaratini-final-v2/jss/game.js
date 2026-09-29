/*
  CORVO AURORA // NEON SKYLINE
  Mini-game HTML5 + Canvas puro.
  Foco: game feel responsivo, loop leve, biomas/climas em crossfade,
  coleta com combo, partículas, penas e morcegos em parallax.
*/
(() => {
  'use strict';

  const LIGHTS = {
    sun:     { label: 'SOL',     points: 100, color: '#FFD84A', glow: '#FFF2A1' },
    star:    { label: 'ESTRELA', points: 180, color: '#FFFFFF', glow: '#BFEFFF' },
    moon:    { label: 'LUA',     points: 240, color: '#C8D9FF', glow: '#E7EEFF' },
    aurora:  { label: 'AURORA',  points: 320, color: '#39FF9A', glow: '#82FFD0' },
    eclipse: { label: 'ECLIPSE', points: 700, color: '#FF6DCE', glow: '#FFB8EA', rare: true }
  };

  const BIOMES = [
    { name:'PRAIA',  tag:'NEON BEACH',  colors:['#082337','#0C1030'], accent:'#38E8FF' },
    { name:'CIDADE', tag:'NEON CITY',   colors:['#090B24','#190A2E'], accent:'#C95CFF' },
    { name:'DESERTO',tag:'NEON DUST',   colors:['#1D0B22','#110D1D'], accent:'#FF8A55' }
  ];

  const CLIMATES = [
    { name:'DIA',    duration:42 },
    { name:'CHUVA',  duration:34 },
    { name:'NOITE',  duration:48 }
  ];

  const $ = s => document.querySelector(s);
  const clamp = (v,a,b) => Math.max(a, Math.min(b,v));
  const lerp = (a,b,t) => a+(b-a)*t;
  const smooth = t => t*t*(3-2*t);
  const TAU = Math.PI*2;
  const rnd = (a,b) => a + Math.random()*(b-a);
  const pick = arr => arr[(Math.random()*arr.length)|0];

  function h2rgb(hex){
    const h=hex.replace('#','');
    return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
  }
  function rgb2h(rgb){return '#'+rgb.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')}
  function mixColor(a,b,t){const A=h2rgb(a),B=h2rgb(b);return rgb2h(A.map((v,i)=>lerp(v,B[i],t)))}
  function dimColor(hex, amount=.35){
    const [r,g,b]=h2rgb(hex);return `rgb(${Math.round(r*(1-amount))},${Math.round(g*(1-amount))},${Math.round(b*(1-amount))})`;
  }

  function initGame(){
    const canvas = $('[data-game-canvas]');
    if (!canvas || canvas.dataset.corvoAuroraReady === '1') return;
    canvas.dataset.corvoAuroraReady = '1';

    const ctx = canvas.getContext('2d', { alpha:false, desynchronized:true, willReadFrequently:false });
    if (!ctx) return;

    // Coordenadas lógicas fixas + backing canvas adaptativo.
    // Renderizar em uma resolução menor reduz muito o custo de fill/shadows
    // sem mudar o tamanho visual do jogo na página.
    const CW=960, CH=540;
    const isSmallViewport = Math.min(window.innerWidth, window.innerHeight) < 760;
    const lowPowerDevice = (navigator.hardwareConcurrency || 8) <= 4;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const renderScale = (prefersReduced || isSmallViewport || lowPowerDevice) ? 0.66 : 0.80;
    canvas.width=Math.round(CW*renderScale);
    canvas.height=Math.round(CH*renderScale);
    ctx.scale(renderScale, renderScale);

    const hudScore=$('[data-game-score]');
    const hudLights=$('[data-game-rings]');
    const hudSpeed=$('[data-game-speed]');
    const hudBest=$('[data-game-best]');
    const hudCombo=$('[data-game-combo]');
    const statusEl=document.querySelector('.game__status');
    const startButton=document.querySelector('[data-game-start]');

    const SAVE_KEY='zaratini-corvo-aurora-best-v3';
    let best=parseInt(localStorage.getItem(SAVE_KEY)||'0',10)||0;

    const world = {
      state:'ready',
      time:0,
      run:0,
      distance:0,
      speed:2.75,
      targetSpeed:2.75,
      biome:0,
      climate:0,
      biomeClock:0,
      climateClock:0,
      biomeFade:0,
      climateFade:0,
      score:0,
      lights:0,
      combo:0,
      comboTimer:0,
      lastCollect:0,
      banner:'',
      bannerLife:0,
      flash:0,
      shake:0,
      deathSlow:0,
      isNewRecord:false,
      quality: (prefersReduced || isSmallViewport || lowPowerDevice) ? 'low' : 'high'
    };

    const bird={
      x:228, y:245, vy:0, rot:0, wing:0,
      bob:0, trailTimer:0, liftGlow:0
    };

    const input={held:false, buffered:0};
    let frame=0, last=performance.now();
    let raf=0;
    let running=false;
    let hudClock=0;
    let lastRender=0;
    const targetFrameMs = world.quality==='low' ? 33.333 : 16.667;

    // Arrays limitados para manter o frame time previsível.
    const lights=[];
    const particles=[];
    const popups=[];
    const feathers=[];
    const bats=[];
    const rain=[];
    const stars=[];
    const skyline=[];

    // Seeds estáticas
    for(let i=0;i<(world.quality==='low'?30:42);i++) feathers.push({
      x:rnd(0,CW),y:rnd(25,CH*.72),scale:rnd(.35,1.0),rot:rnd(-.8,.8),
      drift:rnd(.015,.05),phase:rnd(0,TAU),alpha:rnd(.08,.24)
    });
    for(let i=0;i<(world.quality==='low'?10:16);i++) bats.push({
      x:rnd(0,CW),y:rnd(55,230),scale:rnd(.4,.85),
      speed:rnd(.018,.045),phase:rnd(0,TAU),alpha:rnd(.08,.22)
    });
    for(let i=0;i<(world.quality==='low'?55:85);i++) rain.push({x:rnd(0,CW),y:rnd(0,CH),s:rnd(350,620),len:rnd(9,18)});
    for(let i=0;i<(world.quality==='low'?38:60);i++) stars.push({x:rnd(0,CW),y:rnd(0,CH*.58),r:rnd(.45,1.7),phase:rnd(0,TAU)});
    for(let x=0;x<CW+80;x+=64) skyline.push({x,h:rnd(55,175),w:rnd(34,58),seed:Math.random()});

    // WebAudio opcional: só inicializa quando o usuário interage.
    let audio=null;
    function audioReady(){
      if(!audio){
        try{ audio=new (window.AudioContext||window.webkitAudioContext)(); }catch(_){}
      }
      if(audio?.state==='suspended') audio.resume().catch(()=>{});
    }
    function tone(f,d=.09,type='triangle',gain=.028){
      if(!audio)return;
      const o=audio.createOscillator(),g=audio.createGain();
      o.type=type;o.frequency.value=f;
      g.gain.setValueAtTime(.0001,audio.currentTime);
      g.gain.exponentialRampToValueAtTime(gain,audio.currentTime+.015);
      g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);
      o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d+.03);
    }
    function collectSound(kind){
      audioReady();
      const base={sun:620,star:760,moon:710,aurora:860,eclipse:260}[kind]||650;
      tone(base,.07); window.setTimeout(()=>tone(base*1.34,.11,'sine',.022),45);
      if(kind==='eclipse') window.setTimeout(()=>tone(980,.18,'triangle',.03),90);
    }
    function deathSound(){audioReady();tone(170,.16,'sawtooth',.035);window.setTimeout(()=>tone(95,.22,'sine',.024),90)}

    function hud(){
      if(hudScore) hudScore.textContent=String(Math.floor(world.score)).padStart(6,'0');
      if(hudLights) hudLights.textContent=String(world.lights).padStart(3,'0');
      if(hudSpeed) hudSpeed.textContent=String(Math.round(world.speed*20)).padStart(3,'0');
      if(hudBest) hudBest.textContent=String(best).padStart(6,'0');
      if(hudCombo) hudCombo.textContent=world.combo>1 ? 'x'+world.combo : '—';
      if(statusEl) statusEl.textContent=`${BIOMES[world.biome].name} // ${CLIMATES[world.climate].name}`;
    }

    function showButton(show, label='▶ JOGAR AGORA'){
      if(!startButton)return;
      startButton.textContent=label;
      startButton.classList.toggle('is-hidden',!show);
    }

    function resetArrays(){
      lights.length=0;particles.length=0;popups.length=0;
      world.run=0;world.distance=0;
      patternX=CW+120;
      world.score=0;world.lights=0;world.combo=0;world.comboTimer=0;
      world.biome=0;world.climate=0;world.biomeClock=0;world.climateClock=0;
      world.biomeFade=0;world.climateFade=0;world.flash=0;world.shake=0;
      world.deathSlow=0;world.banner='';world.bannerLife=0;world.isNewRecord=false;
      bird.x=228;bird.y=245;bird.vy=0;bird.rot=0;bird.wing=0;bird.trailTimer=0;
    }

    function start(){
      audioReady();
      resetArrays();
      world.state='play';
      world.speed=2.75;world.targetSpeed=2.75;
      // Primeiro padrão aparece cedo, para o jogador entender o loop.
      schedulePattern(1.1);
      showButton(false);
      hud();
    }

    function gameOver(){
      if(world.state==='over')return;
      world.state='over';
      world.deathSlow=.18;
      world.flash=.22;
      world.shake=8;
      deathSound();
      featherBurst(bird.x,bird.y);
      const final=Math.floor(world.score);
      if(final>best){
        best=final;localStorage.setItem(SAVE_KEY,String(best));
        world.isNewRecord=true;
        confetti();
      }
      showButton(true,'↻ JOGAR NOVAMENTE');
      hud();
    }

    function flap(){
      audioReady();
      if(world.state!=='play'){start(); return;}
      // Buffer curtíssimo: toques muito rápidos não são perdidos.
      input.buffered=Math.max(input.buffered,.09);
      bird.liftGlow=1;
    }

    function performFlap(){
      bird.vy=-420;
      bird.rot=-.38;
      bird.wing += Math.PI*.85;
      burst(bird.x-24,bird.y+5,'#39FF65',5,1.5);
      tone(430,.045,'triangle',.018);
    }

    function pointer(e){
      e.preventDefault();
      flap();
    }

    canvas.addEventListener('pointerdown',pointer,{passive:false});
    startButton?.addEventListener('click',e=>{e.stopPropagation(); if(world.state!=='play')start();});
    window.addEventListener('keydown',e=>{
      if(e.key===' ' || e.code==='Space' || e.key==='ArrowUp'){
        e.preventDefault();
        if(!e.repeat) flap();
      }
      if((e.key==='r'||e.key==='R') && world.state==='over'){e.preventDefault();start();}
    },{passive:false});

    /* ---------------------- PARTICULAS ---------------------- */
    function addParticle(x,y,color,opts={}){
      if(particles.length>240) particles.splice(0,particles.length-200);
      particles.push({
        x,y,vx:opts.vx??rnd(-35,35),vy:opts.vy??rnd(-65,20),
        life:opts.life??rnd(.35,.8),max:1,size:opts.size??rnd(1.2,3.4),
        color,drag:opts.drag??.975,gravity:opts.gravity??18
      });
    }
    function burst(x,y,color,count=16,power=140){
      const n=world.quality==='low'?Math.ceil(count*.55):count;
      for(let i=0;i<n;i++){
        const a=Math.random()*TAU,s=rnd(power*.35,power);
        addParticle(x,y,color,{vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.35,.8),size:rnd(1.2,4)});
      }
    }
    function featherBurst(x,y){
      for(let i=0;i<28;i++){
        const a=rnd(0,TAU),s=rnd(55,230);
        addParticle(x,y,pick(['#39FF65','#11151B','#8CFFB0']),{
          vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:rnd(.7,1.45),size:rnd(2,5),gravity:70
        });
      }
    }
    function confetti(){
      for(let i=0;i<70;i++){
        addParticle(rnd(120,840),rnd(95,250),pick(['#39FF65','#48E7FF','#C95CFF','#FF6DCE','#FFD84A']),{
          vx:rnd(-120,120),vy:rnd(-30,170),life:rnd(.8,1.7),size:rnd(2,4),gravity:55
        });
      }
    }
    function updateParticles(dt){
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.life-=dt;
        if(p.life<=0){particles.splice(i,1);continue}
        p.vx*=Math.pow(p.drag,dt*60);
        p.vy=p.vy*Math.pow(p.drag,dt*60)+p.gravity*dt;
        p.x+=p.vx*dt;p.y+=p.vy*dt;
      }
      for(let i=popups.length-1;i>=0;i--){
        const p=popups[i];p.life-=dt;p.y-=34*dt;
        if(p.life<=0)popups.splice(i,1);
      }
    }

    /* ---------------------- PADRÕES DE COLETA ----------------------
       A progressão é criada por padrões curtos: arco, zigue-zague,
       escada e estrela. Isso cria micro-objetivos sem transformar
       o jogo em um shooter ou em um corredor de obstáculos.
    */
    let patternX=CW+120;
    function addLight(kind,x,y,scale=.95){
      lights.push({kind,x,y,scale,phase:rnd(0,TAU),rot:rnd(0,TAU),taken:false});
    }
    function schedulePattern(delay=0.6){
      patternX=Math.max(patternX,CW+100);
      const base=rnd(175,355);
      const type=Math.random();
      const count=type<.34?5:type<.72?4:3;
      const gap=108+rnd(0,42);
      const rare=Math.random()<.08;
      for(let i=0;i<count;i++){
        let y;
        if(type<.34) y=base+Math.sin(i/(count-1)*Math.PI)*-105;
        else if(type<.72) y=base + (i%2?62:-24);
        else y=base + i*28;
        y=clamp(y,105,390);
        let kind=pick(['sun','star','moon','aurora']);
        if(rare && i===Math.floor(count/2))kind='eclipse';
        addLight(kind,patternX+i*gap,y,rnd(.9,1.08));
      }
      patternX += count*gap + 210 + rnd(40,130);
    }

    function collect(it){
      it.taken=true;
      const info=LIGHTS[it.kind];
      const now=world.time;
      world.combo = (now-world.lastCollect<2.45) ? Math.min(5,world.combo+1) : 1;
      world.comboTimer=2.45;
      world.lastCollect=now;
      const multiplier=1+Math.max(0,world.combo-1)*.35;
      const gained=Math.round(info.points*multiplier);
      world.score+=gained;world.lights++;
      popups.push({x:it.x,y:it.y-18,text:`+${gained}`,sub:world.combo>1?`COMBO x${world.combo}`:'',color:info.color,life:1});
      burst(it.x,it.y,info.color,info.rare?42:24,info.rare?240:155);
      world.flash=info.rare?.45:.16;
      world.shake=info.rare?7:2.5;
      collectSound(it.kind);
      if(info.rare) world.banner='ECLIPSE RARO'; world.bannerLife=info.rare?2.0:world.bannerLife;
      if(world.score>best){best=Math.floor(world.score);localStorage.setItem(SAVE_KEY,String(best))}
    }

    function updateLights(dt,dx){
      for(let i=lights.length-1;i>=0;i--){
        const it=lights[i];
        it.x-=dx;it.phase+=dt*2.2;it.rot+=dt*(it.kind==='sun'?.75:1.0);
        it.y+=Math.sin(it.phase)*4*dt;
        const ddx=bird.x-it.x,ddy=bird.y-it.y;
        const radius=28*it.scale;
        if(!it.taken && ddx*ddx+ddy*ddy<(radius+22)**2) collect(it);
        if(it.x<-100 || it.taken) lights.splice(i,1);
      }
    }

    /* ---------------------- FUNDO: PENAS + MORCEGOS ---------------------- */
    function updateFeathers(dt){
      for(const f of feathers){
        f.x-=f.drift*world.speed*60*.18*dt*60;
        f.y+=Math.sin(world.time*1.4+f.phase)*.13*dt*60;
        f.rot+=Math.sin(world.time*.5+f.phase)*.002*dt*60;
        if(f.x<-30){f.x=CW+30;f.y=rnd(25,CH*.72)}
      }
    }
    function drawFeathers(alpha=1){
      ctx.save();
      for(let i=0;i<feathers.length;i++){
        const f=feathers[i];
        ctx.globalAlpha=f.alpha*alpha;
        ctx.translate(f.x,f.y);ctx.rotate(f.rot);
        ctx.strokeStyle=(i%3===0?'#39FF65':i%3===1?'#6A82A5':'#9AFFC2');
        ctx.lineWidth=1.2;
        ctx.beginPath();
        ctx.moveTo(-5,4);ctx.quadraticCurveTo(7,0,12,-11);ctx.quadraticCurveTo(6,-7,0,-1);ctx.quadraticCurveTo(-3,1,-5,4);
        ctx.stroke();
        ctx.beginPath();ctx.moveTo(-2,2);ctx.lineTo(8,-8);ctx.stroke();
        ctx.resetTransform();
      }
      ctx.restore();
      ctx.globalAlpha=1;
    }

    function drawBat(b){
      ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.scale,b.scale);
      const flap=Math.sin(b.phase)*4;
      ctx.globalAlpha=b.alpha;
      ctx.fillStyle='#05050B';ctx.strokeStyle='#39FF65';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3,-1);ctx.quadraticCurveTo(-18,-8-flap,-30,-1);ctx.quadraticCurveTo(-21,5,-12,7);
      ctx.quadraticCurveTo(-18,10,-8,5);ctx.lineTo(-3,2);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3,-1);ctx.quadraticCurveTo(18,-8+flap,30,-1);ctx.quadraticCurveTo(21,5,12,7);
      ctx.quadraticCurveTo(18,10,8,5);ctx.lineTo(3,2);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    function updateBats(dt){
      for(const b of bats){
        b.x-=b.speed*world.speed*60*.16;
        b.phase+=dt*5;
        b.y+=Math.sin(b.phase*.55)*.18;
        if(b.x<-50){b.x=CW+50;b.y=rnd(55,230)}
      }
    }

    function climateWeight(index){
      const current=world.climate;
      const next=(current+1)%CLIMATES.length;
      if(index===current)return 1-world.climateFade;
      if(index===next)return world.climateFade;
      return 0;
    }

    /* ---------------------- PARALLAX CYBERPUNK ---------------------- */
    function drawBackground(){
      const cur=BIOMES[world.biome], next=BIOMES[(world.biome+1)%3];
      const bm=world.biomeFade;
      const top=mixColor(cur.colors[0],next.colors[0],bm);
      const bottom=mixColor(cur.colors[1],next.colors[1],bm);
      const grad=ctx.createLinearGradient(0,0,0,CH);
      grad.addColorStop(0,top);grad.addColorStop(1,bottom);
      ctx.fillStyle=grad;ctx.fillRect(0,0,CW,CH);

      // Neblina/aurora horizontal que une os três mundos.
      const haze=ctx.createLinearGradient(0,0,CW,0);
      haze.addColorStop(0,'rgba(57,255,101,.03)');
      haze.addColorStop(.48,'rgba(72,231,255,.09)');
      haze.addColorStop(1,'rgba(201,92,255,.04)');
      ctx.fillStyle=haze;ctx.fillRect(0,80,CW,240);

      const dayW=climateWeight(0), rainW=climateWeight(1), nightW=climateWeight(2);

      // Color grade contínuo: dia -> chuva -> noite sem trocar de cena de repente.
      if(rainW>0){
        ctx.fillStyle=`rgba(44,108,152,${(.12*rainW).toFixed(3)})`;ctx.fillRect(0,0,CW,CH);
      }
      if(nightW>0){
        ctx.fillStyle=`rgba(58,36,116,${(.22*nightW).toFixed(3)})`;ctx.fillRect(0,0,CW,CH);
        ctx.save();
        for(const s of stars){
          ctx.globalAlpha=nightW*(.18+.24*(.5+.5*Math.sin(world.time*2+s.phase)));
          ctx.fillStyle='#E9F2FF';ctx.fillRect(s.x,s.y,s.r*2,s.r*2);
        }
        ctx.restore();
      }

      drawMoonOrSun(dayW,nightW);
      drawFarBiome(world.biome,.34,.055);
      drawFarBiome((world.biome+1)%3,world.biomeFade*.34,.055);
      drawFeathers(.95);
      if(nightW>.22 || world.time%14<7) {
        for(const b of bats) drawBat(b);
      }
      drawMidBiome(cur,1);
      if(bm>.01)drawMidBiome(next,bm);
      drawNeonFloor(cur);
    }

    function drawMoonOrSun(dayW,nightW){
      const x=770,y=95;ctx.save();

      if(dayW>0){
        ctx.globalAlpha=dayW;
        const g=ctx.createRadialGradient(x,y,4,x,y,105);
        g.addColorStop(0,'rgba(255,216,74,.32)');g.addColorStop(1,'rgba(255,216,74,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,105,0,TAU);ctx.fill();
        ctx.shadowColor='#FFD84A';ctx.shadowBlur=14;
        ctx.fillStyle='#FFE37A';ctx.beginPath();ctx.arc(x,y,23,0,TAU);ctx.fill();
        ctx.shadowBlur=0;
      }
      if(nightW>0){
        ctx.globalAlpha=nightW;
        const g=ctx.createRadialGradient(x,y,5,x,y,88);
        g.addColorStop(0,'rgba(155,196,255,.25)');g.addColorStop(1,'rgba(155,196,255,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,88,0,TAU);ctx.fill();
        ctx.fillStyle='#DDEBFF';ctx.beginPath();ctx.arc(x,y,25,0,TAU);ctx.fill();
        ctx.fillStyle='#2B315B';ctx.beginPath();ctx.arc(x+9,y-6,21,0,TAU);ctx.fill();
      }
      ctx.restore();ctx.globalAlpha=1;
    }

    function drawFarBiome(biomeIndex,alpha,parallax=.05){
      if(alpha<=0)return;
      const off=-(world.distance*parallax)%CW;
      ctx.save();ctx.globalAlpha=alpha;
      if(biomeIndex===0){
        ctx.strokeStyle='#2DE8FF';ctx.lineWidth=2;
        for(let x=-CW+off;x<CW*2;x+=190){
          ctx.beginPath();ctx.moveTo(x,325);ctx.quadraticCurveTo(x+90,295,x+180,325);ctx.stroke();
        }
        // Lua/ondas distantes com brilho muito leve.
        ctx.globalAlpha*=.35;
        ctx.strokeStyle='#39FF65';ctx.lineWidth=1;
        for(let x=-CW+off;x<CW*2;x+=120){
          ctx.beginPath();ctx.arc(x,335,16,Math.PI,TAU);ctx.stroke();
        }
      }else if(biomeIndex===1){
        let idx=0;
        for(let x=-CW+off;x<CW*2;x+=82){
          const s=skyline[Math.abs(idx++)%skyline.length];
          ctx.fillStyle='#0B1028';ctx.fillRect(x,330-s.h,s.w,s.h);
          ctx.fillStyle=climateWeight(2)>.25?'#FFD76A':'#9AEFFF';
          for(let yy=350-s.h;yy<320;yy+=22){
            if(((idx+Math.floor(yy/22))%3)!==0)ctx.fillRect(x+9,yy,5,8);
          }
        }
      }else{
        ctx.strokeStyle='#FF855B';ctx.lineWidth=2;
        for(let x=-CW+off;x<CW*2;x+=250){
          ctx.beginPath();ctx.moveTo(x,330);ctx.quadraticCurveTo(x+125,275,x+250,330);ctx.stroke();
        }
      }
      ctx.restore();
    }

    function neonPalm(x,y,scale=1){
      ctx.save();ctx.translate(x,y);ctx.strokeStyle='#39FF65';ctx.shadowColor='#39FF65';ctx.shadowBlur=10;ctx.lineWidth=3*scale;
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-9*scale,-70*scale,5*scale,-133*scale);ctx.stroke();
      for(let i=0;i<8;i++){
        const a=-2.8+i*.82;
        ctx.beginPath();ctx.moveTo(5*scale,-133*scale);ctx.quadraticCurveTo(Math.cos(a)*22*scale,-150*scale+Math.sin(a)*5,Math.cos(a)*68*scale,-138*scale+Math.sin(a)*30);ctx.stroke();
      }
      ctx.restore();
    }

    function neonBuilding(x,y,w,h,idx){
      ctx.save();
      ctx.fillStyle='#0B0F21';ctx.strokeStyle=idx%2?'#48E7FF':'#C95CFF';ctx.lineWidth=2;
      ctx.shadowColor=idx%2?'#48E7FF':'#C95CFF';ctx.shadowBlur=7;
      ctx.fillRect(x,y-h,w,h);ctx.strokeRect(x,y-h,w,h);
      ctx.shadowBlur=0;
      const lit=climateWeight(2)>.25 || idx%4===0;
      for(let row=0,yy=y-h+16;yy<y-14;yy+=24,row++){
        for(let col=0,xx=x+11;xx<x+w-8;xx+=20,col++){
          const twinkle=((idx*17+row*11+col*7)%10)>4;
          ctx.fillStyle=lit && twinkle ? '#FFD76A' : '#17304A';
          ctx.fillRect(xx,yy,6,8);
        }
      }
      ctx.restore();
    }

    function drawMidBiome(bm,alpha){
      if(alpha<=0)return;
      ctx.save();ctx.globalAlpha=alpha;
      const off=-(world.distance*.32)%CW;
      if(bm.name==='PRAIA'){
        ctx.fillStyle='#071A2A';ctx.fillRect(0,380,CW,100);
        ctx.strokeStyle='#27E8FF';ctx.lineWidth=2;
        for(let x=-CW+off;x<CW*2;x+=88){
          ctx.beginPath();ctx.moveTo(x,425);ctx.lineTo(x+34,425);ctx.stroke();
        }
        for(let x=-CW+off;x<CW*2;x+=250)neonPalm(x+100,435,.7);
      }else if(bm.name==='CIDADE'){
        ctx.fillStyle='#080A18';ctx.fillRect(0,365,CW,115);
        let idx=0;for(let x=-CW+off;x<CW*2;x+=115){const h=90+((idx*47)%140);neonBuilding(x,415,72,h,idx++);}
        ctx.strokeStyle='#C95CFF';ctx.lineWidth=1.5;
        for(let x=-CW+off;x<CW*2;x+=230){ctx.beginPath();ctx.moveTo(x,365);ctx.lineTo(x+20,332);ctx.lineTo(x+40,365);ctx.stroke()}
      }else{
        ctx.fillStyle='#100B1B';ctx.fillRect(0,375,CW,105);
        ctx.strokeStyle='#FF855B';ctx.lineWidth=2;
        for(let x=-CW+off;x<CW*2;x+=180){
          ctx.beginPath();ctx.moveTo(x,420);ctx.lineTo(x+82,370);ctx.lineTo(x+180,420);ctx.stroke();
        }
        for(let x=-CW+off+70;x<CW*2;x+=220){
          // Cactos apenas decorativos — nenhuma colisão.
          ctx.strokeStyle='#39FF65';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,430);ctx.lineTo(x,385);ctx.moveTo(x,402);ctx.lineTo(x-15,391);ctx.moveTo(x,413);ctx.lineTo(x+15,403);ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawNeonFloor(bm){
      const accent=bm.accent;
      ctx.fillStyle='#05070E';ctx.fillRect(0,480,CW,60);
      ctx.strokeStyle=accent;ctx.shadowColor=accent;ctx.shadowBlur=15;ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,480);ctx.lineTo(CW,480);ctx.stroke();ctx.shadowBlur=0;
      const shift=(world.distance*1.1)%110;
      for(let x=-110+shift;x<CW+110;x+=110){
        ctx.globalAlpha=.24;ctx.strokeStyle='#8AB8FF';ctx.beginPath();ctx.moveTo(x,540);ctx.lineTo(x+54,480);ctx.stroke();
        ctx.globalAlpha=1;
      }
      // Linha central de perspectiva
      ctx.globalAlpha=.25;ctx.strokeStyle='#39FF65';ctx.beginPath();ctx.moveTo(CW*.5,540);ctx.lineTo(CW*.5,480);ctx.stroke();ctx.globalAlpha=1;
    }

    function updateRain(dt){
      if(climateWeight(1)<=.01)return;
      for(const r of rain){
        r.y+=r.s*dt;
        r.x-=35*dt;
        if(r.y>CH+24){r.y=-24;r.x=rnd(0,CW)}
        if(r.x<-25)r.x=CW+10;
      }
    }
    function drawRain(){
      const rainW=climateWeight(1);
      if(rainW<=.01)return;
      ctx.save();ctx.globalAlpha=.3*rainW;ctx.strokeStyle='#86D6FF';ctx.lineWidth=1.15;
      for(const r of rain){ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-7,r.y+r.len);ctx.stroke();}
      ctx.fillStyle=`rgba(112,180,220,${(.05*rainW).toFixed(3)})`;ctx.fillRect(0,0,CW,CH);
      ctx.restore();
    }

    /* ---------------------- COLETÁVEIS ---------------------- */
    function drawLight(it){
      const info=LIGHTS[it.kind],p=1+Math.sin(it.phase)*.09,r=19*it.scale*p;
      ctx.save();ctx.translate(it.x,it.y);ctx.rotate(it.rot);
      const aura=ctx.createRadialGradient(0,0,1,0,0,r*4);
      aura.addColorStop(0,info.color+'55');aura.addColorStop(.3,info.color+'1E');aura.addColorStop(1,info.color+'00');
      ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,r*4,0,TAU);ctx.fill();
      ctx.shadowColor=info.glow;ctx.shadowBlur=18;
      if(it.kind==='sun'){
        ctx.strokeStyle=info.color;ctx.lineWidth=2.5;
        for(let i=0;i<10;i++){const a=i*TAU/10;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*1.15,Math.sin(a)*r*1.15);ctx.lineTo(Math.cos(a)*r*1.7,Math.sin(a)*r*1.7);ctx.stroke()}
        ctx.fillStyle=info.color;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
      }else if(it.kind==='star'){
        ctx.fillStyle=info.color;ctx.beginPath();
        for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
        ctx.closePath();ctx.fill();
      }else if(it.kind==='moon'){
        ctx.fillStyle=info.color;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
        ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(r*.42,-r*.25,r*.82,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
        ctx.strokeStyle='#FFFFFFAA';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-2,2,r*1.02,.2,5.6);ctx.stroke();
      }else if(it.kind==='aurora'){
        ctx.strokeStyle='#39FF65';ctx.lineWidth=4;ctx.beginPath();
        for(let i=0;i<11;i++){const x=-r*1.2+i*r*.24,y=Math.sin(i*.75+world.time*4)*r*.65;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        ctx.strokeStyle='#FF6DCE';ctx.lineWidth=2;ctx.stroke();
      }else{
        // Eclipse raro: disco negro + coroa viva.
        for(let i=0;i<12;i++){const a=i*TAU/12+it.rot*.3,inner=r*1.2,outer=r*(1.75+.14*Math.sin(world.time*5+i));ctx.strokeStyle=i%2?'#FF6DCE':'#FFD05D';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);ctx.stroke()}
        ctx.fillStyle='#03040A';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.strokeStyle='#FF6DCE';ctx.lineWidth=2;ctx.stroke();
      }
      ctx.shadowBlur=0;ctx.restore();
    }

    /* ---------------------- CORVO ---------------------- */
    function drawBird(){
      const x=bird.x,y=bird.y;
      ctx.save();ctx.translate(x,y);ctx.rotate(bird.rot);
      const pulse=1+Math.sin(world.time*5.5)*.08;
      ctx.globalAlpha=.9;
      const aura=ctx.createRadialGradient(0,0,3,0,0,52*pulse);
      aura.addColorStop(0,'rgba(57,255,101,.28)');aura.addColorStop(.35,'rgba(57,255,101,.11)');aura.addColorStop(1,'rgba(57,255,101,0)');
      ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,52*pulse,0,TAU);ctx.fill();
      ctx.globalAlpha=1;

      // Traço luminoso controlado.
      ctx.strokeStyle='#39FF65';ctx.globalAlpha=.16;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(-58,10);ctx.quadraticCurveTo(-35,Math.sin(world.time*4)*5,-15,4);ctx.stroke();
      ctx.globalAlpha=1;

      ctx.shadowColor='#39FF65';ctx.shadowBlur=12;
      ctx.fillStyle='#020207';ctx.strokeStyle='#39FF65';ctx.lineWidth=1.7;
      // corpo
      ctx.beginPath();ctx.ellipse(0,3,25,16,0,0,TAU);ctx.fill();ctx.stroke();
      // cauda
      ctx.beginPath();ctx.moveTo(-16,3);ctx.lineTo(-45,-10);ctx.lineTo(-32,3);ctx.lineTo(-45,16);ctx.closePath();ctx.fill();ctx.stroke();
      // asa animação fluida
      const w=Math.sin(bird.wing)*.42;
      ctx.save();ctx.rotate(w);
      ctx.beginPath();ctx.moveTo(-5,-3);ctx.quadraticCurveTo(-29,-27,-43,-12);ctx.lineTo(-23,4);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
      ctx.save();ctx.rotate(-w*.7);
      ctx.beginPath();ctx.moveTo(-2,5);ctx.quadraticCurveTo(-25,28,-35,18);ctx.lineTo(-20,0);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
      // cabeça/bico
      ctx.beginPath();ctx.arc(19,-8,11,0,TAU);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#D8FFEA';ctx.beginPath();ctx.arc(22,-10,3.3,0,TAU);ctx.fill();
      ctx.fillStyle='#39FF65';ctx.beginPath();ctx.arc(22.5,-10,1.35,0,TAU);ctx.fill();
      ctx.fillStyle='#9AA8B8';ctx.beginPath();ctx.moveTo(28,-7);ctx.lineTo(43,-3);ctx.lineTo(28,1);ctx.closePath();ctx.fill();
      // pequenas partículas de pena
      if(frame%4===0)addParticle(x-14,y+rnd(-9,11),'#39FF65',{vx:rnd(-16,4),vy:rnd(-8,8),life:rnd(.3,.7),size:rnd(.8,2.2),gravity:-2});
      ctx.restore();
    }

    function drawParticles(){
      // Glow individual em cada partícula é caro no canvas. O brilho global
      // do cenário já fornece a leitura visual, então partículas ficam sólidas.
      ctx.save();
      ctx.shadowBlur=0;
      for(const p of particles){
        ctx.globalAlpha=clamp(p.life/p.max,0,1);
        ctx.fillStyle=p.color;
        ctx.fillRect(p.x,p.y,p.size,p.size);
      }
      ctx.restore();
    }
    function drawPopups(){
      ctx.save();ctx.textAlign='center';
      for(const p of popups){
        ctx.globalAlpha=clamp(p.life,0,1);
        ctx.shadowColor=p.color;ctx.shadowBlur=10;ctx.fillStyle=p.color;
        ctx.font='900 18px ui-monospace,monospace';ctx.fillText(p.text,p.x,p.y);
        if(p.sub){ctx.shadowBlur=5;ctx.font='800 10px ui-monospace,monospace';ctx.fillText(p.sub,p.x,p.y+15)}
      }
      ctx.restore();
    }

    function drawVignette(){
      const g=ctx.createRadialGradient(CW/2,CH/2,CH*.18,CW/2,CH/2,CH*.75);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.8,'rgba(0,0,0,.06)');g.addColorStop(1,'rgba(0,0,0,.55)');
      ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
      if(world.flash>0){ctx.fillStyle='rgba(255,255,255,'+world.flash.toFixed(3)+')';ctx.fillRect(0,0,CW,CH)}
    }

    function drawGameOverlay(){
      if(world.state==='ready'){
        ctx.save();ctx.fillStyle='rgba(2,4,10,.28)';ctx.fillRect(0,0,CW,CH);
        ctx.textAlign='center';
        ctx.shadowColor='#39FF65';ctx.shadowBlur=22;ctx.fillStyle='#F6FFFF';ctx.font='1000 52px ui-monospace,monospace';
        ctx.fillText('CORVO AURORA',CW/2,195);
        ctx.shadowBlur=0;ctx.fillStyle='#39FF65';ctx.font='800 14px ui-monospace,monospace';
        ctx.fillText('NEON SKYLINE // COLETE A LUZ DO CÉU',CW/2,226);
        ctx.fillStyle='#DDE8F5';ctx.font='600 13px ui-monospace,monospace';
        ctx.fillText('↑  ESPAÇO  ou  TOQUE  →  BATER AS ASAS',CW/2,276);
        ctx.fillText('PENAS • MORCEGOS • PRAIA • CIDADE • DESERTO',CW/2,300);
        ctx.restore();
      }else if(world.state==='over'){
        ctx.save();ctx.fillStyle='rgba(3,4,10,.68)';ctx.fillRect(0,0,CW,CH);ctx.textAlign='center';
        ctx.shadowColor='#39FF65';ctx.shadowBlur=18;ctx.fillStyle='#39FF65';ctx.font='1000 48px ui-monospace,monospace';
        ctx.fillText(world.isNewRecord?'NOVO RECORDE!':'CORVO CAIU',CW/2,186);ctx.shadowBlur=0;
        ctx.fillStyle='#FFF';ctx.font='900 28px ui-monospace,monospace';ctx.fillText(String(Math.floor(world.score)).padStart(6,'0'),CW/2,230);
        ctx.fillStyle='#A9BED1';ctx.font='700 12px ui-monospace,monospace';ctx.fillText('RECORDE '+String(best).padStart(6,'0'),CW/2,255);
        ctx.fillStyle=world.combo>=4?'#FFD84A':'#B7CAD8';ctx.fillText(`LUZES ${world.lights}  •  MELHOR COMBO x${Math.max(1,world.combo)}`,CW/2,280);
        if(world.isNewRecord)ctx.fillText('✦ SUA COROA DE NEON FOI ATIVADA ✦',CW/2,306);
        ctx.restore();
      }
    }

    function drawBanner(){
      if(world.bannerLife<=0)return;
      const p=clamp(world.bannerLife<.35?world.bannerLife/.35:1,0,1);
      ctx.save();ctx.globalAlpha=p*.95;ctx.textAlign='center';
      ctx.strokeStyle='#FF6DCE';ctx.fillStyle='#FFB8EA';ctx.shadowColor='#FF6DCE';ctx.shadowBlur=20;
      ctx.font='1000 15px ui-monospace,monospace';ctx.fillText('✦ '+world.banner+' ✦',CW/2,88);ctx.restore();
    }

    function update(dt){
      if(world.state==='ready'){
        updateFeathers(dt); updateBats(dt); updateRain(dt); updateParticles(dt); return;
      }
      if(world.state==='over'){
        world.flash=Math.max(0,world.flash-dt*1.2);updateParticles(dt);world.shake*=.88;return;
      }

      world.time+=dt;world.run+=dt;
      world.distance+=world.speed*60*dt;

      // Aumento muito lento, mas agora com um teto um pouco mais alto.
      world.targetSpeed=Math.min(3.95,2.75+world.run*.0045);
      world.speed=lerp(world.speed,world.targetSpeed,1-Math.pow(.002,dt));

      // Clima e bioma — ciclos longos, com crossfade contínuo.
      const bDur=44,bFade=9;
      world.biomeClock+=dt;
      if(world.biomeClock>=bDur) {world.biomeClock=0;world.biome=(world.biome+1)%3;world.banner=BIOMES[world.biome].tag;world.bannerLife=1.6;burst(CW*.7,220,BIOMES[world.biome].accent,18,90);}
      world.biomeFade=smooth(clamp((world.biomeClock-(bDur-bFade))/bFade,0,1));

      world.climateClock+=dt;
      const cd=CLIMATES[world.climate].duration;
      if(world.climateClock>=cd){world.climateClock=0;world.climate=(world.climate+1)%3;}
      world.climateFade=smooth(clamp((world.climateClock-(cd-7))/7,0,1));

      // Input buffer
      if(input.buffered>0){input.buffered-=dt;performFlap();input.buffered=0;}
      bird.vy += 860*dt;
      bird.vy=clamp(bird.vy,-420,620);
      bird.y+=bird.vy*dt;
      bird.rot=lerp(bird.rot,clamp(bird.vy*.001,-.48,.55),.12);
      bird.wing+=dt*(7+Math.abs(bird.vy)*.008);
      bird.liftGlow=Math.max(0,bird.liftGlow-dt*2.8);

      // Topo: bounce suave, nunca mata.
      if(bird.y<58){bird.y=58;bird.vy=Math.max(65,bird.vy*.15);burst(bird.x,bird.y,'#48E7FF',4,50)}
      // ÚNICA morte: chão.
      if(bird.y>=458){bird.y=458;gameOver();return}

      const dx=world.speed*60*dt;
      patternX-=dx;
      if(patternX<CW+260 && lights.length<13)schedulePattern(0.4);
      updateLights(dt,dx);

      world.comboTimer=Math.max(0,world.comboTimer-dt);
      if(world.comboTimer<=0)world.combo=0;
      world.flash=Math.max(0,world.flash-dt*(world.flash>.3?1.6:2.9));
      world.shake*=Math.pow(.05,dt);

      updateFeathers(dt);
      updateBats(dt);
      updateRain(dt);
      updateParticles(dt);

      bird.trailTimer-=dt;
      if(bird.trailTimer<=0){
        bird.trailTimer=world.quality==='low'?.055:.045;
        if(particles.length<220) addParticle(bird.x-22,bird.y+4,'#39FF65',{vx:rnd(-24,-8),vy:rnd(-8,8),life:.45,size:rnd(.8,2.2),gravity:-4});
      }

      world.score += dt*4;
      hudClock += dt;
      if(hudClock >= .10){ hudClock=0; hud(); }
    }

    function render(){
      ctx.save();
      if(world.shake>0)ctx.translate(rnd(-world.shake,world.shake),rnd(-world.shake,world.shake));
      drawBackground();
      for(const it of lights)drawLight(it);
      if(world.climate===1)drawRain();
      drawParticles();
      drawPopups();
      drawBird();
      drawBanner();
      drawVignette();
      drawGameOverlay();
      ctx.restore();
    }

    function stopLoop(){
      running=false;
      if(raf){ cancelAnimationFrame(raf); raf=0; }
    }

    function startLoop(){
      if(running)return;
      running=true;
      last=performance.now();
      lastRender=0;
      raf=requestAnimationFrame(loop);
    }

    function loop(now){
      if(!running)return;
      let dt=(now-last)/1000;
      last=now;
      dt=clamp(dt,0,.034);

      // Em telas fracas, a cena de espera usa 30 FPS; durante a partida
      // o desktop mantém 60 FPS para preservar a resposta dos comandos.
      const shouldRender = world.state==='play' || (now-lastRender >= targetFrameMs);
      update(dt);
      if(shouldRender){
        render();
        lastRender=now;
        frame++;
      }
      raf=requestAnimationFrame(loop);
    }

    const stage=canvas.closest('.game__stage') || canvas;
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          if(entries[0]?.isIntersecting) startLoop();
          else stopLoop();
        }, {rootMargin:'180px 0px', threshold:0.01})
      : null;

    observer?.observe(stage);
    document.addEventListener('visibilitychange', () => {
      if(document.hidden) stopLoop();
      else if(!observer || stage.getBoundingClientRect().bottom>0 && stage.getBoundingClientRect().top<window.innerHeight) startLoop();
    }, {passive:true});

    hud();
    showButton(true);
    startLoop();
  }

  window.initZaraGame=initGame;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGame,{once:true});
  else initGame();
})();
