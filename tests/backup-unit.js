'use strict';
// Exercise the actual data, validator and storage functions; no browser/gameplay claim.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('STORAGE_KEY'));
new vm.Script(script);
let checks=0, quota=false, badRead=false;
const saved=new Map();
const localStorage={getItem(k){if(badRead){badRead=false;return 'wrong';}return saved.has(k)?saved.get(k):null;},setItem(k,v){if(quota)throw new Error('quota');saved.set(k,String(v));},removeItem(k){saved.delete(k);}};
const context=vm.createContext({localStorage,window:{},document:{documentElement:{getAttribute(){return 'en';}},addEventListener(){}},console});
const prefix=script.slice(0,script.indexOf('var state = loadState();'));
vm.runInContext(prefix+'globalThis.api={CASES,SPECIALTIES,normalizeState,serializeSaveBackup,parseSaveBackup,persistSaveBackup,loadState,STORAGE_KEY};})();',context);
const api=context.api, key=api.STORAGE_KEY;
function ok(f){f();checks++;}
function json(x){return JSON.parse(JSON.stringify(x));}
function packet(s){return api.parseSaveBackup(api.serializeSaveBackup(s));}
function rejects(change){let p=json(packet(api.normalizeState(null)));change(p);ok(()=>assert.throws(()=>api.parseSaveBackup(JSON.stringify(p))));}
ok(()=>assert.equal(api.CASES.length,36));
ok(()=>assert.equal(Object.keys(api.SPECIALTIES).length,12));
const fresh=api.normalizeState(null);
ok(()=>assert.deepEqual(json(packet(fresh).state),json(fresh)));
const full=json(fresh);
full.playerName='Zoë 医生 🩺';full.introDone=true;full.celebrated=true;full.stars=36;
api.CASES.forEach(c=>{full.completedCaseIds.push(c.id);full.memories[c.id]=json(c.drawing);full.stepsDone[c.id]=c.flow.map((_,i)=>i);if(c.followup)full.followups[c.id]='done';});
Object.keys(api.SPECIALTIES).forEach(k=>{full.earnedBadges[k]=true;full.legacyBadges[k]=true;});
full.settings={sound:false,readAloud:true};full.activeVisit={caseId:api.CASES[0].id,step:api.CASES[0].flow.length-1};
const fullText=api.serializeSaveBackup(full),parsed=api.parseSaveBackup(fullText);
ok(()=>assert.deepEqual(json(parsed.state),json(full)));
saved.clear();
ok(()=>assert.deepEqual(json(api.persistSaveBackup(parsed,null)),json(full)));
ok(()=>assert.deepEqual(json(api.loadState()),json(full)));
api.CASES.forEach(c=>{const s=json(fresh);s.playerName='Player';s.activeVisit={caseId:c.id,step:c.flow.length-1};s.stepsDone[c.id]=c.flow.map((_,i)=>i);ok(()=>assert.deepEqual(json(packet(s).state),json(s)));});
const before=saved.get(key);quota=true;
ok(()=>assert.throws(()=>api.persistSaveBackup(packet(fresh),before)));
ok(()=>assert.equal(saved.get(key),before));quota=false;
ok(()=>assert.throws(()=>api.persistSaveBackup(packet(fresh),'stale')));
ok(()=>assert.equal(saved.get(key),before));
// A verification failure must restore the exact prior raw value.
const originalSet=localStorage.setItem;let once=true;
localStorage.setItem=function(k,v){originalSet(k,v);if(once){badRead=true;once=false;}};
ok(()=>assert.throws(()=>api.persistSaveBackup(packet(fresh),before)));
ok(()=>assert.equal(saved.get(key),before));localStorage.setItem=originalSet;
rejects(p=>p.app='another-game');rejects(p=>p.format=2);rejects(p=>p.state.schema=4);
rejects(p=>p.state.stars=-1);rejects(p=>p.state.stars=1.5);rejects(p=>p.state.stars='999');
rejects(p=>p.state.playerName={html:'x'});rejects(p=>p.state.playerName='a'.repeat(201));
rejects(p=>p.state.settings.sound='false');rejects(p=>p.state.settings.extra=true);
rejects(p=>p.state.activeVisit={caseId:api.CASES[0].id,step:999});rejects(p=>p.state.activeVisit={caseId:'unknown',step:0});
rejects(p=>p.state.completedCaseIds=['unknown']);rejects(p=>p.state.completedCaseIds=[api.CASES[0].id,api.CASES[0].id]);
rejects(p=>p.state.stepsDone[api.CASES[0].id]=[0,0]);rejects(p=>p.state.stepsDone[api.CASES[0].id]=[-1]);
rejects(p=>p.state.followups[api.CASES[0].id]='bad');rejects(p=>p.state.earnedBadges.unknown=true);
rejects(p=>p.state.memories[api.CASES[0].id]={art:{},caption:'x',fact:'x'});
rejects(p=>p.state.extra='unexpected');rejects(p=>delete p.state.introDone);
ok(()=>assert.throws(()=>api.parseSaveBackup('{broken')));
ok(()=>assert.throws(()=>api.parseSaveBackup('x'.repeat(1024*1024+1))));
ok(()=>assert.throws(()=>api.parseSaveBackup(fullText.replace('"memories":{','"memories":{"__proto__":{},'))));
ok(()=>assert.equal(saved.get(key),before));
// Imported text is data: existing rendering escapes names and memory fields.
const textState=json(fresh);textState.playerName='<img src=x onerror=1>';textState.memories[api.CASES[0].id]={art:'<svg/onload=1>',caption:'<script>x</script>',fact:'&"'};
ok(()=>assert.deepEqual(json(packet(textState).state),textState));
ok(()=>assert.match(script,/esc\(mem\.art\)/));ok(()=>assert.match(script,/esc\(mem\.caption\)/));ok(()=>assert.match(script,/esc\(mem\.fact\)/));
console.log(checks+' Little Doctors backup checks passed; 36 cases and 12 rooms preserved.');
