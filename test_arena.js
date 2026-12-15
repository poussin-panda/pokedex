// Harnais Node: execute le vrai arena.js livre avec un DOM stubbe minimal.
// Lancer: node projects/pokedex/test_arena.js
var fs=require('fs');var vm=require('vm');var path=require('path');
var dir=__dirname;
var DATA=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
var TF={normal:'Normal',fire:'Feu',water:'Eau',electric:'Electrik',grass:'Plante',ice:'Glace',fighting:'Combat',poison:'Poison',ground:'Sol',flying:'Vol',psychic:'Psy',bug:'Insecte',rock:'Roche',ghost:'Spectre',dragon:'Dragon',dark:'Tenebres',steel:'Acier',fairy:'Fee'};
function mkEl(id){return{id:id,value:'',innerHTML:'',textContent:'',style:{},dataset:{},classList:{add:function(){},remove:function(){}},scrollIntoView:function(){}}}
var els={};['selA','selB','vsOut','fightLog','quizImg','quizChoices','quizMsg','quizScore','arena','vsBtn','fightBtn','quizNew'].forEach(function(id){els[id]=mkEl(id)});
els.selA.value='3';els.selB.value='6';
var store={};
global.DATA=DATA;global.TF=TF;
global.localStorage={getItem:function(k){return k in store?store[k]:null},setItem:function(k,v){store[k]=String(v)}};
global.document={getElementById:function(id){return els[id]||null},querySelectorAll:function(){return[]}};
global.window=global;
global.spr=function(id){return 'spr/'+id+'.png'};
global.sprFb=function(el){el.src='fb/'+el.dataset.id+'.png'};
global.cry=function(id){global._cri=id};
global.closeModal=function(){global._closed=true};
var code=fs.readFileSync(path.join(dir,'arena.js'),'utf8');
vm.runInThisContext(code,{filename:'arena.js'});
var fails=0,n=0;
function eq(name,got,want){n++;if(got!==want){console.log('FAIL',name,'got',got,'want',want);fails++}else console.log('OK',name,'=',got)}
function ok(name,cond,extra){n++;if(!cond){console.log('FAIL',name,extra||'');fails++}else console.log('OK',name)}
// Efficacite des types (table moderne)
eq('eff fire>grass',effAtk('fire',['grass']),2);
eq('eff water>fire',effAtk('water',['fire']),2);
eq('eff electric>ground',effAtk('electric',['ground']),0);
eq('eff normal>ghost',effAtk('normal',['ghost']),0);
eq('eff grass>fire/flying (Bulbizarre vs Dracaufeu)',effAtk('grass',['fire','flying']),0.25);
eq('eff poison>fire/flying',effAtk('poison',['fire','flying']),1);
eq('eff dragon>fairy',effAtk('dragon',['fairy']),0);
eq('eff fairy>dragon',effAtk('fairy',['dragon']),2);
eq('eff neutre',effAtk('fire',['normal']),1);
// Meilleur coup
var bul=byId(1),ven=byId(3),cha=byId(6),pika=byId(25);
eq('bestMove Bulbizarre vs Dracaufeu type',bestMove(bul,cha).type,'poison');
eq('bestMove Bulbizarre vs Dracaufeu eff',bestMove(bul,cha).eff,1);
eq('bestMove Dracaufeu vs Florizarre eff',bestMove(cha,ven).eff,2);
eq('bestMove Pikachu vs Racaillou(Sol/Roche) eff',bestMove(pika,byId(74)).eff,0);
// PV niveau 50 formule classique
eq('hpOf Bulbizarre',hpOf(bul),120);
eq('hpOf Florizarre',hpOf(ven),155);
eq('hpOf Dracaufeu',hpOf(cha),153);
// Degats >0 et immunite respectee
var d1=calcDmg(cha,ven,bestMove(cha,ven));
ok('calcDmg Dracaufeu>0',d1>0,d1);
var dImm=calcDmg(pika,byId(74),{type:'electric',eff:0});
eq('calcDmg immunite =1 (plancher)',dImm,1);
// Comparateur
var vs=updateVS();
ok('updateVS pronostic present',vs.indexOf('PRONOSTIC')>=0,vs.slice(0,120));
ok('updateVS affiche les deux noms',vs.indexOf('FLORIZARRE')>=0&&vs.indexOf('DRACAUFEU')>=0);
// Combat auto Florizarre vs Dracaufeu: Dracaufeu plus rapide et one-shot dans tous les cas (random min 0.85)
var log=fight();
ok('fight vainqueur Dracaufeu',log.indexOf('VAINQUEUR : DRACAUFEU')>=0,log);
ok('fight log affiche',els.fightLog.innerHTML.indexOf('COMBAT')>=0);
ok('fight cri du vainqueur',global._cri===6,global._cri);
// Combat inverse des selects: meme vainqueur (vitesse decide)
els.selA.value='6';els.selB.value='3';
var log2=fight();
ok('fight inverse vainqueur Dracaufeu',log2.indexOf('VAINQUEUR : DRACAUFEU')>=0,log2.split('\n').pop());
els.selA.value='3';els.selB.value='6';
// Quiz: nouvelle question puis bonne reponse
newQuiz();
ok('quiz question posee',!!quizAns,quizAns);
ok('quiz silhouette filtee',els.quizImg.style.filter==='brightness(0)');
ok('quiz 4 choix', (els.quizChoices.innerHTML.match(/checkQuiz/g)||[]).length===4, els.quizChoices.innerHTML);
var ansId=quizAns.id;checkQuiz(ansId);
var st=quizState();
eq('quiz score apres bonne reponse',st.score,1);
eq('quiz serie',st.streak,1);
ok('quiz silhouette revelee',els.quizImg.style.filter==='');
checkQuiz(ansId); // verrouille: pas de double comptage
eq('quiz verrou anti-double',quizState().score,1);
newQuiz();checkQuiz(-1);
eq('quiz serie reset sur erreur',quizState().streak,0);
eq('quiz record conserve',quizState().best,1);
// Defier depuis une fiche
defier(25);
eq('defier selA = Pikachu',els.selA.value,'25');
ok('defier adversaire != soi',els.selB.value!=='25',els.selB.value);
ok('defier ferme la fiche',global._closed===true);
console.log(fails===0?('ALL OK '+n+'/'+n):('FAILURES '+fails+'/'+n));
process.exit(fails?1:0);
