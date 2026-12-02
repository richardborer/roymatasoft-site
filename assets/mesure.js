/* Mesure d'audience : Google Analytics 4, chargé seulement après l'accord du visiteur.
   - Sans identifiants (BALISE ou ID vide), ce fichier ne fait rien : ni bandeau, ni cookie, ni appel à Google.
   - Tant que le visiteur n'a pas cliqué sur « Accepter », aucun script de Google n'est chargé.
   - Le choix (accord ou refus) est gardé six mois dans le stockage local, puis redemandé ; à l'échéance,
     les cookies de mesure sont supprimés (Google ne tient pas compte d'une durée de vie fixée ici : essai du 2 déc. 2026).
   - Le lien « Cookies » du pied de page rouvre le bandeau pour changer d'avis.
   - Hors du domaine de production (aperçu local), le bandeau s'affiche mais rien n'est envoyé. */
(function(){
  var BALISE='GTM-M5ZPRD9D';                  // balise Google du site, telle que Google la donne à l'installation
  var ID='G-Q6XJ31YKQJ';                      // identifiant de mesure GA4 porté par cette balise
  var DOMAINES=['roymatasoft.com','www.roymatasoft.com'];
  var CLE='mesure', SIX_MOIS=183*864e5;
  if(!/^G-[A-Z0-9]{4,}$/.test(ID)||!/^GTM-[A-Z0-9]{4,}$/.test(BALISE))return;

  var racine=(document.currentScript&&document.currentScript.src||'').replace(/assets\/mesure\.js.*$/,'');
  var charge=false, bandeau=null;

  function lire(){
    try{var c=JSON.parse(localStorage.getItem(CLE)||'null');if(c&&(c.c==='oui'||c.c==='non')&&Date.now()-c.t<SIX_MOIS)return c.c;}catch(e){}
    return null;
  }
  function ecrire(c){try{localStorage.setItem(CLE,JSON.stringify({c:c,t:Date.now()}));}catch(e){}}

  function charger(){
    if(charge)return; charge=true;
    if(DOMAINES.indexOf(location.hostname)<0){if(window.console)console.info('Mesure d\'audience acceptée : rien n\'est envoyé hors du site en ligne.');return;}
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments);};
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+BALISE;
    document.head.appendChild(s);
  }
  function effacerCookies(){
    var h=location.hostname.split('.'), doms=[''];
    for(var i=0;i<h.length-1;i++)doms.push(';domain=.'+h.slice(i).join('.'));
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(n.indexOf('_ga')===0)doms.forEach(function(d){document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d;});
    });
  }
  function choisir(c){
    var avant=lire(); ecrire(c); fermer();
    if(c==='oui')charger();
    else{window['ga-disable-'+ID]=true;effacerCookies();if(avant==='oui'&&charge)location.reload();}
  }

  function fermer(){if(bandeau){bandeau.remove();bandeau=null;}}
  function ouvrir(){
    if(bandeau)return;
    var actuel=lire();
    bandeau=document.createElement('div');
    bandeau.className='mesure';
    bandeau.setAttribute('role','dialog');
    bandeau.setAttribute('aria-label','Mesure d\'audience');
    bandeau.innerHTML=
      '<p class="mesure-titre">Mesure d\'audience</p>'+
      '<p>Nous aimerions mesurer la fréquentation de ce site avec Google Analytics, qui dépose des cookies. Rien n\'est chargé sans votre accord. <a href="'+racine+'confidentialite/#mesure">En savoir plus</a></p>'+
      (actuel?'<p class="mesure-etat">Votre choix actuel : '+(actuel==='oui'?'accepté':'refusé')+'.</p>':'')+
      '<div class="mesure-choix"><button type="button" data-c="non">Refuser</button><button type="button" data-c="oui">Accepter</button></div>';
    bandeau.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-c');if(c)choisir(c);});
    document.body.appendChild(bandeau);
  }

  var st=document.createElement('style');
  st.textContent=
    '.mesure{position:fixed;left:20px;bottom:20px;z-index:60;width:min(400px,calc(100vw - 40px));padding:22px 24px 20px;background:var(--surface);color:var(--texte);border:1px solid var(--filet);border-radius:12px;box-shadow:0 18px 40px -18px rgba(32,33,37,.45);font:400 14px/1.6 Inter,system-ui,sans-serif}'+
    '.mesure p{margin:0 0 14px;font-size:14px;line-height:1.6;color:var(--texte)}'+
    '.mesure .mesure-titre{font:500 1.05rem/1.3 Jost,sans-serif;color:var(--encre);margin-bottom:8px}'+
    '.mesure .mesure-etat{color:var(--discret);font-size:13px}'+
    '.mesure a{color:var(--accent-fort);text-decoration:underline;text-underline-offset:3px}'+
    '.mesure-choix{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}'+
    '.mesure-choix button{padding:12px 10px;border-radius:var(--rayon);border:1px solid var(--accent);background:transparent;color:var(--encre);font:500 14px Inter,sans-serif;cursor:pointer;transition:background .15s}'+
    '.mesure-choix button:hover{background:var(--accent-doux)}'+
    '@media (max-width:480px){.mesure{left:12px;right:12px;bottom:12px;width:auto;padding:18px 18px 16px}}';
  document.head.appendChild(st);

  function demarrer(){
    var liens=document.querySelector('footer .liens');
    if(liens){
      var a=document.createElement('a');a.href='#';a.setAttribute('role','button');a.textContent='Cookies';
      a.addEventListener('click',function(e){e.preventDefault();ouvrir();});
      liens.appendChild(a);
    }
    var c=lire();
    if(c==='oui')charger();else if(c===null){effacerCookies();ouvrir();}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',demarrer);else demarrer();
})();
