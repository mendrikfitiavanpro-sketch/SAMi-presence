/* Installation sur Android : invite d'installation et service worker (actif seulement si CFG.PWA = true). */
(function(){
  window.addEventListener("beforeinstallprompt",function(ev){ev.preventDefault();window.__pwaPrompt=ev});
  window.pwaInstall=async function(){var p=window.__pwaPrompt;if(!p)return;p.prompt();try{await p.userChoice}catch(x){}window.__pwaPrompt=null;if(typeof render=="function")render()};
  if(CFG.PWA&&"serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
})();
