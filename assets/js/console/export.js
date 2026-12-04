/* Export CSV et Excel */
function csv(){
 const rows=[["Date","Lieu","N°","Nom complet","Appellation","Statut"]];
 done().forEach(s=>S.members.forEach(m=>rows.push([s.date,s.lieu,m.numero,m.nom_complet,ap(m),stt(s,m.numero)])));
 const q=c=>'"'+String(c).replace(/"/g,'""')+'"';
 const b=new Blob(["\ufeff"+rows.map(r=>r.map(q).join(";")).join("\n")],{type:"text/csv;charset=utf-8"});
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="presences.csv";a.click();
}
function ex(v){
 const XC=S.xc||"fianarankira",D=[...done()].filter(x=>(x.categorie||"fianarankira")==XC).reverse(),n=D.filter(x=>S.sx[x.id]).length;
 v.innerHTML=`<h1>Export</h1><p class="mute">Choisissez la catégorie, cochez les présences à exporter, puis le format.</p><label class="lb" for="xc">Catégorie</label><select id="xc" class="full" style="max-width:320px" onchange="S.xc=this.value;render()">${["fianarankira","fivoriana"].map(k=>`<option value="${k}" ${XC==k?"selected":""}>${CAT[k]}</option>`).join("")}</select><div style="height:12px"></div>
 <div class="card"><div class="hd2"><h2 style="margin:0">Présences enregistrées (${D.length})</h2><label class="chk2"><input type="checkbox" ${D.length&&n==D.length?"checked":""} onchange="selAll(this.checked)"> Tout sélectionner</label></div>
 ${D.length?D.map(x=>`<label class="sx"><input type="checkbox" ${S.sx[x.id]?"checked":""} onchange="S.sx['${x.id}']=this.checked;render()"><span><b>${e(fd(x.date))}</b><br><span class="mute">${e(lieuOf(x))}, ${pct(x)}% présents</span></span></label>`).join(""):`<p class="mute">Aucune présence validée pour l’instant.</p>`}</div>
 <div class="card"><h2>Format</h2><div class="seg" role="radiogroup" aria-label="Format du fichier">${[["csv","CSV (.csv)"],["xlsx","Excel (.xlsx)"]].map(([k,l])=>`<button role="radio" aria-checked="${(S.fmt||"csv")==k}" onclick="S.fmt='${k}';render()">${l}</button>`).join("")}</div>
 <p class="mute" style="margin-top:12px">Colonne 1 : n. Colonne 2 : Appellation. Ensuite une colonne par présence : la date en première ligne, puis le statut (P, R ou A) de chaque membre.</p>
 <button class="main" ${n?"":"disabled"} onclick="doEx()">${ic("dl",18)} Exporter ${n} présence${n>1?"s":""}</button></div>`}
function selAll(c){done().filter(x=>(x.categorie||"fianarankira")==(S.xc||"fianarankira")).forEach(x=>S.sx[x.id]=c);render()}
function table(){const XC=S.xc||"fianarankira",D=done().filter(x=>S.sx[x.id]&&(x.categorie||"fianarankira")==XC);
 const H=D.map(x=>{const d=new Date(x.date+"T12:00").toLocaleDateString("fr-FR");return D.filter(y=>y.date==x.date).length>1?d+" ("+lieuOf(x)+")":d});
 const r=[["n","Appellation"].concat(H)];pop({categorie:XC}).forEach(m=>r.push([m.numero,ap(m)].concat(D.map(x=>stt(x,m.numero)))));return r}
const lib=()=>window.XLSX?Promise.resolve():new Promise((ok,ko)=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";t.onload=ok;t.onerror=ko;document.head.appendChild(t)});
function saveFile(b,n){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
async function doEx(){const T=table(),st=new Date().toISOString().slice(0,10);
 if((S.fmt||"csv")=="csv"){const q=c=>'"'+String(c==null?"":c).replace(/"/g,'""')+'"';saveFile(new Blob(["\ufeff"+T.map(r=>r.map(q).join(";")).join("\n")],{type:"text/csv;charset=utf-8"}),"presences-"+st+".csv");return toast("Fichier CSV téléchargé.")}
 try{await lib();const wb=XLSX.utils.book_new(),w=XLSX.utils.aoa_to_sheet(T);w["!cols"]=T[0].map((_,i)=>({wch:i==1?24:i==0?6:Math.max(11,String(T[0][i]).length+2)}));XLSX.utils.book_append_sheet(wb,w,"Présences");XLSX.writeFile(wb,"presences-"+st+".xlsx");toast("Fichier Excel téléchargé.")}
 catch(x){toast("Excel indisponible : essayez le format CSV.")}}

