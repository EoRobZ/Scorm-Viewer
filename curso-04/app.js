const slides = [...document.querySelectorAll('.slide')];
const dialog = document.querySelector('#preview');
const back = document.querySelector('#back');
const num = document.querySelector('#slide-num');
const progress = document.querySelector('.progress');
/* SCORM 1.2 — 36 telas + 4 checkpoints; conclusão explícita e nota separada dos pontos. */
const lms = (() => {
 function find(w){for(let i=0;w&&i<30;i++){try{if(w.API)return w.API;if(w.parent===w)break;w=w.parent;}catch(e){break;}}return null;}
 const api=find(window)||(()=>{try{return find(window.opener);}catch(e){return null;}})();
 let active=false,closed=false,started=Date.now();
 function call(name,...args){try{return api&&api[name](...args);}catch(e){return null;}}
 function get(key){return active?String(call('LMSGetValue',key)||''):'';}
 function set(key,v){return active&&String(call('LMSSetValue',key,String(v)))==='true';}
 if(api)active=String(call('LMSInitialize',''))==='true';
 if(active&&['','not attempted','browsed'].includes(get('cmi.core.lesson_status')))set('cmi.core.lesson_status','incomplete');
 function save(i,state){if(!active||closed)return;set('cmi.core.lesson_location',String(i+1));if(state)set('cmi.suspend_data',JSON.stringify(state));set('cmi.core.exit',get('cmi.core.lesson_status')==='completed'?'':'suspend');call('LMSCommit','');} function complete(score){if(!active)return true;if(closed)return false;const ok=set('cmi.core.score.min',0)&&set('cmi.core.score.max',100)&&set('cmi.core.score.raw',score)&&set('cmi.core.lesson_status','completed')&&set('cmi.core.exit','')&&String(call('LMSCommit',''))==='true';return ok;}
 function finish(){if(!active||closed)return;let cs=Math.floor((Date.now()-started)/10);let hh=Math.floor(cs/360000),mm=Math.floor(cs/6000)%60,ss=Math.floor(cs/100)%60;set('cmi.core.session_time',String(hh).padStart(4,'0')+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0'));set('cmi.core.exit',get('cmi.core.lesson_status')==='completed'?'':'suspend');call('LMSCommit','');closed=true;call('LMSFinish','');}
 function interaction(id,selected,correct){if(!active||closed)return;const n=Number(id.slice(2))-1,k='cmi.interactions.'+n;set(k+'.id','consorcio-'+id);set(k+'.type','choice');set(k+'.correct_responses.0.pattern',['a','b','c'][correct]);set(k+'.student_response',['a','b','c'][selected]);set(k+'.result',selected===correct?'correct':'wrong');} window.addEventListener('pagehide',finish); return {get,save,complete,finish,active,interaction};
})();
let current=0,practice=false,sessionEnded=false,activeFrame=null,initialized=false;
const keys=slides.map(s=>s.dataset.slide), total=slides.length, finalIndex=total-1, requiredQuestions=Object.keys(checkpointQuestions), storageKey='itau-consorcio-36-v2';
const freshState=()=>({v:2,seen:[],steps:0,vehicles:[],simulated:false,simulationValue:100000,simulationConfirmedRev14:false,checkpoints:{},done:false,loc:'1'});
let state=freshState();
try{let raw=lms.active?lms.get('cmi.suspend_data'):null;if(raw){let old=JSON.parse(raw);if(old.v===2){state={...freshState(),...old};state.seen=Array.isArray(old.seen)?[...new Set(old.seen.map(String).filter(k=>keys.includes(k)))]:[];state.checkpoints=old.checkpoints||{};}else if(old.v===1){state.seen=(old.seen||[]).map(String).filter(k=>keys.includes(k));state.steps=old.steps||0;state.vehicles=old.vehicles||[];state.loc=String(old.loc||1);}}}catch(e){}
if(!state.simulationConfirmedRev14)state.simulated=false;
// An already completed official attempt is reviewed without changing its original LMS grade.
practice=lms.get('cmi.core.lesson_status')==='completed';
function hasAnswer(id){return typeof state.checkpoints[id]?.first==='boolean'}
function phaseDone(id){return hasAnswer(id)&&state.checkpoints[id]?.completed===true}
function points(){return requiredQuestions.filter(k=>state.checkpoints[k]?.earned===true).length*10}
function persist(){if(!initialized||sessionEnded||practice)return;state.loc=keys[current];lms.save(current,state)}
function updateScore(){const pts=points();document.querySelector('.score strong').textContent=pts;document.querySelector('.score').setAttribute('aria-label','Pontuação: '+pts+' pontos')}
function updateNavigation(){let next=document.querySelector('#next'), id=keys[current],blocked=(id==='5'&&Number(state.steps)<4)||(requiredQuestions.includes(id)&&!phaseDone(id));next.disabled=blocked||current===finalIndex||sessionEnded;next.style.visibility=current===finalIndex?'hidden':'';next.title=blocked?(id==='5'?'Explore as quatro etapas para avançar.':'Responda à pergunta e chegue à bandeira para avançar.'):'';next.firstChild.textContent=requiredQuestions.includes(id)?'Continuar ':'Avançar ';document.querySelector('#replay').disabled=requiredQuestions.includes(id);}
function getPending(){const missing=keys.filter(k=>!state.seen.includes(k)), unanswered=requiredQuestions.filter(k=>!phaseDone(k));if(Number(state.steps)<4&&!missing.includes('5'))missing.unshift('5');if(new Set(state.vehicles).size<6&&!missing.includes('9'))missing.push('9');if(!state.simulated&&!missing.includes('19'))missing.push('19');return {missing,unanswered,ready:!missing.length&&!unanswered.length}}
if(state.done&&!getPending().ready)state.done=false;
function updateFinal(){const answered=requiredQuestions.filter(phaseDone).length,correct=requiredQuestions.filter(k=>state.checkpoints[k]?.first===true).length;document.querySelector('#final-visited').textContent=state.seen.length+'/'+total;document.querySelector('#final-answered').textContent=answered+'/'+requiredQuestions.length;document.querySelector('#final-score').textContent=answered===requiredQuestions.length?Math.round(correct/requiredQuestions.length*100)+'%':'—';const msg=document.querySelector('#final-msg'),title=document.querySelector('#nx-title-36'),lead=document.querySelector('#final-lead-title'),f=document.querySelector('#finish-course');title.firstChild.textContent=state.done?'Curso ':'Sua jornada ';document.querySelector('#final-title-em').textContent=state.done?'concluído!':'de aprendizado';lead.textContent=state.done?'Parabéns! Você concluiu a Trilha Técnica do Papo de Consórcio.':'Você chegou à última tela da Trilha Técnica.';f.disabled=sessionEnded||(!state.done&&!getPending().ready);f.textContent=state.done?'Fechar curso concluído':'Concluir e fechar curso';msg.replaceChildren();msg.classList.toggle('confirmed',state.done);if(state.done){msg.textContent=practice?'Revisão concluída. O resultado original foi preservado.':lms.active?'Conclusão registrada no LMS.':'Conclusão confirmada nesta prévia HTML.'}else if(current===finalIndex){const pending=getPending();if(!pending.ready){const t=document.createElement('span');t.textContent=pending.unanswered.length?'Conclua os quatro checkpoints antes de fechar o curso.':'Visite todas as telas antes de concluir.';const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Ir à pendência';b.addEventListener('click',()=>show(keys.indexOf(pending.unanswered[0]||pending.missing[0])));msg.append(t,b)}else msg.textContent='Tudo pronto para concluir e fechar o curso.'}}
function replay(){if(requiredQuestions.includes(keys[current]))return;const s=slides[current];s.classList.remove('animate');void s.offsetWidth;s.classList.add('animate')}
function mountCheckpoint(id){activeFrame=createCheckpoint(slides[current].querySelector('.checkpoint-host'),id,checkpointQuestions[id],state.checkpoints[id]||{},(type,extra)=>handleCheckpoint(id,{type,...extra}));}
function handleCheckpoint(id,d){if(keys[current]!==id||!requiredQuestions.includes(id)||sessionEnded)return;const cp=state.checkpoints[id]||(state.checkpoints[id]={first:null,earned:false,completed:false});if(d.type==='answer'&&Number.isInteger(d.selected)&&d.selected>=0&&d.selected<3){const ok=d.selected===checkpointQuestions[id].correct;if(!hasAnswer(id)){cp.first=ok;if(!practice)lms.interaction(id,d.selected,checkpointQuestions[id].correct)}if(ok)cp.earned=true;updateScore();updateFinal();persist()}else if(d.type==='reached'&&hasAnswer(id)){cp.completed=true;updateScore();updateFinal();updateNavigation();persist();document.querySelector('#next').focus()}else if(d.type==='continue'&&phaseDone(id)){show(current+1)}}
function show(index){if(sessionEnded||index<0||index>=total)return;if(index>current){const pending=keys.slice(0,index).find(k=>(k==='5'&&Number(state.steps)<4)||(k==='9'&&new Set(state.vehicles).size<6)||(k==='19'&&!state.simulated)||(requiredQuestions.includes(k)&&!phaseDone(k)));if(pending){const p=keys.indexOf(pending);if(current===p){if(pending==='19')simulationWarning();else if(pending==='9')interactionWarning('Explore todos os seis itens para conhecer as características do consórcio de veículos antes de avançar.');updateNavigation();return}index=p;}}if(activeFrame){activeFrame.remove();activeFrame=null}current=index;initialized=true;slides.forEach((s,i)=>{s.hidden=i!==current;s.classList.remove('animate')});if(requiredQuestions.includes(keys[current]))mountCheckpoint(keys[current]);else replay();back.disabled=current===0;num.textContent=String(current+1).padStart(2,'0');progress.setAttribute('aria-valuenow',current+1);progress.firstElementChild.style.width=((current+1)/total*100)+'%';if(!state.seen.includes(keys[current]))state.seen.push(keys[current]);updateScore();updateFinal();updateNavigation();persist();if(matchMedia('(max-width:650px) and (orientation:portrait)').matches)window.scrollTo(0,0)}
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(current+1)));back.addEventListener('click',()=>show(current-1));document.querySelector('#replay').addEventListener('click',replay);document.addEventListener('keydown',e=>{if(sessionEnded||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||requiredQuestions.includes(keys[current]))return;if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}});
const resumeKey=state.loc;
// Slide 1.5: only the next step is unlocked; previously opened explanations remain visible.
const stepButtons = [...document.querySelectorAll('.step-trigger')];
const stepNote = document.querySelector('#process-note');
const stepCount = document.querySelector('#step-count');
const stepHint = document.querySelector('#step-hint');
let exploredSteps = Math.max(0,Math.min(4,Number(state.steps)||0));
function renderSteps(){
  stepButtons.forEach((btn,i)=>{
    const opened=i<exploredSteps, ready=i===exploredSteps;
    btn.disabled=i>exploredSteps;
    btn.setAttribute('aria-expanded', String(opened));
    btn.closest('.step-card').classList.toggle('opened',opened);
    btn.closest('.step-card').classList.toggle('ready',ready);
    btn.closest('.step-card').classList.toggle('locked',i>exploredSteps);
    btn.querySelector('.step-status').textContent=opened?'✓':ready?'+':'·';
    document.querySelector('#step-detail-'+i).hidden=!opened;
  });
  stepNote.hidden=exploredSteps<4;
  stepCount.textContent=exploredSteps+' de 4';
  stepHint.textContent=exploredSteps===4?'Todas as etapas exploradas.': 'Selecione cada etapa, na ordem, para conhecer o processo.';
}
stepButtons.forEach((btn,i)=>btn.addEventListener('click',()=>{if(i!==exploredSteps)return;exploredSteps++;state.steps=exploredSteps;renderSteps();updateNavigation();persist();}));
renderSteps();

// 1.9: free exploration; keep only one detail visible and remember visited topics in this session.
const vehicleTopics = [["veiculos", "Tipos de veículos", "Carros de passeio, utilitários e elétricos, vans, motos e pesados."], ["veiculos-multiplos", "Até 5 veículos", "Até 5 veículos por carta."], ["cartas", "Soma de cartas", "Cartas contempladas da mesma categoria podem ser somadas para comprar um único veículo."], ["quitacao", "Quitação", "Quitação de financiamento em nome do cliente."], ["despesas", "Despesas adicionais", "Até 10% do crédito para avaliação, documentação e seguro."], ["pessoas", "Quem pode contratar", "Pessoas físicas: de 18 a 70 anos."]];
const vehicleButtons=[...document.querySelectorAll('.vehicle-topic')];
const vehicleVisited=new Set(state.vehicles);
const vehicleDetail=document.querySelector('#vehicle-detail');
function selectVehicle(i,animate=true,record=true){
 if(record){vehicleVisited.add(i); state.vehicles=[...vehicleVisited];persist();} const [icon,title,description]=vehicleTopics[i];
 vehicleButtons.forEach((btn,j)=>{btn.setAttribute('aria-pressed',String(i===j));btn.querySelector('.vehicle-seen').textContent=vehicleVisited.has(j)?'✓':'';});
 document.querySelector('#vehicle-count').textContent=vehicleVisited.size+' de 6';document.querySelector('#vehicle-hint').textContent=vehicleVisited.size===6?'Todos os itens explorados. Você pode avançar.':'Selecione os seis itens para liberar o avanço.';updateNavigation();
 const detailIcon=document.querySelector('#vehicle-detail-icon'); detailIcon.src=vehicleButtons[i].querySelector('img').src;
 document.querySelector('#vehicle-detail-title').textContent=title;document.querySelector('#vehicle-detail-text').textContent=description;
 if(animate){vehicleDetail.classList.remove('swap');void vehicleDetail.offsetWidth;vehicleDetail.classList.add('swap');}
}
vehicleButtons.forEach((btn,i)=>btn.addEventListener('click',()=>selectVehicle(i)));selectVehicle(0,false,false);

// Calculator: preserve the example from the script (round up to the next thousand).
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const input=document.querySelector('#asset-value');function calc(){let val=Number(input.value);const valid=Number.isFinite(val)&&val>=1000&&val<=100000000;if(!valid){['credit','bid','net'].forEach(k=>document.querySelector('#calc-'+k).textContent='—');return;}const credit=Math.ceil(val/.7/1000)*1000,bid=credit*.3;document.querySelector('#calc-credit').textContent=money.format(credit);document.querySelector('#calc-bid').textContent=money.format(bid);document.querySelector('#calc-net').textContent=money.format(credit-bid);}const simulationHint=document.querySelector('#simulation-hint');
function interactionWarning(message){const d=document.querySelector('#interaction-warning');document.querySelector('#interaction-warning-text').textContent=message;if(!d.open)d.showModal();}document.querySelector('#interaction-warning-ok').onclick=()=>document.querySelector('#interaction-warning').close();function simulationWarning(){simulationHint.textContent='Faça uma simulação antes de avançar.';simulationHint.className='needs-action';interactionWarning('Faça uma simulação para entender melhor como funciona o lance embutido na prática.');}
function simulationStatus(){simulationHint.className=state.simulated?'simulated':'';simulationHint.textContent=state.simulated?'Simulação realizada. Você pode avançar.':'Altere o valor e selecione Simular para continuar.';}
input.value=String(state.simulationValue||100000);
input.addEventListener('input',()=>{calc();state.simulated=false;state.simulationConfirmedRev14=false;simulationStatus();updateNavigation();persist()});
function performSimulation(){const val=Number(input.value);if(!Number.isFinite(val)||val<1000||val>100000000||val===100000){simulationHint.textContent='Informe um valor diferente de R$ 100.000, entre R$ 1.000 e R$ 100 milhões.';simulationHint.className='needs-action';return;}calc();state.simulationValue=val;state.simulated=true;state.simulationConfirmedRev14=true;simulationStatus();updateNavigation();persist();}
document.querySelector('#simulate-value').addEventListener('click',performSimulation);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();performSimulation()}});calc();simulationStatus();
const finishBtn=document.querySelector('#finish-course');
function conclude(){if(state.done)return true;const pending=getPending();if(!pending.ready||current!==finalIndex){updateFinal();return false;}const score=Math.round(requiredQuestions.filter(k=>state.checkpoints[k]?.first===true).length/requiredQuestions.length*100);if(!practice&&!lms.complete(score)){document.querySelector('#final-msg').textContent='Não foi possível confirmar o registro no LMS. Tente novamente antes de fechar.';return false;}state.done=true;updateFinal();updateNavigation();persist();return true;}
finishBtn.addEventListener('click',()=>{if(sessionEnded||current!==finalIndex||!conclude())return;persist();lms.finish();sessionEnded=true;updateFinal();updateNavigation();const closed=document.querySelector('#closed-dialog');document.querySelector('#closed-description').textContent=practice?'Revisão encerrada. Seu resultado original foi preservado.':'O curso foi concluído e o resultado foi salvo.';closed.addEventListener('cancel',e=>e.preventDefault());closed.showModal();if(lms.active)try{window.close();}catch(e){}});
const restartDialog=document.querySelector('#restart-dialog');
document.querySelector('#restart-course').addEventListener('click',()=>{restartDialog.returnValue='cancel';document.querySelector('#restart-description').textContent=lms.active&&(state.done||practice)?'O curso será reiniciado para revisão. A conclusão e a nota registradas no LMS serão preservadas. Para uma nova tentativa oficial, use o LMS.':'O progresso, as respostas dos checkpoints e os pontos desta tentativa serão zerados.';restartDialog.showModal();});
restartDialog.addEventListener('close',()=>{if(restartDialog.returnValue!=='restart')return;practice=practice||(lms.active&&state.done);state=freshState();exploredSteps=0;renderSteps();vehicleVisited.clear();current=0;selectVehicle(0,false,false);input.value=input.defaultValue;calc();simulationStatus();show(0);});

show(Math.max(0,keys.indexOf(resumeKey)));
