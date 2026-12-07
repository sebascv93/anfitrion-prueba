/* Anfitrión · chat web de demostración (sin servidor: la configuración viaja en el enlace) */
(function(){
  var app=document.getElementById('app'),cfg;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fail(){app.innerHTML='<div class="err"><h2>No encontramos este chat</h2><p>El enlace está incompleto. Vuelve a copiarlo desde tu panel de Anfitrión.</p><p><a href="index.html">Ir a Anfitrión</a></p></div>';}
  var tok=(location.hash||'').slice(1);
  if(!/^[zj][A-Za-z0-9_-]+$/.test(tok)){fail();return;}
  ANF.readToken(tok).then(function(c){if(!c||!c.n)throw 0;cfg=c;start();}).catch(fail);
  function start(){
  var color=ANF.validHex(cfg.c)?cfg.c:'#B4501D';
  document.documentElement.style.setProperty('--c',color);
  document.documentElement.style.setProperty('--ct',ANF.contrastText(color));
  document.title=cfg.n+' · Asistente virtual';
  var tone=ANF.TONES.filter(function(t){return t.id===cfg.t;})[0]||ANF.TONES[0];
  var open=ANF.isOpen(cfg.h);
  var faqs=(cfg.q||[]).slice();
  function ic(n){return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>';}
  app.innerHTML='<header><div class="av" aria-hidden="true">'+esc(cfg.n.charAt(0).toUpperCase())+'</div><div><h1>'+esc(cfg.n)+'</h1><small><span class="dot"></span>Asistente virtual · '+(open?'en horario de atención':'fuera de horario')+'</small></div></header>'+
    '<div class="ai">'+ic('robot')+'<span>Estás hablando con un asistente de inteligencia artificial, no con una persona. No compartas datos sensibles.</span></div>'+
    '<div class="demo">Chat de demostración creado con Anfitrión (prototipo).</div>'+
    '<div id="log" role="log" aria-live="polite" aria-label="Conversación"></div><div class="chips" id="chips"></div>'+
    '<form id="f"><input id="q" autocomplete="off" placeholder="Escribe tu pregunta…" aria-label="Tu mensaje" maxlength="300"><button class="send" aria-label="Enviar">'+ic('paper-plane-tilt')+'</button></form>'+
    '<footer>Las respuestas «dato de ejemplo» son provisionales · Hecho con Anfitrión</footer>';
  var log=document.getElementById('log');
  function add(cls,html){var d=document.createElement('div');d.className=cls;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
  function bot(text,ex){
    var t=add('typing','<i></i><i></i><i></i><span class="sr-only">Escribiendo…</span>');
    setTimeout(function(){t.remove();add('m b',esc(text)+(ex?'<br><span class="ex">Dato de ejemplo</span>':''));},450);
  }
  function hoursText(){return ANF.scheduleText(cfg.h);}
  function closedNotice(){
    var nx=ANF.nextOpening(cfg.h);
    return tone.closed+' '+(cfg.hc?cfg.hc+' ':'')+(nx?'Volvemos '+nx+'. ':'')+'Puedo contarte lo que sé y, si quieres, dejar un recado para que el equipo te responda.';
  }
  // Intenciones básicas además de las FAQ
  var INTENTS=[
    {k:['horario','hora','abris','abierto','cerrais','cierra','abre','cuando'],a:function(){return 'Nuestro horario de atención (hora peninsular):\n'+hoursText()+(open?'\nAhora mismo estamos en horario.':'\n'+closedNotice());}},
    {k:['donde','direccion','llegar','ubicacion','ubicado','situado','mapa'],a:function(){return cfg.dir?('Estamos en '+cfg.l+'. '+cfg.dir):('Estamos en '+cfg.l+'. No tengo la dirección exacta aquí y no quiero inventármela: déjanos un recado y te la enviamos.');}},
    {k:['telefono','llamar','contacto','whatsapp','persona','humano','hablar'],a:function(){return 'Puedes escribirnos al WhatsApp '+cfg.w+' o dejar aquí un recado y te responderá una persona del equipo'+(open?'.':' en cuanto volvamos.');}},
    {k:['web','instagram','redes','pagina'],a:function(){return cfg.web?('Nos encuentras en '+cfg.web+'.'):'Ahora mismo no tengo ese dato. Puedes dejar un recado y te lo pasamos.';}},
    {k:['quienes','sois','informacion','negocio','descripcion'],a:function(){return cfg.d||('Somos '+cfg.n+', en '+cfg.l+'. Pregúntame lo que necesites.');}}
  ];
  function intent(q){
    var t=ANF.tokens(q);
    for(var i=0;i<INTENTS.length;i++){if(INTENTS[i].k.some(function(k){return t.indexOf(k)>=0||t.some(function(w){return w.indexOf(k)===0&&k.length>4;});}))return INTENTS[i].a();}
    return null;
  }
  function leadForm(){
    var d=add('lead','<strong>Déjanos tu recado</strong><input id="ln" aria-label="Tu nombre" placeholder="Tu nombre" maxlength="60"><input id="lc" aria-label="Teléfono o correo" placeholder="Teléfono o correo" maxlength="80"><textarea id="lm" aria-label="Tu mensaje" rows="2" placeholder="Tu mensaje" maxlength="300"></textarea><button type="button">Enviar recado</button>');
    d.querySelector('button').onclick=function(){
      var n=d.querySelector('#ln').value.trim(),c=d.querySelector('#lc').value.trim(),m=d.querySelector('#lm').value.trim();
      if(!n||!c){d.querySelector('button').textContent='Faltan nombre y contacto';return;}
      var key='anfitrion_recados';var arr=JSON.parse(localStorage.getItem(key)||'[]');arr.push({n:n,c:c,m:m,at:new Date().toISOString(),biz:cfg.n});localStorage.setItem(key,JSON.stringify(arr));
      d.innerHTML='<strong>Recado guardado</strong><span>Gracias, '+esc(n)+'. '+(open?'Te responderemos en breve.':'Te responderemos cuando volvamos.')+'</span><small style="color:#7a7484">(Demo: el recado solo se guarda en este navegador.)</small>';
      log.scrollTop=log.scrollHeight;
    };
  }
  function answer(q){
    var n=ANF.tokens(q);
    if(/recado|reserv|cita|mesa/.test(ANF.tokens(q).join(' '))&&!ANF.bestFaq(q,faqs)){bot('¡Claro! Déjame tus datos y el equipo te confirma.');setTimeout(leadForm,500);return;}
    var f=ANF.bestFaq(q,faqs);
    if(f){bot(f.a,f.ex);return;}
    var a=intent(q);if(a){bot(a);return;}
    if(!n.length){bot('¡Hola! Pregúntame lo que necesites sobre '+cfg.n+'.');return;}
    bot(tone.unknown+' Si quieres, déjame un recado y te responde una persona del equipo'+(open?'.':' cuando volvamos.'));
    setTimeout(leadForm,500);
  }
  // Bienvenida
  bot(tone.sample(cfg.n)+(cfg.f?' '+cfg.f:''));
  if(!open)setTimeout(function(){add('notice',ic('moon')+'<span>'+esc(closedNotice())+'</span>');},500);
  var chips=document.getElementById('chips');
  faqs.slice(0,4).concat([{q:'¿Cuál es vuestro horario?'},{q:'Dejar un recado'}]).forEach(function(f){
    var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=f.q;
    b.onclick=function(){add('m u',esc(f.q));if(f.q==='Dejar un recado'){bot('Perfecto, aquí tienes el formulario.');setTimeout(leadForm,500);}else answer(f.q);};
    chips.appendChild(b);
  });
  document.getElementById('f').onsubmit=function(e){e.preventDefault();var i=document.getElementById('q'),v=i.value.trim();if(!v)return;add('m u',esc(v));i.value='';answer(v);};
  }
})();
