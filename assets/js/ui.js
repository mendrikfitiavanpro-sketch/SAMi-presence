/* Icônes, avatars, écran de connexion, déconnexion et page « Mon compte » */
const IC={home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.5a3.5 3.5 0 010 7M18 14.8c2 .6 3.3 2.2 3.5 4.7"/>',cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',dl:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 19.5h16"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',out:'<path d="M14 4h5a1 1 0 011 1v14a1 1 0 01-1 1h-5M10 16l-4-4 4-4M6 12h10"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',log:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',music:'<path d="M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z"/>',tool:'<path d="M14.7 6.3a4 4 0 005 5L21 9.6a6 6 0 01-8.3 7.4L7 22.5a2.1 2.1 0 01-3-3L9.6 13.8A6 6 0 0114.4 3.4L12.7 5z"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',shield:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',chev:'<path d="M6 9l6 6 6-6"/>',task:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6M9 12l2 2 4-4M9 17h6"/>',euro:'<path d="M17 6.5A6 6 0 106 12a6 6 0 0011 5.5M4 10h9M4 14h9"/>',dash:'<rect x="3.5" y="3.5" width="7" height="9" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="15.5" width="7" height="5" rx="2"/>',db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'};
const ic=(n,s)=>`<svg width="${s||20}" height="${s||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const av=(n,t)=>`<span class="av" style="--h:${(n*47)%360}">${e(String(t||"?").trim().charAt(0).toUpperCase())}</span>`;
const pageTop=()=>{const p=document.querySelector(".page");if(p)p.scrollTop=0;window.scrollTo(0,0)};
function loginView(msg){
 document.body.classList.remove("in");
 $("#v").innerHTML=`<div class="login"><div class="lc"><img src="assets/icons/logo.png" class="logo big" alt="SAMi"><div class="script">Bienvenue</div><p class="mute">Connectez-vous pour continuer.</p><label class="lb" for="em">Adresse e-mail</label><input id="em" type="email" autocomplete="username" class="full"><label class="lb" for="pw">Mot de passe</label><input id="pw" type="password" autocomplete="current-password" class="full"><div class="err" id="er" role="alert">${e(msg||"")}</div><button class="main full" id="go">Se connecter</button></div></div>`;
 const go=async()=>{$("#er").textContent="";$("#go").disabled=true;try{await auth({email:$("#em").value.trim(),password:$("#pw").value},"password");start()}catch(x){$("#er").textContent=x.message=="Invalid login credentials"?"Adresse e-mail ou mot de passe incorrect.":x.message;$("#go").disabled=false}};
 $("#go").onclick=go;$("#pw").onkeydown=x=>{if(x.key=="Enter")go()}}
function logout(){store(null);loginView()}
function accountView(v,role){
 v.innerHTML=`<h1>Mon compte</h1><div class="card mute">Chargement…</div>`;
 (async()=>{let u={},p={},l={};
  try{const r=await fetch(SB+"/auth/v1/user",{headers:{apikey:KEY,Authorization:"Bearer "+await tok()}});u=await r.json();p=(await api("GET","profiles?select=nom,role&user_id=eq."+AU.uid))[0]||{};l=(await api("GET","numeros_sami?select=*&user_id=eq."+AU.uid).catch(()=>[]))[0]||{}}catch(x){if(x.message=="auth")return loginView("Session expirée, reconnectez-vous.")}
  const f=t=>t?new Date(t).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—",rl=ROLE[ME.role]||"—",nm=ME.role!="user";
  v.innerHTML=`<h1>Mon compte</h1><div class="card"><div class="who">${av(1,p.nom||AU.email)}<div><b>${e(p.nom||"Sans nom")}</b><div class="mute">${rl}</div></div></div>
  <dl class="fl" style="margin-top:14px"><dt>Nom</dt><dd>${e(p.nom||"—")}</dd><dt>E-mail</dt><dd>${e(AU.email)}</dd><dt>N° SAMi</dt><dd>${l.numero_sami?e(l.numero_sami):"Non rattaché"}</dd><dt>Mobile</dt><dd>${e(l.mobile)||"—"}</dd><dt>Rôle</dt><dd>${rl}</dd>${ME.section?`<dt>Section</dt><dd>${SEC[ME.section]}</dd>`:""}<dt>Compte créé le</dt><dd>${f(u.created_at)}</dd><dt>Dernière connexion</dt><dd>${f(u.last_sign_in_at)}</dd></dl>
  ${ACE?"":`<div class="tools" style="margin-top:12px"><button class="main" id="ed">Modifier mes informations</button></div>`}</div>
  ${ACE?`${nm?`<div class="card"><h2>Mon nom</h2><label class="lb" for="nm">Nom affiché</label><input id="nm" class="full" value="${e(p.nom||"")}"><br><br><button class="main" id="sn">Enregistrer le nom</button></div>`:""}
  <div class="card"><h2>Numéro de mobile</h2><label class="lb" for="mob">Mobile</label><input id="mob" type="tel" class="full" value="${e(l.mobile||"")}" placeholder="034 00 000 00" autocomplete="tel"><div class="err" id="mobe" role="alert"></div><button class="main" id="sm">Enregistrer le numéro</button></div>
  <div class="card"><h2>Adresse e-mail</h2><label class="lb" for="em2">Nouvelle adresse e-mail</label><input id="em2" type="email" autocomplete="off" class="full" value="${e(AU.email)}"><label class="lb" for="ep">Mot de passe actuel (pour confirmer)</label><input id="ep" type="password" autocomplete="current-password" class="full"><div class="err" id="ee" role="alert"></div><button class="main" id="se">Enregistrer l’adresse</button></div>
  <div class="card"><h2>Changer le mot de passe</h2><label class="lb" for="p0">Mot de passe actuel</label><input id="p0" type="password" autocomplete="current-password" class="full"><label class="lb" for="p1">Nouveau mot de passe (8 caractères minimum)</label><input id="p1" type="password" autocomplete="new-password" class="full"><label class="lb" for="p2">Confirmer le nouveau mot de passe</label><input id="p2" type="password" autocomplete="new-password" class="full"><div class="err" id="pe" role="alert"></div><button class="main" id="ps">Enregistrer le mot de passe</button></div>
  <button id="fin">Terminer les modifications</button>`:""}
  ${window.__pwaPrompt?`<div class="card"><h2>Installer l’application</h2><p class="mute">Ajoutez SAMi à l’écran d’accueil de ce téléphone pour l’ouvrir comme une application.</p><button class="main" onclick="pwaInstall()">Installer</button></div>`:""}
  <div class="card"><h2>Session</h2><p class="mute">Vous serez déconnecté de cet appareil. Version ${e(CFG.V)}.</p><button onclick="logout()">${ic("out",18)} Se déconnecter</button></div>`;
  if(!ACE){$("#ed").onclick=()=>{ACE=true;accountView(v,role)};return}
  $("#fin").onclick=()=>{ACE=false;accountView(v,role)};
  if(nm)$("#sn").onclick=async()=>{try{await api("POST","rpc/modifier_mon_nom",{p_nom:$("#nm").value.trim()});toast("Nom enregistré.");accountView(v,role)}catch(x){toast("Échec : "+x.message)}};
  $("#sm").onclick=async()=>{const val=$("#mob").value.trim();$("#mobe").textContent="";try{await api("POST","rpc/modifier_mon_mobile",{p_mobile:val});toast(val?"Numéro de mobile enregistré.":"Numéro de mobile effacé.");accountView(v,role)}catch(x){if(x.message=="auth")return loginView("Session expirée.");$("#mobe").textContent=x.message}};
  $("#se").onclick=async()=>{const em=$("#em2").value.trim().toLowerCase(),pw=$("#ep").value,er=$("#ee");er.textContent="";
   if(!/^\S+@\S+\.\S+$/.test(em))return er.textContent="Adresse e-mail invalide.";
   if(em==AU.email.toLowerCase())return er.textContent="C’est déjà votre adresse actuelle.";
   if(!pw)return er.textContent="Saisissez votre mot de passe pour confirmer.";
   $("#se").disabled=true;
   try{await auth({email:AU.email,password:pw},"password");await api("POST","rpc/modifier_mon_email",{p_email:em});await auth({refresh_token:AU.refresh_token},"refresh_token");toast("Adresse e-mail modifiée.");ACE=false;return accountView(v,role)}
   catch(x){er.textContent=x.message=="Invalid login credentials"?"Le mot de passe est incorrect.":x.message}
   $("#se").disabled=false};
  $("#ps").onclick=async()=>{const a=$("#p0").value,b=$("#p1").value,c=$("#p2").value,er=$("#pe");er.textContent="";
   if(!a)return er.textContent="Saisissez votre mot de passe actuel.";
   if(b.length<8)return er.textContent="Le nouveau mot de passe doit contenir au moins 8 caractères.";
   if(b!=c)return er.textContent="La confirmation ne correspond pas.";
   if(b==a)return er.textContent="Choisissez un mot de passe différent de l’actuel.";
   $("#ps").disabled=true;
   try{await auth({email:AU.email,password:a},"password");
    const r=await fetch(SB+"/auth/v1/user",{method:"PUT",headers:{apikey:KEY,Authorization:"Bearer "+AU.access_token,"Content-Type":"application/json"},body:JSON.stringify({password:b})});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||"Modification impossible");
    toast("Mot de passe modifié.");["p0","p1","p2"].forEach(i=>$("#"+i).value="")}
   catch(x){er.textContent=x.message=="Invalid login credentials"?"Le mot de passe actuel est incorrect.":x.message}
   $("#ps").disabled=false}})()}
let ACE=false;







function evStatic(v){const ed=canE("evenements");
 v.innerHTML=`<div class="hd2"><h1>Événements</h1><span class="tag cR">Données statiques</span></div><p class="mute">Aperçu de démonstration : aucun événement n’est encore enregistré.</p>
 ${ed?`<button class="main full" onclick="toast('L’ajout d’événements sera disponible dans une prochaine version.')">Ajouter un événement</button>`:`<p class="mute">Vue non détaillée. L’autorisation d’édition permet d’ajouter des événements.</p>`}
 <div class="card"><h2>À venir</h2>${[["13","déc.","Sortie annuelle"],["20","déc.","Fin de la collecte"],["27","déc.","Fivoriana de fin d’année"]].map(r=>`<div class="evd" style="margin:12px 0"><div class="dt"><b>${r[0]}</b>${r[1]}</div><div><b>${r[2]}</b></div></div>`).join("")}</div>`}

const MST=["Inactif","Actif","Nouveau"];
const stTag=v=>{v=v||"Inactif";return `<span class="tag ${v=="Actif"?"bP":v=="Nouveau"?"tb":"tg0"}">${e(v)}</span>`};
function statutM(n,cur){$("#md").innerHTML=`<div class="modal"><div class="card" role="dialog" aria-label="Statut du membre"><h2>Statut du membre N° ${n}</h2><p class="mute">Touchez un statut pour l’enregistrer.</p><div class="pills">${MST.map(x=>`<button type="button" class="chs" aria-pressed="${x==cur}" onclick="statutSave(${n},'${x}')">${x}</button>`).join("")}</div><div class="tools" style="margin-top:12px"><button onclick="$('#md').innerHTML=''">Annuler</button></div></div></div>`}
async function statutSave(n,s){try{await api("PATCH","members?numero=eq."+n,{statut:s})}catch(x){if(x.message=="auth")return loginView("Session expirée.");return toast("Échec : "+x.message)}
 $("#md").innerHTML="";toast("Statut modifié : "+s+".");if(typeof LEVEL!="undefined"){await loadAll();render()}else membresU($("#v"))}

const MSF=[["","Tous les statuts"],["Actif","Actifs"],["Nouveau","Nouveaux"],["Inactif","Inactifs"]];
const msOpts=cur=>MSF.map(([k,l])=>`<option value="${k}" ${cur==k?"selected":""}>${l}</option>`).join("");
const msOK=(m,f)=>!f||(m.statut||"Inactif")==f;
