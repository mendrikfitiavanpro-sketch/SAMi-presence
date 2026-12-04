/* Page d'entrée : redirige vers la page du niveau de la personne déjà connectée, sinon vers la connexion. */
(async function(){
  var go=function(p){location.replace(p)};
  try{
    var a=JSON.parse(localStorage.getItem("sbauth")||"null");if(!a)return go("utilisateur.html");
    var r=await fetch(CFG.SB+"/rest/v1/profiles?select=role&user_id=eq."+a.uid,{headers:{apikey:CFG.KEY,Authorization:"Bearer "+a.access_token}});
    if(r.ok){var j=await r.json(),p={user:"utilisateur.html",admin:"admin.html",superadmin:"superadmin.html"}[(j[0]||{}).role];if(p)return go(p)}
  }catch(x){}
  go("utilisateur.html")
})();
