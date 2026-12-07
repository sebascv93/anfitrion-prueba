/* Slider del hero: 5 conversaciones que se escriben solas dentro del teléfono.
   Un único reloj (requestAnimationFrame) controla barra de progreso y escritura; se detiene al pausar. */
(function(){
  var stage=document.getElementById('carrusel');if(!stage)return;
  var slides=[].slice.call(stage.querySelectorAll('.slide'));
  var segs=[].slice.call(stage.querySelectorAll('.seg'));
  var btnPrev=document.getElementById('car-prev'),btnNext=document.getElementById('car-next'),btnPause=document.getElementById('car-pause');
  var label=document.getElementById('car-label'),labelVis=label.querySelector('.car-vis'),labelSr=label.querySelector('.sr-only');
  var gName=stage.querySelector('.g-name'),gLink=stage.querySelector('.g-link');
  var DUR=5000,N=slides.length,START=slides.findIndex(function(s){return s.hasAttribute('data-static');});
  var mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced=mq.matches,cur=-1,t=0,last=0,raf=0,userPaused=false,hover=false,focusKb=false,touching=false,visible=true;
  // guion temporal de cada conversación (ms): [aparece usuario, puntos, empieza respuesta, ...]
  var TL=[{show:250},{dots:650,show:1250},{show:2250},{dots:2600,show:3150}];

  // Preparación: respuestas por palabras y puntos de «escribiendo»
  slides.forEach(function(s){
    s._msgs=[].slice.call(s.querySelectorAll('.msg'));
    s._msgs.forEach(function(m,i){
      if(m.classList.contains('bot')){
        var mt=m.querySelector('.mt'),words=mt.textContent.split(' ');
        mt.innerHTML='';words.forEach(function(w,k){var sp=document.createElement('span');sp.className='w';sp.textContent=w;mt.appendChild(sp);if(k<words.length-1)mt.appendChild(document.createTextNode(' '));});
        m._w=[].slice.call(mt.querySelectorAll('.w'));
        var ty=document.createElement('div');ty.className='typing';ty.setAttribute('aria-hidden','true');ty.innerHTML='<i></i><i></i><i></i>';
        m.parentNode.insertBefore(ty,m);m._ty=ty;
      }
      m._s={vis:false,wc:-1,ty:false,done:false};
    });
  });

  function setMsg(m,vis,wc,ty,done){
    var st=m._s;
    if(st.vis!==vis){m.classList.toggle('show',vis);st.vis=vis;}
    if(m._ty&&st.ty!==ty){m._ty.classList.toggle('on',ty);st.ty=ty;}
    if(m._w&&st.wc!==wc){m._w.forEach(function(w,k){w.classList.toggle('show',k<wc);});st.wc=wc;}
    if(st.done!==done){m.classList.toggle('done',done);st.done=done;}
  }
  function render(s,tt){
    s._msgs.forEach(function(m,i){
      var d=TL[i],bot=!!m._w;
      if(tt<0){setMsg(m,false,0,false,false);return;}
      var vis=tt>=d.show,ty=bot&&tt>=d.dots&&tt<d.show;
      var wc=0,done=false;
      if(bot&&vis){var n=m._w.length,step=Math.min(55,850/n);wc=Math.min(n,Math.floor((tt-d.show)/step)+1);done=wc>=n;}
      if(!bot)done=vis;
      setMsg(m,vis,wc,ty,done);
    });
  }
  function renderAll(s){s._msgs.forEach(function(m){setMsg(m,true,m._w?m._w.length:0,false,true);});}

  function swapText(el,txt){if(el.textContent===txt)return;stage.classList.add('swapping');setTimeout(function(){el.textContent=txt;},170);}
  function announce(i){
    var s=slides[i],txt='Ejemplo '+(i+1)+' de '+N+' · '+s.dataset.label;
    labelSr.textContent='. '+s.dataset.sr;
    if(reduced){labelVis.textContent=txt;return;}
    label.classList.add('out');
    setTimeout(function(){labelVis.textContent=txt;label.classList.remove('out');},170);
  }
  function live(){label.setAttribute('aria-live',(reduced||userPaused||hover||focusKb)?'polite':'off');}

  function go(i,manual){
    i=(i+N)%N;if(i===cur)return;
    var first=cur<0,s=slides[i];
    if(cur>=0){slides[cur].classList.remove('on');}
    if(!first)live();
    if(reduced){renderAll(s);}else{render(s,-1);render(s,0);}
    s.classList.add('on');
    s.style.transform='';
    cur=i;t=0;
    segs.forEach(function(g,k){
      g.classList.toggle('done',k<i);
      if(k===i)g.setAttribute('aria-current','true');else g.removeAttribute('aria-current');
      g.querySelector('i').style.transform=k===i?'scaleX('+(reduced?1:0)+')':'';
    });
    if(first){labelVis.textContent='Ejemplo '+(i+1)+' de '+N+' · '+s.dataset.label;labelSr.textContent='. '+s.dataset.sr;}
    else announce(i);
    stage.dataset.hl=s.dataset.hl||'';
    swapText(gName,s.dataset.name);swapText(gLink,s.dataset.link);
    setTimeout(function(){stage.classList.remove('swapping');},360);
  }

  function running(){return !reduced&&!userPaused&&!hover&&!focusKb&&!touching&&visible&&!document.hidden;}
  function tick(now){
    raf=0;
    if(reduced){return;}
    var dt=Math.min(100,now-last);last=now;
    if(running()){
      t+=dt;
      var s=slides[cur];
      render(s,t);
      segs[cur].querySelector('i').style.transform='scaleX('+Math.min(1,t/DUR)+')';
      if(t>=DUR){go(cur+1);}
    }
    raf=requestAnimationFrame(tick);
  }
  function start(){if(!raf&&!reduced){last=performance.now();raf=requestAnimationFrame(tick);}}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}

  function setReduced(r){
    reduced=r;stage.classList.toggle('rm',r);
    slides.forEach(function(s){s.style.transform='';});
    if(r){stop();renderAll(slides[cur<0?START:cur]);segs.forEach(function(g,k){g.querySelector('i').style.transform='';});live();}
    else{var c=cur;cur=-1;go(c<0?START:c);start();live();}
    labelVis.textContent='Ejemplo '+(cur+1)+' de '+N+' · '+slides[cur].dataset.label;
  }
  function updatePauseBtn(){
    btnPause.classList.toggle('paused',userPaused);
    btnPause.setAttribute('aria-label',userPaused?'Reproducir presentación':'Pausar presentación');
  }

  // Controles
  btnPrev.addEventListener('click',function(){go(cur-1,true);});
  btnNext.addEventListener('click',function(){go(cur+1,true);});
  btnPause.addEventListener('click',function(){userPaused=!userPaused;updatePauseBtn();live();});
  segs.forEach(function(g){g.addEventListener('click',function(){go(+g.dataset.i,true);});});
  stage.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    var k=e.key,handled=true;
    if(k==='ArrowRight'||k==='ArrowDown')go(cur+1,true);
    else if(k==='ArrowLeft'||k==='ArrowUp')go(cur-1,true);
    else if(k==='Home')go(0,true);
    else if(k==='End')go(N-1,true);
    else handled=false;
    if(handled){e.preventDefault();var f=stage.querySelector('.seg[aria-current="true"]');if(e.target.classList&&e.target.classList.contains('seg')&&f)f.focus();}
  });
  // Pausa al pasar el ratón y al enfocar con teclado
  stage.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hover=true;live();}});
  stage.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hover=false;live();}});
  stage.addEventListener('focusin',function(e){focusKb=!!(e.target.matches&&e.target.matches(':focus-visible'));live();});
  stage.addEventListener('focusout',function(e){if(!stage.contains(e.relatedTarget)){focusKb=false;live();}});

  // Deslizar con el dedo: arrastre con encaje (cambia al pasar de 50 px o vuelve a su sitio)
  var phone=stage.querySelector('.phone'),sx=0,sy=0,drag=false,dx=0,pid=null;
  phone.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    touching=true;drag=true;sx=e.clientX;sy=e.clientY;dx=0;pid=e.pointerId;
  });
  phone.addEventListener('pointermove',function(e){
    if(!drag||e.pointerId!==pid)return;
    dx=e.clientX-sx;
    if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-sy)){
      var s=slides[cur];s.classList.add('drag');s.classList.remove('settle');
      s.style.transform='translateX('+(dx*.6)+'px)';s.style.opacity=Math.max(.35,1-Math.abs(dx)/320);
    }
  });
  function end(e,cancel){
    if(!drag||(e&&e.pointerId!==pid))return;
    drag=false;touching=false;
    var s=slides[cur];s.classList.remove('drag');
    if(!cancel&&Math.abs(dx)>50){s.style.transform='';s.style.opacity='';go(cur+(dx<0?1:-1),true);}
    else if(s.style.transform){s.classList.add('settle');s.style.transform='';s.style.opacity='';setTimeout(function(){s.classList.remove('settle');},280);}
  }
  phone.addEventListener('pointerup',function(e){end(e,false);});
  phone.addEventListener('pointercancel',function(e){end(e,true);});

  if('IntersectionObserver' in window){new IntersectionObserver(function(es){visible=es[0].isIntersecting;},{threshold:.15}).observe(stage);}
  document.addEventListener('visibilitychange',function(){last=performance.now();});
  var onChange=function(e){setReduced(e.matches);};
  if(mq.addEventListener)mq.addEventListener('change',onChange);else if(mq.addListener)mq.addListener(onChange);

  stage.classList.toggle('rm',reduced);
  go(reduced?START:0);
  updatePauseBtn();live();
  if(!reduced)start();
})();
