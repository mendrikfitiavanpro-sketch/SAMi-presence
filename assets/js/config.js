/* CONFIGURATION UNIQUE : c'est ici que l'on change la version, la clé publique et la liste des fichiers de chaque page. */
const CFG={
  V:"2026.12.08-1",   /* À CHANGER à chaque mise à jour : force le rechargement des fichiers modifiés */
  SB:"https://hwzlpkswspvvmqrpftzz.supabase.co",
  KEY:"sb_publishable_YyxnogelYqmc_IMAAg3A6Q_8fd9tMTQ",   /* clé publique uniquement, jamais la clé secrète */
  BUNDLE:true,       /* true = un seul fichier compilé par page (plus rapide) ; les sources restent dans src/ */
  PWA:true,           /* true = application installable avec cache (voir LISEZMOI.md) ; false pour désactiver */
  PAGES:{
    utilisateur:["core","roles","ui","tasks","feedback","hira","fitaovana","user/core","user/pointage","user/app","user/presences","user/members","user/home"],
    admin:["core","roles","ui","tasks","feedback","hira","fitaovana","console/core","console/charts","console/dashboard","console/members","console/presences","console/export","console/accounts"],
    superadmin:["core","roles","ui","tasks","feedback","hira","fitaovana","console/core","console/charts","console/dashboard","console/members","console/presences","console/export","console/accounts"]
  }
};
