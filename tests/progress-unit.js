'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('STORAGE_KEY'));new vm.Script(source);
let checks=0,writes=0,failRead=false,failWrite=false,reenter=null;
const data=new Map(),hooks={};
const localStorage={getItem(k){if(failRead)throw Error('blocked');return data.get(k)??null;},setItem(k,v){if(failWrite&&v.length>1)throw Error('quota');writes++;data.set(k,v);if(reenter)reenter();},removeItem(k){data.delete(k);}};
const context=vm.createContext({localStorage,console,window:{crypto:require('node:crypto').webcrypto,__LD_TEST_HOOKS__:hooks},document:{documentElement:{getAttribute(){return 'en';}},addEventListener(){}}});
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const prefix=source.slice(0,source.indexOf('\nel = {};'));
vm.runInContext(prefix+part('function creditStepIn(', 'function syncLiveRegions(')+part('function isGoodOption(', 'function roleTag(')+part('function roleCounts(', 'function checkBadges(')+`
el={saveNote:{hidden:true}};
globalThis.api={CASES,SPECIALTIES,ROLE_TRACKS,STORAGE_KEY,normalizeState,loadState,saveState,retryFailedSave,serializeSaveBackup,parseSaveBackup,persistSaveBackup,deliverAnswer,answerEventId,creditShownStep,roleCounts,
reset:function(input){state=normalizeState(JSON.parse(input));savedRaw=localStorage.getItem(STORAGE_KEY);visitRoleSteps={};viewGeneration++;answerEvents={};answerBusy=false;},
open:function(id,index){activeCase=caseById(id);flowIndex=index;viewGeneration++;answerEvents={};answerBusy=false;currentStepView={gen:viewGeneration,caseId:id,idx:index};return {key:id+'#'+index,token:viewToken(),caseData:activeCase,idx:index,options:activeCase.flow[index].options};},
stale:function(){viewGeneration++;},busy:function(v){answerBusy=v;},pending:function(id){answerEvents[id]='pending';},
shown:function(){creditShownStep(currentStepView);},snapshot:function(){return JSON.stringify(state);},warning:function(){return !el.saveNote.hidden;},visits:function(){return JSON.stringify(visitRoleSteps);}};})();`,context);
const a=context.api,k=a.STORAGE_KEY,plain=v=>JSON.parse(JSON.stringify(v));
function check(f){f();checks++;}function state(){return JSON.parse(a.snapshot());}
function reset(input={}){data.clear();failRead=failWrite=false;reenter=null;delete hooks.onPending;a.reset(JSON.stringify(input));}
function action(q,i,event={}){return {id:a.answerEventId(event),token:q.token,question:q.key,option:i};}
function answer(q,i){return a.deliverAnswer(action(q,i),q);}
check(()=>assert.equal(a.CASES.length,36));check(()=>assert.equal(Object.keys(a.SPECIALTIES).length,12));
for(const room of Object.keys(a.SPECIALTIES))check(()=>assert.equal(a.CASES.filter(c=>c.specialty===room).length,3));
for(const role of ['Nurse','Doctor'])check(()=>assert.equal(a.ROLE_TRACKS[role].titles.length,5));
let decisions=0,steps=0;
for(const c of a.CASES)for(let i=0;i<c.flow.length;i++){
 const step=c.flow[i];reset();let q=a.open(c.id,i);a.shown();a.shown();steps++;
 check(()=>assert.deepEqual(state().stepsDone[c.id],[i]));
 if(step.role)check(()=>assert.equal(JSON.parse(a.visits())[step.role],1));
 if(step.type!=='decision')continue;decisions++;
 for(let choice=0;choice<step.options.length;choice++){
  reset();q=a.open(c.id,i);const r=answer(q,choice);
  check(()=>assert.equal(r.good,choice===0||step.options[choice].good===true));
  check(()=>assert.equal(state().answers[q.key].first,choice));
  check(()=>assert.equal((state().stepsDone[c.id]||[]).includes(i),r.good));
  check(()=>assert.deepEqual(JSON.parse(data.get(k)),state()));
 }
}
const c=a.CASES[0],index=c.flow.findIndex(s=>s.type==='decision'),wrong=c.flow[index].options.findIndex((o,i)=>i>0&&!o.good);
reset({stars:7,playerName:'Avery'});let q=a.open(c.id,index),event={},ev=action(q,wrong,event);
check(()=>assert.equal(a.answerEventId(event),ev.id));check(()=>assert.equal(a.deliverAnswer(ev,q).good,false));
let beforeWrites=writes;check(()=>assert.equal(a.deliverAnswer(ev,q),null));check(()=>assert.equal(writes,beforeWrites));
check(()=>assert.equal(answer(q,0).good,true));check(()=>assert.equal(state().answers[q.key].first,wrong));
answer(q,wrong);answer(q,0);check(()=>assert.equal(JSON.parse(a.visits())[c.flow[index].role],1));check(()=>assert.equal(state().stars,7));
check(()=>assert.equal(state().playerName,'Avery'));check(()=>assert.ok(JSON.parse(data.get(k)).stepsDone[c.id].includes(index)));
let durable=state();a.reset(JSON.stringify(durable));q=a.open(c.id,index);answer(q,0);check(()=>assert.deepEqual(JSON.parse(a.visits()),{}));
reset({schema:5,stepsDone:{[c.id]:[index]}});q=a.open(c.id,index);answer(q,0);check(()=>assert.deepEqual(JSON.parse(a.visits()),{}));
let stale=q,old=action(q,0);q=a.open(c.id,index);let before=a.snapshot();beforeWrites=writes;
check(()=>assert.equal(a.deliverAnswer(old,stale),null));check(()=>assert.equal(a.deliverAnswer(old,q),null));
ev=action(q,0);a.busy(true);check(()=>assert.equal(a.deliverAnswer(ev,q),null));a.busy(false);a.pending(ev.id);
check(()=>assert.equal(a.deliverAnswer(ev,q),null));check(()=>assert.equal(a.snapshot(),before));check(()=>assert.equal(writes,beforeWrites));
// A view invalidated during evaluation cannot commit, write, or return feedback.
ev=action(q,0);hooks.onPending=()=>a.stale();check(()=>assert.equal(a.deliverAnswer(ev,q),null));delete hooks.onPending;
check(()=>assert.equal(a.snapshot(),before));check(()=>assert.equal(writes,beforeWrites));
q=a.open(c.id,index);check(()=>assert.equal(answer(q,0).good,true));
reset();q=a.open(c.id,index);ev=action(q,0);let duplicated;reenter=()=>{duplicated=a.deliverAnswer(ev,q);};a.deliverAnswer(ev,q);reenter=null;
check(()=>assert.equal(duplicated,null));check(()=>assert.equal(JSON.parse(a.visits())[c.flow[index].role],1));
reset();failRead=true;check(()=>assert.equal(a.saveState(),false));check(()=>assert.equal(a.warning(),true));failRead=false;
failWrite=true;localStorage.setItem(k+'.probe','1');q=a.open(c.id,index);answer(q,0);before=a.snapshot();
check(()=>assert.equal(a.warning(),true));check(()=>assert.equal(data.has(k),false));check(()=>assert.ok(state().stepsDone[c.id].includes(index)));
failWrite=false;a.retryFailedSave();check(()=>assert.equal(a.warning(),false));check(()=>assert.equal(a.snapshot(),before));check(()=>assert.equal(data.get(k),before));
check(()=>assert.equal(JSON.parse(a.visits())[c.flow[index].role],1));
failRead=true;check(()=>assert.equal(a.saveState(),false));failRead=false;check(()=>assert.equal(a.saveState(),true));
data.set(k,'{"another":"tab"}');check(()=>assert.equal(a.saveState(),false));check(()=>assert.equal(data.get(k),'{"another":"tab"}'));check(()=>assert.equal(a.snapshot(),before));
reset();q=a.open(c.id,index);answer(q,wrong);answer(q,0);const packet=a.parseSaveBackup(a.serializeSaveBackup(state()));
check(()=>assert.deepEqual(plain(packet.state),state()));const legacy=plain(packet);delete legacy.state.answers;
check(()=>assert.equal(a.parseSaveBackup(JSON.stringify(legacy)).state.schema,5));check(()=>assert.deepEqual(plain(a.normalizeState(legacy.state).answers),{}));
for(const v of [99,-1,'0',null]){const p=plain(packet);p.state.answers[q.key].first=v;check(()=>assert.throws(()=>a.parseSaveBackup(JSON.stringify(p))));}
for(const key of ['unknown#0',c.id+'#999',c.id+'#0.1','__proto__']){const p=plain(packet);Object.defineProperty(p.state.answers,key,{value:{first:0},enumerable:true});check(()=>assert.throws(()=>a.parseSaveBackup(JSON.stringify(p))));}
reset({schema:3,completedCaseIds:[c.id],playerName:'Legacy'});check(()=>assert.deepEqual(state().stepsDone[c.id],plain(c.flow.map((_,i)=>i))));check(()=>assert.equal(state().legacyBadges[c.specialty],true));
console.log(`${checks} actual-function checks passed: ${steps} steps, ${decisions} decisions, 36 cases and 12 rooms. Browser/device evidence is separate.`);
