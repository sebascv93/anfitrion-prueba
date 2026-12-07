/* Landing: menú móvil, cabecera, entrada al hacer scroll y registro simulado (sin backend) */
(function(){
  var top=document.getElementById('top');
  function onScroll(){top.classList.toggle('scrolled',window.scrollY>8);}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});

  var btn=document.getElementById('menu-btn'),nav=document.getElementById('nav');
  btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú');});
  nav.addEventListener('click',function(e){if(e.target.closest('a,button')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');}});

  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.05});
    els.forEach(function(el){io.observe(el);});
  }else els.forEach(function(el){el.classList.add('in');});

  var dlg=document.getElementById('signup');
  function openSignup(e){
    if(e)e.preventDefault();
    if(localStorage.getItem('anfitrion_user')){location.href='app.html';return;}
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
    document.getElementById('su-email').focus();
  }
  document.querySelectorAll('[data-open-signup]').forEach(function(b){b.addEventListener('click',openSignup);});
  dlg.querySelector('[data-close]').addEventListener('click',function(){dlg.close();});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
  document.querySelectorAll('a[aria-disabled="true"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();});});
  document.getElementById('signup-form').addEventListener('submit',function(e){
    e.preventDefault();
    var email=document.getElementById('su-email').value.trim(),pass=document.getElementById('su-pass').value,ok=document.getElementById('su-privacy').checked,err=document.getElementById('su-error');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='Escribe un correo válido.';return;}
    if(pass.length<8){err.textContent='La contraseña necesita al menos 8 caracteres.';return;}
    if(!ok){err.textContent='Tienes que aceptar la política de privacidad.';return;}
    localStorage.setItem('anfitrion_user',JSON.stringify({email:email,created:new Date().toISOString()}));
    location.href='app.html';
  });
})();
