/* Export CSV et Excel : présences (Fianarankira, Fivoriana), liste membre, tâches, événements, budget */
const XCATS=[["fianarankira","Fianarankira"],["fivoriana","Fivoriana"],["membres","Liste membre"],["taches","Tâches"],["evenements","Événements"],["budget","Budget"]];
const fdt2=t=>t?new Date(t).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const fd2=d=>d?new Date(d.length>10?d:d+"T12:00").toLocaleDateString("fr-FR"):"";
const TSTAT={en_attente:"En attente de validation",ouverte:"En cours",faite:"Finie",refusee:"Refusée"};
function tkFiltre(){const d1=S.xd1||"",d2=S.xd2||"",k=S.xdt||"cree";return(TK.d?TK.d.t:[]).filter(t=>{const d=k=="delai"?(t.delai||""):(t.cree_a||"").slice(0,10);return(!d1||d>=d1)&&(!d2||d<=d2)})}
function ex(v){
 const XC=S.xc||"fianarankira",pres=XC=="fianarankira"||XC=="fivoriana";
 const D=pres?[...done()].filter(x=>(x.categorie||"fianarankira")==XC).reverse():[],n=D.filter(x=>S.sx[x.id]).length;
 let body="",ok=true,lab="Exporter",note="";
 if(pres){
  body=`<div class="card"><div class="hd2"><h2 style="margin:0">Présences enregistrées (${D.length})</h2><label class="chk2"><input type="checkbox" ${D.length&&n==D.length?"checked":""} onchange="selAll(this.checked)"> Tout sélectionner</label></div>
  ${D.length?D.map(x=>`<label class="sx"><input type="checkbox" ${S.sx[x.id]?"checked":""} onchange="S.sx['${x.id}']=this.checked;render()"><span><b>${e(fd(x.date))}</b><br><span class="mute">${e(lieuOf(x))}, ${pct(x)}% présents</span></span></label>`).join(""):`<p class="mute">Aucune présence validée pour l’instant.</p>`}</div>`;
  ok=n>0;lab=`Exporter ${n} présence${n>1?"s":""}`;note="Colonne 1 : n. Colonne 2 : Appellation. Ensuite une colonne par présence : la date en première ligne, puis le statut (P, R ou A) de chaque personne."}
 else if(XC=="membres"){
  body=`<div class="card"><h2>Liste membre</h2><p class="mute">${S.members.length} membres, avec toutes les informations de leur fiche, sur une seule page.</p></div>`;ok=S.members.length>0;lab="Exporter la liste"}
 else if(XC=="taches"){const L=tkFiltre(),k=S.xdt||"cree";
  body=`<div class="card"><h2>Tâches</h2><p class="mute">Choisissez une plage de dates, ou laissez vide pour tout exporter.</p>
  <label class="lb" for="xdt">La plage s’applique à</label><select id="xdt" class="full" onchange="S.xdt=this.value;render()"><option value="cree" ${k=="cree"?"selected":""}>La date de proposition</option><option value="delai" ${k=="delai"?"selected":""}>Le délai</option></select>
  <div class="two"><div><label class="lb" for="xd1">Du</label><input id="xd1" type="date" class="full" value="${e(S.xd1||"")}" onchange="S.xd1=this.value;render()"></div><div><label class="lb" for="xd2">Au</label><input id="xd2" type="date" class="full" value="${e(S.xd2||"")}" onchange="S.xd2=this.value;render()"></div></div>
  <p class="mute" style="margin-top:12px">${L.length} tâche${L.length>1?"s":""} dans cette plage.</p></div>`;ok=L.length>0;lab=`Exporter ${L.length} tâche${L.length>1?"s":""}`;
  note="Pour chaque tâche : type, attribution, statut, progression, délai, dates, qui l’a proposée, qui l’a créée ou validée, qui l’a clôturée, commentaire de clôture et motif de refus."}
 else{body=`<div class="card"><h2>${(XCATS.find(x=>x[0]==XC)||[0,""])[1]}</h2><p class="mute">Aucune donnée pour l’instant : cette liste est vide.</p></div>`;ok=false;lab="Rien à exporter"}
 v.innerHTML=`<h1>Export</h1><p class="mute">Choisissez ce que vous voulez exporter, puis le format.</p>
 <label class="lb" for="xc">Liste</label><select id="xc" class="full" style="max-width:320px" onchange="S.xc=this.value;render()">${XCATS.map(([k,l])=>`<option value="${k}" ${XC==k?"selected":""}>${l}</option>`).join("")}</select><div style="height:12px"></div>
 ${body}
 <div class="card"><h2>Format</h2><div class="seg" role="radiogroup" aria-label="Format du fichier">${[["csv","CSV (.csv)"],["xlsx","Excel (.xlsx)"]].map(([k,l])=>`<button role="radio" aria-checked="${(S.fmt||"csv")==k}" onclick="S.fmt='${k}';render()">${l}</button>`).join("")}</div>
 ${note?`<p class="mute" style="margin-top:12px">${note}</p>`:""}<br><button class="main" ${ok?"":"disabled"} onclick="doEx()">${ic("dl",18)} ${lab}</button></div>`}
function selAll(c){done().filter(x=>(x.categorie||"fianarankira")==(S.xc||"fianarankira")).forEach(x=>S.sx[x.id]=c);render()}
function presTable(XC){const D=done().filter(x=>S.sx[x.id]&&(x.categorie||"fianarankira")==XC);
 const H=D.map(x=>{const d=new Date(x.date+"T12:00").toLocaleDateString("fr-FR");return D.filter(y=>y.date==x.date).length>1?d+" ("+lieuOf(x)+")":d});
 const r=[["n","Appellation"].concat(H)];pop({categorie:XC}).forEach(m=>r.push([m.numero,ap(m)].concat(D.map(x=>stt(x,m.numero)))));return r}
const membresTable=()=>[["N°","Statut","Nom complet","Appellation","Classe","Date de naissance","Année d’adhésion","Adresse","Père","Contact du père","Mère","Contact de la mère","Tuteur","Contact du tuteur"]].concat(S.members.map(m=>[m.numero,m.statut||"Inactif",m.nom_complet,ap(m),m.classe,fd2(m.date_naissance),m.annee_adhesion||"",m.adresse,m.nom_pere,m.contact_pere,m.nom_mere,m.contact_mere,m.tuteur,m.contact_tuteur]));
function tachesTable(){const C=TK.d.c;
 return [["Tâche","Détail","Type","Attribution","Statut","Progression (%)","Délai","Date de proposition","Proposée par","Créée ou validée par","Date de création ou de validation","Clôturée par","Date de clôture","Commentaire de clôture","Motif de refus","Personnes concernées (tâche collective)"]].concat(tkFiltre().map(t=>{
  const cl=C.filter(c=>c.tache_id==t.id&&c.cloture).pop(),rf=C.filter(c=>c.tache_id==t.id&&c.refus).pop(),ci=cibOf(t.id);
  return [t.nom,t.detail,TYP[t.type||"groupe"],aLabel(t),TSTAT[t.statut]||t.statut,prog(t),fd2(t.delai),fdt2(t.cree_a),who(t.cree_par),t.valide_par?who(t.valide_par):"",fdt2(t.valide_a),t.fait_par?who(t.fait_par):"",fdt2(t.fait_a),cl?cl.texte:"",rf?rf.texte:"",ci.map(c=>who(c.user_id)+(c.fait?" (validé le "+fdt2(c.fait_a)+")":" (en attente)")).join(" ; ")]}))}
const table=()=>{const XC=S.xc||"fianarankira";return XC=="membres"?membresTable():XC=="taches"?tachesTable():presTable(XC)};
const lib=()=>window.XLSX?Promise.resolve():new Promise((ok,ko)=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";t.onload=ok;t.onerror=ko;document.head.appendChild(t)});
function saveFile(b,n){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function doEx(){const T=table(),st=new Date().toISOString().slice(0,10),XC=S.xc||"fianarankira",nm={fianarankira:"presences-fianarankira",fivoriana:"presences-fivoriana",membres:"liste-membres",taches:"taches"}[XC],sh={fianarankira:"Fianarankira",fivoriana:"Fivoriana",membres:"Membres",taches:"Tâches"}[XC];
 if((S.fmt||"csv")=="csv"){const q=c=>'"'+String(c==null?"":c).replace(/"/g,'""')+'"';saveFile(new Blob(["\ufeff"+T.map(r=>r.map(q).join(";")).join("\n")],{type:"text/csv;charset=utf-8"}),nm+"-"+st+".csv");return toast("Fichier CSV téléchargé.")}
 try{await lib();const wb=XLSX.utils.book_new(),w=XLSX.utils.aoa_to_sheet(T);w["!cols"]=T[0].map((_,i)=>({wch:Math.min(40,Math.max(8,...T.slice(0,60).map(r=>String(r[i]==null?"":r[i]).length))+2)}));XLSX.utils.book_append_sheet(wb,w,sh);XLSX.writeFile(wb,nm+"-"+st+".xlsx");toast("Fichier Excel téléchargé.")}
 catch(x){toast("Excel indisponible : essayez le format CSV.")}}
