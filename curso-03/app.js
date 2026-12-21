const slides = [...document.querySelectorAll('.slide')];
const dialog = document.querySelector('#preview');
const back = document.querySelector('#back');
const num = document.querySelector('#slide-num');
const progress = document.querySelector('.progress');
/* SCORM 1.2 — 24 telas + 4 checkpoints; conclusão explícita e nota separada dos pontos. */
const lms = (() => {
 function find(w){for(let i=0;w&&i<30;i++){try{if(w.API)return w.API;if(w.parent===w)break;w=w.parent;}catch(e){break;}}return null;}
 const api=find(window)||(()=>{try{return find(window.opener);}catch(e){return null;}})();
 let active=false,closed=false,started=Date.now();
 function call(name,...args){try{return api&&api[name](...args);}catch(e){return null;}}
 function get(key){return active?String(call('LMSGetValue',key)||''):'';}
 function set(key,v){return active&&String(call('LMSSetValue',key,String(v)))==='true';}
 if(api)active=String(call('LMSInitialize',''))==='true';
 if(active&&['','not attempted','browsed'].includes(get('cmi.core.lesson_status')))set('cmi.core.lesson_status','incomplete');
 function save(i,state){if(!active||closed)return;set('cmi.core.lesson_location',String(i+1));if(state)set('cmi.suspend_data',JSON.stringify(state));set('cmi.core.exit',get('cmi.core.lesson_status')==='completed'?'':'suspend');call('LMSCommit','');} function complete(score){if(!active)return !api;if(closed)return false;const ok=set('cmi.core.score.min',0)&&set('cmi.core.score.max',100)&&set('cmi.core.score.raw',score)&&set('cmi.core.lesson_status','completed')&&set('cmi.core.exit','')&&String(call('LMSCommit',''))==='true';return ok;}
 function finish(){if(!active||closed)return;let cs=Math.floor((Date.now()-started)/10);let hh=Math.floor(cs/360000),mm=Math.floor(cs/6000)%60,ss=Math.floor(cs/100)%60;set('cmi.core.session_time',String(hh).padStart(4,'0')+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0'));set('cmi.core.exit',get('cmi.core.lesson_status')==='completed'?'':'suspend');call('LMSCommit','');closed=true;call('LMSFinish','');}
 function interaction(id,selected,correct){if(!active||closed)return;const n=Number(id.slice(2))-1,k='cmi.interactions.'+n;set(k+'.id','consorcio-comportamental-'+id);set(k+'.type','choice');set(k+'.correct_responses.0.pattern',['a','b','c'][correct]);set(k+'.student_response',['a','b','c'][selected]);set(k+'.result',selected===correct?'correct':'wrong');} window.addEventListener('pagehide',finish); return {get,save,complete,finish,active,interaction};
})();
let current=0,practice=false,sessionEnded=false,activeFrame=null,initialized=false;
const keys=slides.map(s=>s.dataset.slide), total=slides.length, finalIndex=total-1, requiredQuestions=Object.keys(checkpointQuestions), storageKey='itau-consorcio-comportamental-24-v1';
const freshState=()=>({v:2,seen:[],steps:0,vehicles:[0],checkpoints:{},done:false,loc:'1'});
let state=freshState();
try{let raw=lms.active?lms.get('cmi.suspend_data'):localStorage.getItem(storageKey);if(raw){let old=JSON.parse(raw);if(old.v===2){state={...freshState(),...old};state.seen=Array.isArray(old.seen)?[...new Set(old.seen.map(String).filter(k=>keys.includes(k)))]:[];state.checkpoints=old.checkpoints||{};}else if(old.v===1){state.seen=(old.seen||[]).map(String).filter(k=>keys.includes(k));state.steps=old.steps||0;state.vehicles=old.vehicles||[0];state.loc=String(old.loc||1);}}}catch(e){}
// An already completed official attempt is reviewed without changing its original LMS grade.
practice=lms.get('cmi.core.lesson_status')==='completed';
function hasAnswer(id){return typeof state.checkpoints[id]?.first==='boolean'}
function phaseDone(id){return hasAnswer(id)&&state.checkpoints[id]?.completed===true}
function points(){return requiredQuestions.filter(k=>state.checkpoints[k]?.earned===true).length*10}
function persist(){if(!initialized||sessionEnded||practice)return;state.loc=keys[current];lms.save(current,state);if(!lms.active)try{localStorage.setItem(storageKey,JSON.stringify(state))}catch(e){}}
function updateScore(){const pts=points();document.querySelector('.score strong').textContent=pts;document.querySelector('.score').setAttribute('aria-label','Pontuação: '+pts+' pontos')}
function updateNavigation(){let next=document.querySelector('#next'), id=keys[current],blocked=requiredQuestions.includes(id)&&!phaseDone(id);next.disabled=blocked||current===finalIndex||sessionEnded;next.style.visibility=current===finalIndex?'hidden':'';next.title=blocked?'Responda à pergunta e chegue à bandeira para avançar.':'';next.firstChild.textContent=requiredQuestions.includes(id)?'Continuar ':'Avançar ';document.querySelector('#replay').disabled=requiredQuestions.includes(id);}
function getPending(){const missing=keys.filter(k=>!state.seen.includes(k)), unanswered=requiredQuestions.filter(k=>!phaseDone(k));return {missing,unanswered,ready:!missing.length&&!unanswered.length}}
if(state.done&&!getPending().ready)state.done=false;
function updateFinal(){const answered=requiredQuestions.filter(phaseDone).length,correct=requiredQuestions.filter(k=>state.checkpoints[k]?.first===true).length;document.querySelector('#final-visited').textContent=state.seen.length+'/'+total;document.querySelector('#final-answered').textContent=answered+'/'+requiredQuestions.length;document.querySelector('#final-score').textContent=answered===requiredQuestions.length?Math.round(correct/requiredQuestions.length*100)+'%':'—';const msg=document.querySelector('#final-msg'),title=document.querySelector('#nx-title-36'),lead=document.querySelector('#final-lead-title'),f=document.querySelector('#finish-course');title.firstChild.textContent=state.done?'Curso ':'Sua jornada ';document.querySelector('#final-title-em').textContent=state.done?'concluído!':'de aprendizado';lead.textContent=state.done?'Parabéns! Você concluiu a Trilha Comportamental do Papo de Consórcio.':'Você chegou à última tela da Trilha Comportamental.';f.disabled=sessionEnded||(!state.done&&!getPending().ready);f.textContent=state.done?'Fechar curso concluído':'Concluir e fechar curso';msg.replaceChildren();if(state.done){msg.textContent=practice?'Revisão concluída. O resultado original foi preservado.':lms.active?'Conclusão registrada no LMS.':'Conclusão registrada na prévia HTML.'}else if(current===finalIndex){const pending=getPending();if(!pending.ready){const t=document.createElement('span');t.textContent=pending.unanswered.length?'Conclua os quatro checkpoints antes de fechar o curso.':'Visite todas as telas antes de concluir.';const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Ir à pendência';b.addEventListener('click',()=>show(keys.indexOf(pending.unanswered[0]||pending.missing[0])));msg.append(t,b)}else msg.textContent='Tudo pronto para concluir e fechar o curso.'}}
let revealTimer;const showAll=document.querySelector('#show-all');
// Measure the final, untransformed layout before starting an entrance.
// Scrollbars caused only by the temporary transform should not appear.
let motionScrollBoxes=[];
function releaseMotionScroll(){for(const box of motionScrollBoxes)box.classList.remove('motion-scroll-fit','motion-scroll-vertical');motionScrollBoxes=[];}
function guardMotionScroll(slide){
  for(const box of slide.querySelectorAll('.copybody,.widebody')){
    const style=getComputedStyle(box);
    if(style.display==='contents'||!box.clientWidth||!box.clientHeight||!['auto','scroll'].includes(style.overflowY))continue;
    const fitsX=box.scrollWidth<=box.clientWidth, fitsY=box.scrollHeight<=box.clientHeight;
    if(fitsX&&fitsY){box.classList.add('motion-scroll-fit');motionScrollBoxes.push(box);}
    else if(fitsX&&!fitsY){box.classList.add('motion-scroll-vertical');motionScrollBoxes.push(box);}
  }
}
function clearReveal(){clearTimeout(revealTimer);releaseMotionScroll();showAll.hidden=true;}
function replay(){clearReveal();if(requiredQuestions.includes(keys[current]))return;const s=slides[current];s.classList.remove('animate');void s.offsetWidth;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced)guardMotionScroll(s);
  s.classList.add('animate');
  if(!reduced){showAll.hidden=false;
    // Use actual CSS animation timings, including nested sequences and delays.
    const end=Math.max(Number(s.dataset.revealEnd||4)*1000,...s.getAnimations({subtree:true}).map(a=>a.effect?.getComputedTiming().endTime||0).filter(Number.isFinite));
    revealTimer=setTimeout(()=>{releaseMotionScroll();showAll.hidden=true},end+100);
  }
}
showAll.addEventListener('click',()=>{slides[current].classList.remove('animate');clearReveal();});
// A resize or late font load may change real overflow: restore native bars
// immediately rather than hide newly necessary scrolling.
window.addEventListener('resize',releaseMotionScroll);
if(document.fonts)document.fonts.addEventListener('loadingdone',releaseMotionScroll);
function mountCheckpoint(id){const frame=document.createElement('iframe');frame.className='checkpoint-frame';frame.title='Desafio '+checkpointQuestions[id].name;frame.setAttribute('allow','autoplay');frame.setAttribute('sandbox','allow-scripts allow-same-origin');const init=()=>frame.contentWindow?.postMessage({source:'itau-course',type:'init',id,question:checkpointQuestions[id],state:state.checkpoints[id]||{}},'*');frame.addEventListener('load',init);activeFrame=frame;if(window.CHECKPOINT_INLINE)frame.srcdoc=window.CHECKPOINT_INLINE;else frame.src='checkpoint/index.html';slides[current].querySelector('.checkpoint-host').append(frame);}
window.addEventListener('message',e=>{const id=keys[current],d=e.data;if(!activeFrame||e.source!==activeFrame.contentWindow||!requiredQuestions.includes(id)||d?.source!=='itau-checkpoint')return;if(d.type==='ready'){activeFrame.contentWindow.postMessage({source:'itau-course',type:'init',id,question:checkpointQuestions[id],state:state.checkpoints[id]||{}},'*');return}if(d.id!==id||sessionEnded)return;const cp=state.checkpoints[id]||(state.checkpoints[id]={first:null,earned:false,completed:false});if(d.type==='answer'&&Number.isInteger(d.selected)&&d.selected>=0&&d.selected<3){const ok=d.selected===checkpointQuestions[id].correct;if(!hasAnswer(id)){cp.first=ok;if(!practice)lms.interaction(id,d.selected,checkpointQuestions[id].correct)}if(ok)cp.earned=true;updateScore();updateFinal();persist()}else if(d.type==='reached'&&hasAnswer(id)){cp.completed=true;updateScore();updateFinal();updateNavigation();persist();document.querySelector('#next').focus()}else if(d.type==='continue'&&phaseDone(id)){show(current+1)}});
function show(index){if(sessionEnded||index<0||index>=total)return;if(index>current){const pending=keys.slice(0,index).find(k=>requiredQuestions.includes(k)&&!phaseDone(k));if(pending){const p=keys.indexOf(pending);if(current===p){updateNavigation();return}index=p;}}clearReveal();if(activeFrame){activeFrame.remove();activeFrame=null}current=index;initialized=true;slides.forEach((s,i)=>{s.hidden=i!==current;s.classList.remove('animate')});if(requiredQuestions.includes(keys[current]))mountCheckpoint(keys[current]);back.disabled=current===0;num.textContent=String(current+1).padStart(2,'0');progress.setAttribute('aria-valuenow',current+1);progress.firstElementChild.style.width=((current+1)/total*100)+'%';if(!state.seen.includes(keys[current]))state.seen.push(keys[current]);updateScore();updateFinal();updateNavigation();if(!requiredQuestions.includes(keys[current]))replay();persist();if(matchMedia('(max-width:650px) and (orientation:portrait)').matches)window.scrollTo(0,0)}
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(current+1)));back.addEventListener('click',()=>show(current-1));document.querySelector('#replay').addEventListener('click',replay);document.addEventListener('keydown',e=>{if(sessionEnded||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||requiredQuestions.includes(keys[current]))return;if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}});
const resumeKey=state.loc;
const finishBtn=document.querySelector('#finish-course');
function conclude(){if(state.done)return true;const pending=getPending();if(!pending.ready||current!==finalIndex){updateFinal();return false;}const score=Math.round(requiredQuestions.filter(k=>state.checkpoints[k]?.first===true).length/requiredQuestions.length*100);if(!practice&&!lms.complete(score)){document.querySelector('#final-msg').textContent='Não foi possível confirmar o registro no LMS. Tente novamente antes de fechar.';return false;}state.done=true;updateFinal();updateNavigation();persist();return true;}
finishBtn.addEventListener('click',()=>{if(sessionEnded||current!==finalIndex||!conclude())return;persist();lms.finish();sessionEnded=true;updateFinal();updateNavigation();const closed=document.querySelector('#closed-dialog');document.querySelector('#closed-description').textContent=practice?'Revisão encerrada. Seu resultado original foi preservado.':'O curso foi concluído e o resultado foi salvo.';closed.addEventListener('cancel',e=>e.preventDefault());closed.showModal();try{window.close();}catch(e){}});
const restartDialog=document.querySelector('#restart-dialog');
document.querySelector('#restart-course').addEventListener('click',()=>{restartDialog.returnValue='cancel';document.querySelector('#restart-description').textContent=lms.active&&(state.done||practice)?'O curso será reiniciado para revisão. A conclusão e a nota registradas no LMS serão preservadas. Para uma nova tentativa oficial, use o LMS.':'O progresso, as respostas dos checkpoints e os pontos desta tentativa serão zerados.';restartDialog.showModal();});
restartDialog.addEventListener('close',()=>{if(restartDialog.returnValue!=='restart')return;practice=practice||(lms.active&&state.done);state=freshState();current=0;show(0);});

show(Math.max(0,keys.indexOf(resumeKey)));
