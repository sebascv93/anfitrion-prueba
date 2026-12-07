/* Anfitrión · datos y utilidades compartidas (sin backend, sin claves) */
var ANF = (function(){
  var SECTORS = [
    {id:'casa-rural', name:'Casa rural', help:'Alojamiento rural, cortijos y apartamentos turísticos', icon:'house'},
    {id:'hotel', name:'Hotel', help:'Hoteles pequeños, hostales y pensiones', icon:'bed'},
    {id:'restaurante', name:'Restaurante', help:'Restaurantes, bares, tabernas y cafeterías', icon:'fork-knife'},
    {id:'clinica', name:'Clínica', help:'Fisioterapia, dental, veterinaria, estética', icon:'stethoscope'},
    {id:'peluqueria', name:'Peluquería', help:'Peluquerías, barberías y centros de belleza', icon:'scissors'},
    {id:'taller', name:'Taller', help:'Talleres mecánicos y de reparación', icon:'wrench'},
    {id:'otro', name:'Otro', help:'Cuéntanos a qué te dedicas', icon:'sparkle'}
  ];
  // Respuestas de ejemplo: se marcan como «dato de ejemplo» hasta que el dueño las cambie.
  var FAQS = {
    'casa-rural':[
      ['¿Hay aparcamiento?','Sí, hay aparcamiento gratuito junto a la casa.'],
      ['¿Se admiten mascotas?','Sí, admitimos perros pequeños y medianos sin coste extra. Avísanos al reservar.'],
      ['¿A qué hora es la entrada y la salida?','La entrada es a partir de las 15:00 y la salida antes de las 12:00.'],
      ['¿Cómo se llega desde el pueblo más cercano?','Desde el pueblo son unos 10 minutos en coche por carretera asfaltada. Te enviamos la ubicación al reservar.'],
      ['¿La casa tiene calefacción o chimenea?','Sí, tiene calefacción y chimenea con leña incluida en invierno.'],
      ['¿El desayuno está incluido?','El desayuno no está incluido, pero la cocina está totalmente equipada.']
    ],
    'hotel':[
      ['¿A qué hora es el check-in y el check-out?','El check-in es desde las 14:00 y el check-out hasta las 12:00.'],
      ['¿Hay desayuno?','Sí, servimos desayuno de 8:00 a 10:30 por un suplemento.'],
      ['¿Hay aparcamiento?','Tenemos aparcamiento concertado a 200 metros.'],
      ['¿Tenéis habitaciones familiares?','Sí, tenemos habitaciones familiares para cuatro personas.'],
      ['¿Cómo llego desde la estación o el centro?','Estamos a 10 minutos a pie del centro y a 15 de la estación.']
    ],
    'restaurante':[
      ['¿Se puede reservar mesa?','Sí, puedes dejar aquí tu recado con el día, la hora y el número de personas, y te confirmamos.'],
      ['¿Hay menú del día?','Sí, de martes a viernes al mediodía tenemos menú del día.'],
      ['¿Tenéis opciones vegetarianas o carta de alérgenos?','Sí, tenemos platos vegetarianos y carta de alérgenos a tu disposición.'],
      ['¿Hasta qué hora es la cocina?','La cocina cierra 45 minutos antes de la hora de cierre.'],
      ['¿Hay terraza o tronas?','Sí, tenemos terraza y tronas para los más pequeños.']
    ],
    'clinica':[
      ['¿Cómo pido cita?','Puedes dejar aquí tu recado con tu nombre y la franja que prefieres, y te llamamos para confirmar.'],
      ['¿Cuál es el horario de atención?','Atendemos según el horario que ves en este chat.'],
      ['¿Atendéis urgencias?','No atendemos urgencias. Ante una urgencia, llama al 112.'],
      ['¿Hace falta aportar alguna prueba o receta?','Si tienes informes o pruebas previas, tráelos el día de la cita.']
    ],
    'peluqueria':[
      ['¿Cómo reservo?','Déjanos aquí tu recado con el servicio y el día que prefieres, y te confirmamos la hora.'],
      ['¿Cuánto tarda un corte o un tinte?','Un corte, unos 30 minutos; un tinte, alrededor de hora y media.'],
      ['¿Atendéis a niños?','Sí, atendemos a niños de todas las edades.'],
      ['¿Cuál es el horario?','Atendemos según el horario que ves en este chat.']
    ],
    'taller':[
      ['¿Cómo pido cita?','Déjanos aquí tu recado con el modelo del coche y lo que le pasa, y te damos cita.'],
      ['¿Hacéis diagnosis o ITV?','Hacemos diagnosis y preparamos el coche para la ITV.'],
      ['¿Puedo dejar el coche fuera de horario?','Sí, avísanos antes y te explicamos cómo dejar las llaves.'],
      ['¿Dais presupuesto por adelantado?','Sí, siempre damos presupuesto antes de reparar.']
    ],
    'otro':[
      ['¿Cuál es el horario?','Atendemos según el horario que ves en este chat.'],
      ['¿Dónde estáis?','Pregúntanos y te enviamos la ubicación.'],
      ['¿Cómo puedo contactar con una persona?','Déjanos aquí tu recado y te respondemos en horario de atención.']
    ]
  };
  var TONES = [
    {id:'cercano', name:'Cercano', when:'Casas rurales y negocios familiares', sample:function(n){return '¡Hola! Soy el asistente virtual de '+n+'. Te ayudo con lo que necesites saber.';},
     unknown:'Uy, eso no lo sé seguro y prefiero no inventármelo.', closed:'Ahora mismo estamos fuera de horario, pero te dejo la información que tengo.'},
    {id:'profesional', name:'Profesional', when:'Hoteles, clínicas y talleres', sample:function(n){return 'Buenos días. Soy el asistente virtual de '+n+'. Puedo informarle sobre horarios, servicios y reservas.';},
     unknown:'No dispongo de esa información y no quiero darle un dato incorrecto.', closed:'En este momento nos encontramos fuera del horario de atención.'},
    {id:'divertido', name:'Divertido', when:'Restaurantes y negocios con trato informal', sample:function(n){return '¡Hola! Aquí el anfitrión digital de '+n+'. ¿Qué te cuento?';},
     unknown:'¡Me has pillado! Eso no lo sé y no me lo voy a inventar.', closed:'¡Ahora mismo tenemos la persiana bajada!'}
  ];
  var PALETTE = [
    {name:'Terracota',hex:'#B4501D'},{name:'Oliva',hex:'#5C6B3A'},{name:'Azul noche',hex:'#1E3A5F'},
    {name:'Arenisca',hex:'#C4A574'},{name:'Vino',hex:'#7A2E2E'}
  ];
  var DAYS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

  function defaultSchedule(){
    return DAYS.map(function(d,i){
      return {open: i<5, split:true, a1:'09:00', a2:'14:00', b1:'17:00', b2:'20:00'};
    });
  }
  function slug(s){
    return (s||'mi-negocio').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40) || 'mi-negocio';
  }
  // Codificación base64url de JSON con soporte Unicode: el enlace lleva la configuración,
  // así funciona en cualquier dispositivo sin servidor.
  function encode(obj){
    var bytes=new TextEncoder().encode(JSON.stringify(obj)),bin='';
    bytes.forEach(function(b){bin+=String.fromCharCode(b);});
    return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode(str){
    str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';
    var bin=atob(str),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function validHex(h){return /^#[0-9a-fA-F]{6}$/.test(h);}
  function lum(hex){var f=function(i){var v=parseInt(hex.substr(i,2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(1)+.7152*f(3)+.0722*f(5);}
  function contrastText(hex){
    var L=lum(hex),cw=1.05/(L+.05),ci=(L+.05)/(lum('#16141b')+.05);
    return cw>=ci?'#ffffff':'#16141b';
  }
  function scheduleText(s){
    return s.map(function(d,i){
      if(!d.open) return DAYS[i]+': cerrado';
      return DAYS[i]+': '+d.a1+'–'+d.a2+(d.split?' y '+d.b1+'–'+d.b2:'');
    }).join('\n');
  }
  // Hora actual del negocio (Europe/Madrid)
  function madridNow(){
    var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    var o={};parts.forEach(function(p){o[p.type]=p.value;});
    var idx={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6}[o.weekday];
    return {day:idx, min:(parseInt(o.hour,10)%24)*60+parseInt(o.minute,10)};
  }
  function toMin(t){var p=(t||'0:0').split(':');return parseInt(p[0],10)*60+parseInt(p[1],10);}
  function inRange(m,a,b){var x=toMin(a),y=toMin(b);if(y<=x)y+=1440;return (m>=x&&m<y)||(m+1440>=x&&m+1440<y);}
  function isOpen(s,now){
    now=now||madridNow();var d=s[now.day];
    if(d&&d.open&&(inRange(now.min,d.a1,d.a2)||(d.split&&inRange(now.min,d.b1,d.b2))))return true;
    // tramo que pasa de medianoche desde el día anterior
    var p=s[(now.day+6)%7];
    if(p&&p.open){var end=p.split?p.b2:p.a2,start=p.split?p.b1:p.a1;if(toMin(end)<=toMin(start)&&now.min<toMin(end))return true;}
    return false;
  }
  function nextOpening(s,now){
    now=now||madridNow();
    for(var k=0;k<8;k++){
      var di=(now.day+k)%7,d=s[di];if(!d||!d.open)continue;
      var starts=[d.a1].concat(d.split?[d.b1]:[]);
      for(var j=0;j<starts.length;j++){
        if(k>0||toMin(starts[j])>now.min){
          return (k===0?'hoy':k===1?'mañana':'el '+DAYS[di].toLowerCase())+' a las '+starts[j];
        }
      }
    }
    return null;
  }
  // Coincidencia simple por palabras
  var STOP='el la los las un una unos unas de del al a en y o u que se me te le lo es son hay para por con sin mi tu su vuestro vuestra vosotros teneis tienes tiene como cual cuales qué este esta eso esto si no ya muy mas pero hola buenas buenos dias tardes noches gracias puedo puede podeis quiero saber favor algo alguna alguno'.split(' ');
  function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ ]+/g,' ');}
  function stem(w){return w.length>4?w.replace(/(es|s)$/,''):w;}
  function tokens(s){return norm(s).split(/\s+/).filter(function(w){return w.length>2&&STOP.indexOf(w)<0;}).map(stem);}
  // Sinónimos habituales: cada grupo se reduce a una misma etiqueta
  var SYN=[
    ['perro','perra','gato','mascota','animal','animale','admit'],
    ['aparcamiento','aparcar','parking','coche','aparca'],
    ['entrada','llegada','checkin','check','llegar'],
    ['salida','checkout','marcharse','dejar'],
    ['desayuno','desayunar','almuerzo'],
    ['precio','cuesta','cuanto','tarifa','coste','vale','euros'],
    ['wifi','internet'],
    ['reserva','reservar','cita','mesa','turno'],
    ['vegetariano','vegano','alergeno','celiaco','gluten','intolerancia'],
    ['chimenea','calefaccion','frio','calor','aire'],
    ['nino','nina','hijo','trona','bebe','familia','familiare']
  ];
  function canon(w){
    for(var i=0;i<SYN.length;i++){for(var j=0;j<SYN[i].length;j++){var x=SYN[i][j];if(w===x||(x.length>=5&&w.indexOf(x)===0)||(w.length>=5&&x.indexOf(w)===0))return '#'+i;}}
    return w;
  }
  function similar(a,b){if(a===b)return true;var n=Math.min(a.length,b.length);if(n<5)return false;return a.slice(0,5)===b.slice(0,5);}
  function bestFaq(q,faqs){
    var qt=tokens(q).map(canon);if(!qt.length)return null;
    var best=null,bs=0;
    faqs.forEach(function(f){
      var ft=tokens(f.q+' '+(f.k||'')).map(canon),at=tokens(f.a).map(canon),s=0;
      qt.forEach(function(w){
        if(ft.some(function(x){return similar(x,w);}))s+=2;else if(at.some(function(x){return similar(x,w);}))s+=1;
      });
      if(s>bs){bs=s;best=f;}
    });
    return bs>=1.5?best:null;
  }

  // Enlace compacto: las FAQ de ejemplo viajan como índice, el horario como cifras,
  // y todo se comprime (deflate) si el navegador lo permite.
  function pack(cfg){
    var base=(FAQS[cfg.s]||FAQS.otro);
    var h=cfg.h.map(function(d){if(!d.open)return '';var t=[d.a1,d.a2].concat(d.split?[d.b1,d.b2]:[]);return t.join('').replace(/:/g,'');}).join(',');
    var q=cfg.q.map(function(f){if(f.ex){for(var i=0;i<base.length;i++){if(base[i][0]===f.q&&base[i][1]===f.a)return i;}}return f.ex?[f.q,f.a,1]:[f.q,f.a];});
    var o={s:cfg.s,n:cfg.n,l:cfg.l,t:cfg.t,c:cfg.c.replace('#',''),h:h,q:q};
    ['so','d','w','dir','web','f','hc'].forEach(function(k){if(cfg[k])o[k]=cfg[k];});
    return o;
  }
  function unpack(o){
    if(o.v===1)return o; // formato antiguo
    var base=(FAQS[o.s]||FAQS.otro);
    var h=o.h.split(',').map(function(x){
      if(!x)return {open:false,split:false,a1:'09:00',a2:'14:00',b1:'17:00',b2:'20:00'};
      var t=x.match(/\d{4}/g).map(function(v){return v.slice(0,2)+':'+v.slice(2);});
      return {open:true,split:t.length>2,a1:t[0],a2:t[1],b1:t[2]||'17:00',b2:t[3]||'20:00'};
    });
    var q=o.q.map(function(f){if(typeof f==='number'){var b=base[f];return {q:b[0],a:b[1],ex:1};}return f[2]?{q:f[0],a:f[1],ex:1}:{q:f[0],a:f[1]};});
    var r={s:o.s,n:o.n,l:o.l,t:o.t,c:'#'+o.c,h:h,q:q};
    ['so','d','w','dir','web','f','hc'].forEach(function(k){r[k]=o[k]||'';});
    return r;
  }
  function b64u(bytes){var bin='';for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function unb64u(str){str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';var bin=atob(str),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b;}
  function streamBytes(bytes,stream){return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function(ab){return new Uint8Array(ab);});}
  function makeToken(cfg){
    var raw=new TextEncoder().encode(JSON.stringify(pack(cfg)));
    if(typeof CompressionStream==='undefined')return Promise.resolve('j'+b64u(raw));
    return streamBytes(raw,new CompressionStream('deflate-raw')).then(function(z){return 'z'+b64u(z);},function(){return 'j'+b64u(raw);});
  }
  function readToken(tok){
    var kind=tok[0],bytes=unb64u(tok.slice(1));
    var p=kind==='z'?streamBytes(bytes,new DecompressionStream('deflate-raw')):Promise.resolve(bytes);
    return p.then(function(b){return unpack(JSON.parse(new TextDecoder().decode(b)));});
  }
  return {makeToken:makeToken,readToken:readToken,SECTORS:SECTORS,FAQS:FAQS,TONES:TONES,PALETTE:PALETTE,DAYS:DAYS,defaultSchedule:defaultSchedule,slug:slug,
    encode:encode,decode:decode,validHex:validHex,contrastText:contrastText,scheduleText:scheduleText,
    madridNow:madridNow,isOpen:isOpen,nextOpening:nextOpening,bestFaq:bestFaq,tokens:tokens};
})();
