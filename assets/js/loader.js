/* Charge la feuille de style puis les fichiers JS de la page, dans l'ordre, avec le numéro de version (CFG.V). */
(function(){
  var V=CFG.V,head=document.head,list=(CFG.PAGES[PAGE]||[]).concat(["pwa"]);
  function show(){document.body.classList.add("ready")}
  var css=document.createElement("link");css.rel="stylesheet";css.href="assets/css/app.css?v="+V;css.onload=show;css.onerror=show;head.appendChild(css);
  setTimeout(show,3000);
  list.forEach(function(f,i){
    var s=document.createElement("script");s.src="assets/js/"+f+".js?v="+V;s.async=false;
    if(i==list.length-1)s.onload=function(){if(typeof start=="function")start()};
    s.onerror=function(){document.body.classList.add("ready");document.body.insertAdjacentHTML("afterbegin","<p style='padding:20px;font-family:sans-serif'>Erreur de chargement ("+f+"). Vérifiez la connexion puis actualisez la page.</p>")};
    head.appendChild(s)})
})();
