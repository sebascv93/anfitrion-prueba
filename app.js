/* Anfitrión · flujo de personalización (8 pantallas) */
(function(){
  var user=JSON.parse(localStorage.getItem('anfitrion_user')||'null');
  if(!user){location.replace('index.html');return;}
  document.getElementById('who').textContent=user.email;
  document.getElementById('logout').onclick=function(){localStorage.removeItem('anfitrion_user');location.href='index.html';};

  var KEY='anfitrion_config';
  var st=JSON.parse(localStorage.getItem(KEY)||'null')||{
    step:0, sector:'', otro:'', name:'', town:'', desc:'', wa:'', addr:'', web:'',
    tone:'cercano', phrase:'', schedule:ANF.defaultSchedule(), closedMsg:'',
    faqs:null, faqSector:'', color:'#B4501D', returnTo:null, created:null
  };
  function save(){localStorage.setItem(KEY,JSON.stringify(st));}
  function icon(n,c){return '<svg class="ico'+(c?' '+c:'')+'" aria-hidden="true" focusable="false"><use href="#i-'+n+'"/></svg>';}
  function $(id){return document.getElementById(id);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function sectorName(){var s=ANF.SECTORS.filter(function(x){return x.id===st.sector;})[0];return s?(s.id==='otro'&&st.otro?st.otro:s.name):'—';}
  function tone(){return ANF.TONES.filter(function(t){return t.id===st.tone;})[0]||ANF.TONES[0];}
  function bizName(){return st.name||'tu negocio';}
  function ensureFaqs(){
    if(!st.faqs||st.faqSector!==st.sector){
      st.faqs=(ANF.FAQS[st.sector]||ANF.FAQS.otro).map(function(p){return {q:p[0],a:p[1],on:true,ex:true};});
      st.faqSector=st.sector;
    }
  }
  var TITLES=['Elige tu sector','Nombre y datos del negocio','Tono del asistente','Horario de atención','Preguntas frecuentes del negocio','Color del chat web','Revisa tu asistente','Tu demo está lista'];

  var screens=[
    // 1. Sector
    {render:function(){
      return '<h2>¿A qué se dedica tu negocio?</h2><p class="sub">Con el sector te proponemos preguntas frecuentes, frases y datos de ejemplo.</p>'+
      '<div class="choices">'+ANF.SECTORS.map(function(s){return '<button type="button" class="choice" data-sector="'+s.id+'" aria-pressed="'+(st.sector===s.id)+'"><span class="ci">'+icon(s.icon)+'</span><strong>'+s.name+'</strong><span class="t">'+s.help+'</span></button>';}).join('')+'</div>'+
      '<div id="otro-box" style="display:'+(st.sector==='otro'?'block':'none')+'"><label for="otro">¿A qué te dedicas?</label><input type="text" id="otro" maxlength="60" placeholder="Por ejemplo, estudio de yoga" value="'+esc(st.otro)+'"></div>';
    },bind:function(){
      document.querySelectorAll('[data-sector]').forEach(function(b){b.onclick=function(){
        st.sector=b.dataset.sector;document.querySelectorAll('[data-sector]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
        $('otro-box').style.display=st.sector==='otro'?'block':'none';save();};});
      var o=$('otro');o.oninput=function(){st.otro=o.value;save();};
    },validate:function(){if(!st.sector)return 'Elige un sector para continuar.';if(st.sector==='otro'&&!st.otro.trim())return 'Cuéntanos en pocas palabras a qué te dedicas.';}},

    // 2. Datos
    {render:function(){
      function f(id,label,val,opt,ph,type,hint){return '<label for="'+id+'">'+label+(opt?' <span class="hint">(opcional)</span>':'')+(hint?' <span class="hint">'+hint+'</span>':'')+'</label><input type="'+(type||'text')+'" id="'+id+'" value="'+esc(val)+'" placeholder="'+ph+'">';}
      return '<h2>Nombre y datos del negocio</h2><p class="sub">Con esto el asistente se presenta y tu enlace toma un nombre legible.</p>'+
      '<div class="row2"><div>'+f('name','Nombre comercial',st.name,0,'Casa El Olivar')+'</div><div>'+f('town','Localidad',st.town,0,'Ronda')+'</div></div>'+
      '<label for="desc">Breve descripción <span class="hint">(opcional, máx. 400 caracteres)</span></label><textarea id="desc" maxlength="400" placeholder="Qué hace distinto a tu negocio">'+esc(st.desc)+'</textarea>'+
      f('wa','Número de WhatsApp Business',st.wa,0,'+34 600 000 000','tel','Solo para las instrucciones y los recados; no automatizamos WhatsApp.')+
      '<div class="row2"><div>'+f('addr','Dirección o cómo llegar',st.addr,1,'Ctra. A-374, km 3')+'</div><div>'+f('web','Web o Instagram',st.web,1,'@casaelolivar')+'</div></div>';
    },bind:function(){['name','town','desc','wa','addr','web'].forEach(function(k){var e=$(k);e.oninput=function(){st[k]=e.value;save();};});},
    validate:function(){if(!st.name.trim())return 'Escribe el nombre comercial.';if(!st.town.trim())return 'Escribe la localidad.';
      if(!/^\+?[0-9 ]{9,16}$/.test(st.wa.trim()))return 'Escribe un teléfono válido, por ejemplo +34 600 000 000.';}},

    // 3. Tono
    {render:function(){
      return '<h2>¿Cómo quieres que hable tu asistente?</h2><p class="sub">En todos los tonos se presenta como inteligencia artificial.</p>'+
      '<div class="choices">'+ANF.TONES.map(function(t){return '<button type="button" class="choice" data-tone="'+t.id+'" aria-pressed="'+(st.tone===t.id)+'"><strong>'+t.name+'</strong><span class="t">'+t.when+'</span></button>';}).join('')+'</div>'+
      '<div class="sample" id="sample"></div>'+
      '<label for="phrase">Una frase tuya, si quieres <span class="hint">(opcional)</span></label><input type="text" id="phrase" maxlength="120" placeholder="Por ejemplo: ¡Aquí se viene a desconectar!" value="'+esc(st.phrase)+'">';
    },bind:function(){
      function upd(){$('sample').textContent='«'+tone().sample(bizName())+(st.phrase?' '+st.phrase:'')+'»';}
      document.querySelectorAll('[data-tone]').forEach(function(b){b.onclick=function(){st.tone=b.dataset.tone;document.querySelectorAll('[data-tone]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});save();upd();};});
      $('phrase').oninput=function(){st.phrase=this.value;save();upd();};upd();
    }},

    // 4. Horario
    {render:function(){
      return '<h2>Horario de atención</h2><p class="sub">Fuera de este horario, el chat lo avisa con amabilidad y ofrece dejar un recado. Hora peninsular española.</p>'+
      '<div class="tools"><button type="button" class="btn btn-ghost btn-small" id="copy-mon">Copiar el lunes a laborables</button><button type="button" class="btn btn-ghost btn-small" id="close-we">Cerrar fin de semana</button></div>'+
      '<div class="days">'+st.schedule.map(function(d,i){
        return '<div class="day'+(d.open?'':' closed')+'" data-i="'+i+'"><div class="dname"><strong>'+ANF.DAYS[i]+'</strong><label class="switch"><input type="checkbox" data-k="open" '+(d.open?'checked':'')+'> Abierto</label></div>'+
        '<div class="times"><div class="pair"><input type="time" data-k="a1" value="'+d.a1+'" step="900" aria-label="'+ANF.DAYS[i]+' apertura"><span aria-hidden="true">–</span><input type="time" data-k="a2" value="'+d.a2+'" step="900" aria-label="'+ANF.DAYS[i]+' cierre"></div>'+
        '<label class="switch"><input type="checkbox" data-k="split" '+(d.split?'checked':'')+'> Horario partido</label>'+
        '<div class="pair t2" style="display:'+(d.split?'flex':'none')+'"><input type="time" data-k="b1" value="'+d.b1+'" step="900" aria-label="'+ANF.DAYS[i]+' tarde apertura"><span aria-hidden="true">–</span><input type="time" data-k="b2" value="'+d.b2+'" step="900" aria-label="'+ANF.DAYS[i]+' tarde cierre"></div></div></div>';
      }).join('')+'</div>'+
      '<label for="closed">Qué decir si estáis cerrados <span class="hint">(opcional)</span></label><input type="text" id="closed" maxlength="200" placeholder="Por ejemplo: En agosto cerramos por vacaciones; puedes dejar tu recado" value="'+esc(st.closedMsg)+'">';
    },bind:function(){
      function lock(row){var open=row.querySelector('[data-k=open]').checked;row.querySelectorAll('.times input').forEach(function(x){x.disabled=!open;});}
      document.querySelectorAll('.day').forEach(function(row){
        var i=+row.dataset.i;lock(row);
        row.querySelectorAll('input').forEach(function(inp){inp.onchange=function(){
          var k=inp.dataset.k;st.schedule[i][k]=inp.type==='checkbox'?inp.checked:inp.value;save();
          if(k==='open'){row.classList.toggle('closed',!inp.checked);lock(row);}
          if(k==='split')row.querySelector('.t2').style.display=inp.checked?'flex':'none';
        };});
      });
      $('copy-mon').onclick=function(){for(var i=1;i<5;i++)st.schedule[i]=JSON.parse(JSON.stringify(st.schedule[0]));save();show();};
      $('close-we').onclick=function(){st.schedule[5].open=false;st.schedule[6].open=false;save();show();};
      $('closed').oninput=function(){st.closedMsg=this.value;save();};
    },validate:function(){if(!st.schedule.some(function(d){return d.open;}))return 'Marca al menos un día abierto.';}},

    // 5. FAQ
    {render:function(){
      ensureFaqs();save();
      return '<h2>Preguntas frecuentes</h2><p class="sub">Te sugerimos las más habituales en tu sector. Desmarca las que no apliquen y cambia las respuestas por las tuyas: las que no edites se mostrarán como «dato de ejemplo».</p>'+
      '<div id="faqs">'+st.faqs.map(function(f,i){
        return '<div class="faq-item'+(f.on?'':' off')+'" data-i="'+i+'"><div class="head"><label class="switch"><input type="checkbox" data-k="on" '+(f.on?'checked':'')+'> Usar</label><input type="text" data-k="q" value="'+esc(f.q)+'" aria-label="Pregunta"><button type="button" class="link-btn" data-del>Quitar</button></div>'+
        '<textarea data-k="a" aria-label="Respuesta">'+esc(f.a)+'</textarea>'+(f.ex?'<span class="badge badge-warn">Dato de ejemplo</span>':'')+'</div>';
      }).join('')+'</div><div class="tools"><button type="button" class="btn btn-ghost btn-small" id="add-faq">+ Añadir pregunta</button></div>';
    },bind:function(){
      document.querySelectorAll('.faq-item').forEach(function(row){
        var i=+row.dataset.i;
        row.querySelectorAll('[data-k]').forEach(function(inp){inp.oninput=inp.onchange=function(){
          var k=inp.dataset.k;if(k==='on'){st.faqs[i].on=inp.checked;row.classList.toggle('off',!inp.checked);}
          else{st.faqs[i][k]=inp.value;if(st.faqs[i].ex){st.faqs[i].ex=false;var b=row.querySelector('.badge');if(b)b.remove();}}
          save();};});
        row.querySelector('[data-del]').onclick=function(){st.faqs.splice(i,1);save();show();};
      });
      $('add-faq').onclick=function(){st.faqs.push({q:'',a:'',on:true,ex:false});save();show();var t=document.querySelectorAll('.faq-item input[type=text]');t[t.length-1].focus();};
    },validate:function(){
      var on=st.faqs.filter(function(f){return f.on;});
      if(!on.length)return 'Deja al menos una pregunta activa.';
      if(on.some(function(f){return !f.q.trim()||!f.a.trim();}))return 'Completa la pregunta y la respuesta de cada una, o quítala.';
    }},

    // 6. Color
    {render:function(){
      return '<h2>Color de tu chat web</h2><p class="sub">Se usa en la cabecera, los botones y los acentos de tu chat.</p>'+
      '<div class="swatches">'+ANF.PALETTE.map(function(p){return '<button type="button" class="swatch" data-hex="'+p.hex+'" aria-pressed="'+(st.color.toUpperCase()===p.hex)+'"><i style="background:'+p.hex+'"></i>'+p.name+'</button>';}).join('')+'</div>'+
      '<label for="hex">Color personalizado <span class="hint">(código HEX)</span></label><input type="text" id="hex" maxlength="7" style="max-width:180px" value="'+esc(st.color)+'">'+
      '<div class="preview"><div class="ph" id="pv-head"></div><div class="pai">Estás hablando con un asistente de inteligencia artificial.</div><div class="pb"><div class="pmsg" id="pv-msg"></div><div style="margin-top:10px"><span class="btn btn-small" id="pv-btn">Enviar</span></div></div></div>';
    },bind:function(){
      function upd(){var c=st.color,t=ANF.contrastText(c);$('pv-head').style.background=c;$('pv-head').style.color=t;$('pv-head').textContent=bizName();
        $('pv-btn').style.background=c;$('pv-btn').style.color=t;$('pv-msg').textContent=tone().sample(bizName());}
      document.querySelectorAll('[data-hex]').forEach(function(b){b.onclick=function(){st.color=b.dataset.hex;$('hex').value=st.color;
        document.querySelectorAll('[data-hex]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});save();upd();};});
      $('hex').oninput=function(){var v=this.value.trim();if(v&&v[0]!=='#')v='#'+v;if(ANF.validHex(v)){st.color=v.toUpperCase();save();upd();
        document.querySelectorAll('[data-hex]').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.hex===st.color);});}};
      upd();
    },validate:function(){if(!ANF.validHex(st.color))return 'El color debe tener formato #RRGGBB.';}},

    // 7. Revisión
    {render:function(){
      var on=st.faqs.filter(function(f){return f.on;}),ex=on.filter(function(f){return f.ex;}).length;
      function blk(t,body,step){return '<div class="review-block"><div><h3>'+t+'</h3><p>'+body+'</p></div><button type="button" class="link-btn" data-go="'+step+'">Cambiar</button></div>';}
      var warns=[];if(!st.desc.trim())warns.push('No has escrito descripción: el chat no la mostrará.');if(ex)warns.push(ex+' respuesta(s) siguen siendo dato de ejemplo y se marcarán así en la demo.');if(!st.addr.trim())warns.push('Sin dirección, el asistente no dará indicaciones de cómo llegar (no se la inventará).');
      return '<h2>Revisa tu asistente</h2><p class="sub">Si algo no está bien, pulsa «Cambiar»: volverás aquí sin perder el resto.</p>'+
      blk('Sector',esc(sectorName()),0)+
      blk('Nombre y datos',esc(st.name)+' · '+esc(st.town)+'\nWhatsApp: '+esc(st.wa)+(st.addr?'\n'+esc(st.addr):'')+(st.web?'\n'+esc(st.web):''),1)+
      blk('Tono',esc(tone().name)+': «'+esc(tone().sample(bizName()))+'»',2)+
      blk('Horario',esc(ANF.scheduleText(st.schedule)),3)+
      blk('Preguntas frecuentes',on.length+' activas: '+(on.length-ex)+' tuyas y '+ex+' de ejemplo',4)+
      blk('Color','<span style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;background:'+esc(st.color)+'"></span> '+esc(st.color),5)+
      (warns.length?'<div class="warn">'+warns.map(esc).join('<br>')+'</div>':'')+
      '<label class="check" style="margin-top:16px"><input type="checkbox" checked disabled> El chat mostrará siempre que el visitante habla con una inteligencia artificial.</label>';
    },bind:function(){document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){st.returnTo=6;go(+b.dataset.go);};});},
    nextLabel:'Ver mi chat de demostración'},

    // 8. Lista
    {render:function(){return '<p class="sub">Generando tu chat de demostración…</p>';},
    bind:function(){
      if(!st.created){st.created=new Date().toISOString();save();}
      makeLink().then(function(link){
      var end=new Date(new Date(st.created).getTime()+7*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
      var greet='Hola, gracias por escribir a '+st.name+'.\n\nPara atenderte ahora mismo, abre este chat (es un asistente de inteligencia artificial con nuestros datos):\n'+link+'\n\nSi prefieres, déjanos aquí tu mensaje y te responderemos en nuestro horario de atención.';
      var away='Ahora mismo '+st.name+' está fuera de su horario de atención.\n\nPuedes abrir nuestro chat (un asistente de inteligencia artificial) y te ayudará con la información del negocio:\n'+link+'\n\nTambién puedes dejar aquí un recado y te responderemos cuando volvamos.';
      $('screen').innerHTML='<span class="done-badge">'+icon('check-circle')+'Demo generada</span><h2>Tu asistente ya puede atender</h2><p class="sub">Prueba el chat, pega el saludo en WhatsApp Business y, cuando quieras, activa un plan.</p>'+
      '<div class="ready-grid"><div class="qr" id="qr" aria-label="Código QR del chat"></div><div>'+
      '<strong>Enlace de tu chat de demostración</strong><div class="demo-link"><code id="link">'+esc(link)+'</code></div>'+
      '<div class="tools"><a class="btn btn-primary btn-small" id="open-chat" href="'+esc(link)+'" target="_blank" rel="noopener">Abrir mi chat '+icon('arrow-right','ico-arrow')+'</a><button type="button" class="btn btn-ghost btn-small" data-copy="link">'+icon('copy')+' Copiar enlace</button></div>'+
      '<p class="note" style="margin-top:10px">Tu prueba gratuita termina el '+end+'. En la versión final el enlace será corto, del tipo <code>…/'+ANF.slug(st.name)+'</code>.</p></div></div>'+
      '<h3 style="margin-top:24px">Texto para el mensaje de bienvenida</h3><div class="copybox"><pre id="greet">'+esc(greet)+'</pre><button type="button" class="btn btn-ghost btn-small" data-copy="greet">Copiar bienvenida</button></div>'+
      '<h3 style="margin-top:20px">Texto para el mensaje de ausencia</h3><div class="copybox"><pre id="away">'+esc(away)+'</pre><button type="button" class="btn btn-ghost btn-small" data-copy="away">Copiar ausencia</button></div>'+
      '<h3 style="margin-top:20px">Cómo activarlo en WhatsApp Business</h3><ol class="howto"><li>Abre la app WhatsApp Business (no la personal).</li><li>Ve a Ajustes → Herramientas para la empresa.</li><li>Activa el mensaje de bienvenida y pega el primer texto. WhatsApp lo envía la primera vez que alguien te escribe o cuando vuelve tras 14 días sin hablar.</li><li>Si quieres, activa también el mensaje de ausencia con el segundo texto, para fuera de tu horario.</li></ol>'+
      '<div class="tools" style="margin-top:18px"><a class="btn btn-primary" href="index.html#precios">Activar un plan '+icon('arrow-right','ico-arrow')+'</a><button type="button" class="btn btn-ghost" data-go="6">Editar la configuración</button></div>';
      try{var qr=qrcode(0,'L');qr.addData(link);qr.make();$('qr').innerHTML=qr.createImgTag(qr.getModuleCount()>80?2:3,8,'Código QR del chat');}catch(e){$('qr').textContent='El enlace es demasiado largo para un QR legible; en la versión final será corto.';}
      document.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){var t=$(b.dataset.copy).textContent;
        (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='¡Copiado!';},function(){b.textContent='Selecciónalo y cópialo';});};});
      document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(+b.dataset.go);};});
      });
    },hideNav:true}
  ];

  function demoConfig(){
    return {v:1,s:st.sector,so:st.otro,n:st.name.trim(),l:st.town.trim(),d:st.desc.trim(),w:st.wa.trim(),dir:st.addr.trim(),web:st.web.trim(),
      t:st.tone,f:st.phrase.trim(),h:st.schedule,hc:st.closedMsg.trim(),
      q:st.faqs.filter(function(f){return f.on;}).map(function(f){return f.ex?{q:f.q,a:f.a,ex:1}:{q:f.q,a:f.a};}),c:st.color};
  }
  function chatBase(){return new URL('chat.html',location.href).href.split('#')[0];}
  function makeLink(){return ANF.makeToken(demoConfig()).then(function(t){return chatBase()+'#'+t;});}

  function go(i){st.step=Math.max(0,Math.min(7,i));save();show();window.scrollTo(0,0);}
  function renderSteps(){
    $('steps').innerHTML=TITLES.map(function(t,i){
      var cls=i<st.step?'done':i===st.step?'cur':'';
      return '<li class="'+cls+'"><button type="button" data-s="'+i+'"'+(i===st.step?' aria-current="step"':'')+(i<st.step?'':' tabindex="-1" aria-disabled="true"')+'><span class="n">'+(i<st.step?icon('check'):(i+1))+'</span>'+t+'</button></li>';
    }).join('');
    document.querySelectorAll('#steps li.done button').forEach(function(b){b.onclick=function(){go(+b.dataset.s);};});
  }
  function show(){
    var s=screens[st.step];
    $('err').textContent='';
    $('screen').innerHTML=s.render();s.bind&&s.bind();
    $('bar').style.width=((st.step+1)/8*100)+'%';$('pbar').setAttribute('aria-valuenow',st.step+1);
    $('step-label').textContent='Pantalla '+(st.step+1)+' de 8 · '+TITLES[st.step];
    $('nav').style.display=s.hideNav?'none':'flex';
    $('back').style.visibility=st.step===0?'hidden':'visible';
    $('back').innerHTML=icon('arrow-left')+' Atrás';
    var nl=s.nextLabel||(st.returnTo!=null&&st.step<6?'Guardar y volver a la revisión':'Continuar');
    $('next').innerHTML=nl+' '+icon('arrow-right','ico-arrow');
    renderSteps();
  }
  $('back').onclick=function(){go(st.step-1);};
  $('next').onclick=function(){
    var s=screens[st.step],e=s.validate&&s.validate();
    if(e){$('err').textContent=e;return;}
    if(st.returnTo!=null&&st.step<6){var r=st.returnTo;st.returnTo=null;go(r);return;}
    st.returnTo=null;go(st.step+1);
  };
  show();
})();
