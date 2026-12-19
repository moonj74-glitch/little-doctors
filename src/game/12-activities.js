// ---------- activities ----------
function tryInteract(){
  var t = nearUse();
  if(!t || overlayOpen()) return;
  if(t.person){ LIFE.talkOpen(t.person); return; }   // v16: talk to whoever you're next to
  if(t.task){ openTask(t.task); return; }
  lifeTask = null; LIFE.beginTask(null);
  if(t.lesson) LESSON.open(t.lesson);                    // v18: "Meet Zoe"
  else if(t.id==="thanks" || t.id==="stickers") openWall(t.id);
  else if(t.id==="board") openBoard();
  else if(t.id==="dir") openDirectory();
  else if(t.id==="lift") openLift();
  else if(t.dept) LESSON.chooser(t.dept);                // v17: every department's lesson station
  else if(t.id==="ecg") LESSON.chooser("cardio");
  else if(t.id==="breath") LESSON.chooser("resp");
  else if(t.id==="teeth") LESSON.chooser("dental");
  else LESSON.chooser("ortho");
}
// v19: read-aloud for the cards. When "Read to me" is on, a card's words are read when it opens (heading, text, then the
// choices), and a message that changes inside it (role="status") is read once. The speaker button reads it at any time.
var cardVoice = null;
function cardText(){
  var parts = [], seen = [];
  el.card.querySelectorAll("h2, h3, p, li").forEach(function(e){
    if(e.closest(".fine, .cardsay") || e.getClientRects().length === 0) return;
    if(seen.some(function(q){ return q.contains(e); })) return; seen.push(e);
    var t = e.textContent.trim(); if(t) parts.push(/[.!?:]$/.test(t) ? t : t + ".");
  });
  var ch = [];
  el.card.querySelectorAll("button.btn").forEach(function(b){ var t = b.textContent.replace(/[\u25B6\u25C0\u2192\u2190\u279C]/g, "").trim();
    if(t && b.getClientRects().length && !b.disabled && !/^(back to the hospital|close|done|cancel|not now)/i.test(t)) ch.push(t); });
  if(ch.length && ch.length <= 6) parts.push("You can choose: " + ch.join("; ") + ".");
  return parts.join(" ").slice(0, 1200);
}
function cardVoiceInit(){
  if(cardVoice) return;
  cardVoice = {seen: new WeakMap(), t: null, last: ""};
  el.card.addEventListener("click", function(e){ var b = e.target && e.target.closest ? e.target.closest(".cardsay") : null; if(b){ e.stopPropagation(); SPEAK.say(cardText(), true); } });
  if(typeof MutationObserver === "undefined") return;
  new MutationObserver(function(){
    if(!SPEAK.isOn() || el.overlay.style.display !== "flex") return;
    clearTimeout(cardVoice.t);
    cardVoice.t = setTimeout(function(){
      var said = [];
      el.card.querySelectorAll('[role="status"]').forEach(function(e){ var t = e.textContent.trim(); if(t && cardVoice.seen.get(e) !== t) said.push(t); cardVoice.seen.set(e, t); });
      if(said.length) SPEAK.say(said.join(" "));
    }, 150);
  }).observe(el.card, {childList: true, subtree: true, characterData: true});
}
function cardStatusSeen(){ el.card.querySelectorAll('[role="status"]').forEach(function(e){ cardVoice.seen.set(e, e.textContent.trim()); }); }
function showCard(html){
  cardVoiceInit();
  if(SPEAK.can) html = '<button class="cardsay" type="button" aria-label="Read this card out loud">&#128266;</button>' + html;   // v19
  el.card.innerHTML = html;
  cardStatusSeen();
  el.overlay.setAttribute("role","dialog");          // L4: dialog semantics
  el.overlay.setAttribute("aria-modal","true");
  el.overlay.setAttribute("aria-label","Learning activity");
  var wasOpen = el.overlay.style.display === "flex";
  el.overlay.style.display="flex";
  var f = el.card.querySelector(".autofocus") || el.card.querySelector("button:not(.cardsay), .spotdot");   // v19: a card can say which button comes first
  if(f) f.focus();
  if(SPEAK.isOn()){ var ct = cardText(); if(!wasOpen || ct !== cardVoice.last) SPEAK.say(ct); cardVoice.last = ct; }   // v19
}
function hideCard(){ if(el.overlay.style.display === "flex"){ SPEAK.stop(); if(cardVoice) cardVoice.last = ""; } el.overlay.style.display="none"; canvas.focus(); if(lifeTask){ lifeTask = null; LIFE.beginTask(null); } }

var BODY_SVG =
  '<svg viewBox="0 0 120 150" width="260" style="border:3px solid #585858;background:#fff" role="img" aria-label="Body diagram with sensor spots">' +
  '<ellipse cx="60" cy="34" rx="20" ry="22" fill="#f8c8a0" stroke="#585858" stroke-width="3"/>' +
  '<rect x="34" y="56" width="52" height="70" rx="14" fill="#f8c8a0" stroke="#585858" stroke-width="3"/>' +
  '<rect x="8" y="60" width="24" height="14" rx="7" fill="#f8c8a0" stroke="#585858" stroke-width="3"/>' +
  '<rect x="88" y="60" width="24" height="14" rx="7" fill="#f8c8a0" stroke="#585858" stroke-width="3"/>' +
  '<rect x="40" y="126" width="16" height="20" fill="#585858"/><rect x="64" y="126" width="16" height="20" fill="#585858"/>' +
  '<circle class="spotdot" data-s="0" data-ok="1" cx="14" cy="67" r="12" fill="#fff" stroke="#585858" stroke-width="3" style="cursor:pointer" tabindex="0" role="button" aria-label="Right arm sensor spot (patient\'s right, viewer\'s left)"/>' +
  '<circle class="spotdot" data-s="1" data-ok="1" cx="106" cy="67" r="12" fill="#fff" stroke="#585858" stroke-width="3" style="cursor:pointer" tabindex="0" role="button" aria-label="Left arm sensor spot"/>' +
  '<circle class="spotdot" data-s="2" data-ok="1" cx="72" cy="140" r="12" fill="#fff" stroke="#585858" stroke-width="3" style="cursor:pointer" tabindex="0" role="button" aria-label="Left leg sensor spot (patient\'s left, viewer\'s right)"/>' +
  '<circle class="spotdot" data-s="3" data-ok="0" cx="60" cy="90" r="12" fill="#fff" stroke="#a02000" stroke-width="3" stroke-dasharray="4 3" style="cursor:pointer" tabindex="0" role="button" aria-label="Chest spot (not a sensor spot)"/>' +
  '</svg>';
// NOTE: diagram is the patient facing the viewer — patient's right arm is on the viewer's left (cx=14),
// patient's left leg is on the viewer's right (cx=72, the 64–80 leg). NEW-2 fixed.

function openEcg(){
  showCard(
    '<h2>'+ecgTitle()+'</h2>' +
    '<p><b>Step 1 — stick on the sensors.</b> Tap the 3 real sensor spots (right arm, left arm, left leg):</p>' +
    '<p style="text-align:center">' + BODY_SVG + '</p>' +
    '<p id="a1note" style="color:#585858">The stickers feel the heart\'s tiny electrical signals — no shocks!</p>' +
    '<button class="btn stepbtn" id="aNext" disabled>Next: record the trace &#9654;</button>' +
    '<button class="btn stepbtn" id="aBack">Back to the hospital (Esc)</button>' +
    '<p style="font-size:11px;color:#585858">Practice simulation. Source: kidshealth.org/en/kids/heart.html (as in the game\'s heart visits).</p>'
  );
  var left=3;
  el.card.querySelectorAll(".spotdot").forEach(function(sp){
    function place(){
      if(sp.dataset.done) return;
      if(sp.dataset.ok!=="1"){ el.card.querySelector("#a1note").textContent="That spot isn't used for ECG — try the arms or the leg."; return; }
      sp.dataset.done="1"; sp.setAttribute("fill","#00d800"); sp.setAttribute("stroke","#007800");
      left--; if(left===0){ el.card.querySelector("#a1note").textContent="All 3 sensors on!"; el.card.querySelector("#aNext").disabled=false; }
    }
    sp.addEventListener("pointerup", function(e){ e.preventDefault(); place(); });
    sp.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); place(); } });  // NEW-1: keyboard operable
  });
  bindBtn(el.card.querySelector("#aBack"), hideCard);
  bindBtn(el.card.querySelector("#aNext"), step2);
}
function step2(){
  showCard(
    '<h2>'+ecgTitle()+'</h2>' +
    '<p><b>Step 2 — record the trace.</b> Watch one heartbeat (P, QRS, T):</p>' +
    '<canvas id="ecgcv" width="384" height="110" style="width:100%"></canvas>' +
    '<p id="a2note" style="color:#585858"></p>' +
    '<button class="btn stepbtn" id="aNext2" disabled>Next: what is the tall spike? &#9654;</button>' +
    '<button class="btn stepbtn" id="aBack2">Back to the hospital (Esc)</button>'
  );
  bindBtn(el.card.querySelector("#aBack2"), hideCard);
  var cv=el.card.querySelector("#ecgcv"), g=cv.getContext("2d"), t0=null;
  var labels=[["P",0.10],["QRS",0.21],["T",0.44]];
  function drawBeat(head){
    g.fillStyle="#000"; g.fillRect(0,0,384,110);
    g.strokeStyle="#00d800"; g.lineWidth=3; g.beginPath();
    for(var x=0;x<384;x++){
      var ph=x/384*1.4;
      if(ph>head){ g.moveTo(x,60); continue; }
      g.lineTo(x, ecgY(ph/1.4));                     // H5: correct P/QRS(up)/T waveform
    }
    g.stroke();
    g.fillStyle="#00d800"; g.font="bold 13px monospace";
    labels.forEach(function(L){ if(head>L[1]) g.fillText(L[0], 20+L[1]*(384/1.4), 14); });
    g.fillText("♥ 75 bpm", 300, 100);
  }
  function frame(now){
    if(t0===null) t0=now;
    var t=(now-t0)/1000;
    drawBeat(REDUCED ? 1.4 : (t*1.1)%1.4);
    if(t<3.2 && !REDUCED) requestAnimationFrame(frame);
    else { drawBeat(1.4); el.card.querySelector("#a2note").textContent="Trace recorded — that was one heartbeat!"; el.card.querySelector("#aNext2").disabled=false; }
  }
  requestAnimationFrame(frame);
  bindBtn(el.card.querySelector("#aNext2"), step3);
}
function step3(){
  showCard(
    '<h2>'+ecgTitle()+'</h2>' +
    '<p><b>Step 3 — the tall spike (QRS) is:</b></p>' +
    '<button class="btn stepbtn" data-ok="1">The electrical signal that makes the big bottom chambers (ventricles) squeeze</button>' +
    '<button class="btn stepbtn" data-ok="0">The heart taking a rest</button>' +
    '<p id="a3note" style="color:#585858"></p>' +
    '<button class="btn stepbtn" id="aDone" disabled>Finish &#9654;</button>' +
    '<button class="btn stepbtn" id="aBack3">Back to the hospital (Esc)</button>'
  );
  bindBtn(el.card.querySelector("#aBack3"), hideCard);
  el.card.querySelectorAll("[data-ok]").forEach(function(b){
    bindBtn(b, function(){                                 // NESv10 NEW-1b: keyboard, mouse and touch
      var ok=b.getAttribute("data-ok")==="1";
      var n=el.card.querySelector("#a3note");
      n.textContent = ok ? "Correct! The QRS spike is the signal that makes the ventricles squeeze." : "Not quite — the spike is the ventricles squeezing; a rest is the flat bit between beats.";
      n.style.color = ok ? "#007800" : "#a02000";
      if(ok) el.card.querySelector("#aDone").disabled=false;
    });
  });
  bindBtn(el.card.querySelector("#aDone"), function(){
    activityDone=true;
    var s=loadDemoSave(); s.ecg=true; saveDemoSave(s);
    var lt = lifeActivityDone("ecg");
    showCard(
      '<h2>ECG done! ♥</h2>' + (lt ? '<p><b>' + lt.name + ' says thank you!</b> Dr. Ada will take it from here.</p>' : '') +
      '<p>You placed the sensors, recorded a heartbeat, and read the QRS spike.</p>' +
      '<p style="color:#585858">You are exactly where you left off in the hospital.</p>' +
      '<button class="btn stepbtn" id="aClose">Back to the hospital &#9654;</button>'
    );
    bindBtn(el.card.querySelector("#aClose"), hideCard);
  });
}
function xrSvg(opts){       // a forearm X-ray drawing: two bones; optional break; blurred if the patient moved
  var b = opts.broken, blur = opts.blur ? ' style="filter:blur(3px)"' : '';
  return '<svg viewBox="0 0 120 150" width="' + (opts.w || 150) + '" role="img" aria-label="' + (opts.label || "X-ray picture of a forearm") + '"' + blur + '>' +
    '<rect width="120" height="150" rx="10" fill="#1c2b3a"/><path d="M28 140 Q30 75 40 12 L80 12 Q90 75 92 140 Z" fill="#3c5266"/>' +
    '<rect x="44" y="16" width="11" height="120" rx="5" fill="#e8f4ff"/>' +
    (b ? '<path d="M64 16 h11 v52 l-4 5 l-3 -5 l-4 6 Z" fill="#e8f4ff"/><path d="M64 136 h11 v-56 l-4 -4 l-3 5 l-4 -6 Z" fill="#e8f4ff"/>'
       : '<rect x="64" y="16" width="11" height="120" rx="5" fill="#e8f4ff"/>') + '</svg>';
}
function openXray(){   // v15: show how it works -> practise taking the picture -> a quick question (sources as in the game's X-ray visits)
  var who = lifeTask ? lifeTask.name : null, part = lifeTask && lifeTask.part ? lifeTask.part : "arm";
  var title = who ? who + "'s " + part + " X-ray" : "X-ray viewer";
  var foot = '<p style="font-size:11px;color:#585858">Practice simulation, not real X-rays. Sources: kidshealth.org/en/parents/xrays.html and kidshealth.org/en/parents/get-xray.html (as in the game\'s X-ray visits).</p>';
  showCard('<h2>' + title + '</h2>' +
    '<p><b>Step 1 — how it works.</b> X-rays pass through the soft parts of the body, but dense parts like bones block more of them. That\'s why bones look <b>white</b> and soft parts look darker.</p>' +
    '<p style="text-align:center">' + xrSvg({}) + '</p>' +
    '<button class="btn stepbtn" id="x1Next">Next: take the picture &#9654;</button><button class="btn stepbtn" id="xBack">Back to the hospital (Esc)</button>' + foot);
  bindBtn(el.card.querySelector("#xBack"), hideCard);
  bindBtn(el.card.querySelector("#x1Next"), xrayStep2);
}
function xrayStep2(){
  var shield = false, still = false;
  showCard('<h2>' + (lifeTask ? lifeTask.name + "'s X-ray" : "X-ray practice") + '</h2>' +
    '<p><b>Step 2 — take the picture.</b> Get the patient ready like a radiographer does, then take the X-ray.</p>' +
    '<button class="btn stepbtn" id="xShield" aria-pressed="false">Lead shield: off</button>' +
    '<button class="btn stepbtn" id="xStill" aria-pressed="false">Patient: wiggling</button>' +
    '<button class="btn stepbtn" id="xTake">&#128248; Take the X-ray</button>' +
    '<p id="xPic" style="text-align:center"></p><p id="xNote" role="status" style="color:#585858"></p>' +
    '<button class="btn stepbtn" id="x2Next" disabled>Next: read the picture &#9654;</button><button class="btn stepbtn" id="xBack2">Back to the hospital (Esc)</button>');
  var c = el.card, note = c.querySelector("#xNote");
  bindBtn(c.querySelector("#xShield"), function(){ shield = !shield; var b = c.querySelector("#xShield"); b.textContent = "Lead shield: " + (shield ? "on" : "off"); b.setAttribute("aria-pressed", shield); });
  bindBtn(c.querySelector("#xStill"), function(){ still = !still; var b = c.querySelector("#xStill"); b.textContent = "Patient: " + (still ? "holding still" : "wiggling"); b.setAttribute("aria-pressed", still); });
  bindBtn(c.querySelector("#xTake"), function(){
    c.querySelector("#xPic").innerHTML = xrSvg({blur: !still, label: still ? "A sharp X-ray of the forearm" : "A blurry X-ray of the forearm"});
    var msg = still ? "Sharp picture! The bones show up white." : "Blurry — the patient moved. Ask them to hold still and try again.";
    if(!shield) msg += " Remember the lead shield: it protects the parts of the body that aren't being X-rayed.";
    note.textContent = msg; note.style.color = still && shield ? "#007800" : "#a05a00";
    if(still && shield) c.querySelector("#x2Next").disabled = false;
  });
  bindBtn(c.querySelector("#xBack2"), hideCard);
  bindBtn(c.querySelector("#x2Next"), xrayStep3);
}
var xrayRound = 0;
function xrayStep3(){
  var brokenFirst = (xrayRound++ % 2) === 0;
  var pics = [{broken: brokenFirst}, {broken: !brokenFirst}];
  showCard('<h2>' + (lifeTask ? lifeTask.name + "'s X-ray" : "X-ray practice") + '</h2>' +
    '<p><b>Step 3 — read it.</b> Which picture shows a broken bone?</p>' +
    '<p style="display:flex;gap:10px;justify-content:center">' + pics.map(function(p, i){
      return '<button class="btn" data-ok="' + (p.broken ? 1 : 0) + '" style="padding:6px" aria-label="Picture ' + (i ? "B" : "A") + '">' + xrSvg({broken: p.broken, w: 110, label: "Picture " + (i ? "B" : "A")}) + '<br>Picture ' + (i ? "B" : "A") + '</button>'; }).join("") + '</p>' +
    '<p id="x3Note" role="status" style="color:#585858"></p>' +
    '<button class="btn stepbtn" id="xDone" disabled>Finish &#9654;</button><button class="btn stepbtn" id="xBack3">Back to the hospital (Esc)</button>');
  var c = el.card;
  c.querySelectorAll("[data-ok]").forEach(function(b){
    bindBtn(b, function(){
      var ok = b.getAttribute("data-ok") === "1", n = c.querySelector("#x3Note");
      n.textContent = ok ? "Yes! One bone has a jagged break across it. The doctor will decide on a cast." : "Not quite — look for a bone with a jagged gap across it.";
      n.style.color = ok ? "#007800" : "#a02000";
      if(ok) c.querySelector("#xDone").disabled = false;
    });
  });
  bindBtn(c.querySelector("#xBack3"), hideCard);
  bindBtn(c.querySelector("#xDone"), function(){
    var s = loadDemoSave(); s.xray = true; saveDemoSave(s);
    var t = lifeActivityDone("xray");
    showCard('<h2>X-ray done! &#129460;</h2>' +
      '<p>You explained how X-rays work, took a sharp picture with the shield on, and spotted the break.</p>' +
      (t ? '<p><b>' + t.name + ' says thank you!</b> Dr. Ben will take it from here.</p>' : '') +
      '<p style="color:#585858">You are exactly where you left off in the hospital.</p>' +
      '<button class="btn stepbtn" id="xClose">Back to the hospital &#9654;</button>');
    bindBtn(el.card.querySelector("#xClose"), hideCard);
  });
}

