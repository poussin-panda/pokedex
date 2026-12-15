// V3 screens harness: node projects/pokedex/test_screens.js
var fs=require('fs');var vm=require('vm');var path=require('path');var dir=__dirname;
var DATA=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
var TF={normal:'Normal',fire:'Feu',water:'Eau',electric:'Electrik',grass:'Plante',ice:'Glace',fighting:'Combat',poison:'Poison',ground:'Sol',flying:'Vol',psychic:'Psy',bug:'Insecte',rock:'Roche',ghost:'Spectre',dragon:'Dragon',dark:'Tenebres',steel:'Acier',fairy:'Fee'};
function mkEl(id){var cl={};return{id:id,value:'',innerHTML:'',textContent:'',src:'',style:{},dataset:{},classList:{add:function(c){cl[c]=1},remove:function(c){delete cl[c]},contains:function(c){return !!cl[c]}},scrollIntoView:function(){}}}
var els={};['selA','selB','cmpA','cmpB','vsOut','cmpOut','fightLog','quizImg','quizChoices','quizMsg','quizScore','arena','vsBtn','fightBtn','cmpBtn','quizNew','arenaImgA','arenaImgB','arenaNameA','arenaNameB','cmpImgA','cmpImgB','cmpNameA','cmpNameB','arenaPreview','screen-pokedex','screen-arena','screen-comparator','screen-quiz'].forEach(function(id){els[id]=mkEl(id)});
els.selA.value='3';els.selB.value='6';els.cmpA.value='3';els.cmpB.value='6';
var tabs=['pokedex','arena','comparator','quiz'].map(function(s){var t=mkEl('tab-'+s);t.dataset.screen=s;if(s==='pokedex')t.classList.add('on');return t});
var store={};global.DATA=DATA;global.TF=TF;
global.localStorage={getItem:function(k){return k in store?store[k]:null},setItem:function(k,v){store[k]=String(v)}};
global.document={getElementById:function(id){return els[id]||null},querySelectorAll:function(sel){return sel==='[data-screen]'?tabs:[]}};
global.window=global;global.spr=function(id){return 'spr/'+id+'.png'};global.sprFb=function(el){el.src='fb/'+el.dataset.id+'.png'};global.cry=function(id){global._cri=id};global.closeModal=function(){global._closed=true};
vm.runInThisContext(fs.readFileSync(path.join(dir,'arena.js'),'utf8'),{filename:'arena.js'});
var fails=0,n=0;
function eq(name,got,want){n++;if(got!==want){console.log('FAIL',name,'got',got,'want',want);fails++}else console.log('OK',name,'=',got)}
function ok(name,cond,extra){n++;if(!cond){console.log('FAIL',name,extra||'');fails++}else console.log('OK',name)}
function vis(id){return els[id].style.display==='block'}
function hid(id){return els[id].style.display==='none'}
onDataLoaded();
eq('defaut pokedex',window._screen,'pokedex');
ok('pokedex visible defaut',vis('screen-pokedex'));
ok('arena cachee defaut',hid('screen-arena'));
ok('comparateur cache defaut',hid('screen-comparator'));
ok('quiz cache defaut',hid('screen-quiz'));
ok('onglet pokedex actif',tabs[0].classList.contains('on'));
ok('fillSelects cmpA Pikachu',els.cmpA.innerHTML.indexOf('Pikachu')>=0);
ok('fillSelects cmpB Dracaufeu',els.cmpB.innerHTML.indexOf('Dracaufeu')>=0);
ok('fillSelects selA Florizarre',els.selA.innerHTML.indexOf('Florizarre')>=0);
showScreen('arena');eq('showScreen arena',window._screen,'arena');
ok('arena seule visible',vis('screen-arena')&&hid('screen-pokedex')&&hid('screen-comparator')&&hid('screen-quiz'));
ok('onglet arena seul actif',tabs[1].classList.contains('on')&&!tabs[0].classList.contains('on'));
showScreen('comparator');ok('comparateur seul visible',vis('screen-comparator')&&hid('screen-arena')&&hid('screen-pokedex'));
showScreen('quiz');ok('quiz seul visible',vis('screen-quiz')&&hid('screen-comparator'));
showScreen('xyz');eq('invalide -> pokedex',window._screen,'pokedex');
ok('pokedex seul apres invalide',vis('screen-pokedex')&&hid('screen-quiz'));
tabs[2].onclick();eq('clic onglet comparateur',window._screen,'comparator');
els.cmpA.value='25';els.cmpB.value='74';els.selA.value='3';els.selB.value='6';
var cmp=updateCmp();
ok('updateCmp pronostic',cmp.indexOf('PRONOSTIC')>=0&&cmp.indexOf('PIKACHU')>=0);
ok('updateCmp ecrit cmpOut',els.cmpOut.innerHTML.indexOf('PRONOSTIC')>=0);
eq('updateCmp ne touche pas selA',els.selA.value,'3');
eq('sprite cmp A Pikachu',els.cmpImgA.src,'spr/25.png');
eq('nom cmp A',els.cmpNameA.textContent,'PIKACHU');
els.selA.value='6';els.selB.value='3';updateVS();
eq('sprite arena A Dracaufeu',els.arenaImgA.src,'spr/6.png');
eq('nom arena A',els.arenaNameA.textContent,'DRACAUFEU');
eq('sprite arena B Florizarre',els.arenaImgB.src,'spr/3.png');
ok('arenaPreview renseigne',els.arenaPreview.innerHTML.indexOf('DRACAUFEU')>=0);
eq('updateVS ne touche pas cmpA',els.cmpA.value,'25');
els.selA.value='3';els.selB.value='6';defier(25);
eq('defier selA Pikachu',els.selA.value,'25');
eq('defier -> ecran arena',window._screen,'arena');
ok('defier arena visible',vis('screen-arena'));
ok('defier pokedex cache',hid('screen-pokedex'));
ok('defier ferme fiche',global._closed===true);
console.log(fails===0?('ALL OK '+n+'/'+n):('FAILURES '+fails+'/'+n));process.exit(fails?1:0);
