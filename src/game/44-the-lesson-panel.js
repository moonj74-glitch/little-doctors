  // ---------- the lesson panel ----------
  var box = null, host = null, L = null;
  function syncRead(){ var rb = box && box.querySelector(".lsn-read"); if(rb) rb.setAttribute("aria-pressed", SPEAK.isOn()); if(typeof syncSound === "function" && el.bRead) syncSound(); }
  function build(){
    if(box) return;
    box = document.createElement("div"); box.id = "lesson"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Lesson");
    box.innerHTML = '<div class="lsn-stage"></div><div class="lsn-card"><div class="lsn-head"><div class="lsn-toprow"><div class="lsn-title"></div>' + (canSpeak ? '<button type="button" class="iconbtn lsn-read" aria-pressed="false" aria-label="Read everything out loud" title="Read to me">&#128483;&#65039;</button>' : '') + '</div><div class="lsn-phases" aria-label="Lesson stages"></div></div><div class="lsn-host"></div>' +
      '<div class="lsn-foot"><button type="button" class="btn lsn-back">&#9664; Back to the hospital (keeps your place)</button></div></div>';
    document.body.appendChild(box);
    host = box.querySelector(".lsn-host");
    box.querySelector(".lsn-back").addEventListener("click", function(){ close(); });
    var rb = box.querySelector(".lsn-read");
    if(rb) rb.addEventListener("click", function(){ SPEAK.set(!SPEAK.isOn()); syncRead(); if(SPEAK.isOn()){ var hh = host.querySelector(".stepnote, .lsn-short, h3"); if(hh) SPEAK.say(hh.textContent); } });
    box.addEventListener("click", function(e){ var sb = e.target && e.target.closest ? e.target.closest(".say") : null; if(sb && sb.getAttribute("data-say")){ SPEAK.say(sb.getAttribute("data-say"), true); } });
  }
  function isOpen(){ return !!(box && box.style.display === "flex"); }
  function header(phase, stepTxt){
    var d = DEPTS[L.def.dept]; box.querySelector(".lsn-card").classList.toggle("lsn-end", phase === "Feedback");
    box.querySelector(".lsn-title").innerHTML = '<span class="lsn-dept" style="background:' + d.col + '">' + d.icon + ' ' + esc(d.name) + ' · Lesson ' + L.def.n + '</span> <b>' + esc(L.def.title) + '</b>' +
      (L.task ? ' <span class="lsn-pt">with ' + esc(L.task.name) + '</span>' : '')   /* v19: no stray "practice" beside the Practice step */ + (stepTxt ? ' <span class="lsn-pt">' + stepTxt + '</span>' : '');
    box.querySelector(".lsn-phases").innerHTML = ["Show", "Practice", "Apply", "Feedback"].map(function(p){ return '<span class="lsn-ph' + (p === phase ? ' on' : '') + '"' + (p === phase ? ' aria-current="step"' : '') + '>' + p + '</span>'; }).join('<span aria-hidden="true">&#8594;</span>');
  }
  function open(id, task){
    var def = BY[id]; if(!def) return;
    if(def.custom){ lifeTask = task || null; LIFE.beginTask(task || null); ({ecg: openEcg, xray: openXray, breath: openBreath, teeth: openTeeth})[def.custom](); return; }
    build(); hideCard();
    var c = CASE[def.case], flow = def.steps ? def.steps.map(function(i){ return c.flow[i]; }) : c.flow.slice();
    L = {def: def, c: c, flow: flow, task: task || null, i: placeOf(id)};
    if(task){ lifeTask = task; LIFE.beginTask(task); }
    activeCase = c;
    L.stage = !!(def.case && loadDemoSave().roomLessons !== false && STAGE.begin(L, box.querySelector(".lsn-stage")));   // v18: played in the room; v23: every case lesson, unless "Lessons in the room" is off
    box.style.display = "flex"; box.className = L.stage ? "staged" : ""; syncRead();
    if(L.i > 0 && L.i <= flow.length) renderStep(); else { L.i = 0; renderIntro(); }
  }
  function close(){ if(!box) return; SPEAK.stop(); if(L && L.stage) STAGE.end(); box.style.display = "none"; host.innerHTML = ""; viewGeneration++; L = null; if(lifeTask){ lifeTask = null; LIFE.beginTask(null); } canvas.focus(); }
  function renderIntro(){
    viewGeneration++;
    var d = DEPTS[L.def.dept], c = L.c;
    header("Show", "");
    if(L.stage){                                        // v18: the patient says it herself, in the room
      STAGE.step(null, "worried"); STAGE.say(c.complaint, 0);
      host.innerHTML = '<div class="card stepcard"><h3 tabindex="-1">Meet ' + esc(c.name) + ', age ' + c.age + '</h3>' +
        '<p><b>' + esc(d.staff) + ':</b> ' + esc(L.def.hello || ("Hello " + c.name + "! I'm " + d.staff + ". Let's find out what's going on, together.")) + '</p><p class="stepnote"><b>In this lesson:</b> ' + esc(c.goal) + '</p>' +
        '<p class="modelnote">Show &#8594; Practice &#8594; Apply &#8594; Feedback. Pictures and models are simplified to help you learn. Practice simulations are not treatment.</p>' +
        '<div class="row"><button class="btn secondary lsn-go" type="button">Let&#8217;s start &#9654;</button></div></div>';
      host.querySelector(".lsn-go").addEventListener("click", function(){ L.i = 1; setPlace(L.def.id, 1); renderStep(); });
      narrate(c.name + " says: " + c.complaint + " In this lesson: " + c.goal);
      afterStepRender(); return;
    }
    narrate("Meet " + c.name + ". " + c.complaint + " In this lesson: " + c.goal);
    host.innerHTML = '<div class="card stepcard"><h3 tabindex="-1">Meet ' + esc(c.name) + ', age ' + c.age + '</h3>' +
      '<div class="lsn-meet"><div class="lsn-pic">' + bodySvg(c.look, "worried") + '</div><div><p class="lsn-say">' + c.complaint + '</p>' +
      '<p><b>' + esc(d.staff) + ':</b> ' + esc(L.def.hello || ("Hello " + c.name + "! I'm " + d.staff + ". Let's find out what's going on, together.")) + '</p><p class="stepnote"><b>In this lesson:</b> ' + esc(c.goal) + '</p></div></div>' +
      '<p class="modelnote">Show &#8594; Practice &#8594; Apply &#8594; Feedback. Pictures and models are simplified to help you learn. Practice simulations are not treatment.</p>' +
      '<div class="row"><button class="btn secondary lsn-go" type="button">Let&#8217;s start &#9654;</button></div></div>';
    host.querySelector(".lsn-go").addEventListener("click", function(){ L.i = 1; setPlace(L.def.id, 1); renderStep(); });
    afterStepRender();
  }
  function renderStep(){
    viewGeneration++; currentStepView = {gen: viewGeneration, idx: L.i - 1, caseId: L.c.id}; flowIndex = L.i - 1;
    var step = L.flow[L.i - 1];
    header(phaseOf(step, L.flow, L.i - 1), "Step " + L.i + " of " + L.flow.length);   // v19
    host.innerHTML = "";
    if(L.stage){ STAGE.step(step, L.i >= 3 ? "happy" : L.i === 2 ? "ok" : "worried"); (STAGED[step.type] || STEP_RENDERERS[step.type])(step, host); }
    else STEP_RENDERERS[step.type](step, host);
    afterStepRender();
  }
  function advanceFlow(){
    if(!L) return;
    L.i++;
    if(L.i > L.flow.length) renderFeedback(); else { setPlace(L.def.id, L.i); renderStep(); }
  }
  function renderFeedback(){
    viewGeneration++;
    var c = L.c, d = DEPTS[L.def.dept], first = !doneMap()[L.def.id], rcB = roleCounts().counts;
    var saved = markDone(L.def.id);                    // LD NESv45: nothing is claimed (sticker, badge, title, next, a patient helped) until the save works
    var rcA = roleCounts().counts, roleLines = saved && first ? Object.keys(ROLE_TRACKS).filter(function(r){ return rcA[r] > rcB[r]; }).map(function(r){   // v25: index.html's own lines
      var lb = roleLevel(rcB[r]), la = roleLevel(rcA[r]);
      return ROLE_TRACKS[r].icon + " New " + r.toLowerCase() + " steps earned: " + (rcA[r] - rcB[r]) + (la > lb ? " — new title: " + ROLE_TRACKS[r].titles[la] + "!" : ""); }) : [];
    var badgeNew = saved && first && deptDone(L.def.dept) === deptCount(L.def.dept);   // v24: the department's badge (the original game's own), the first time all its lessons are done
    var t = saved && L.task ? lifeActivityDone(L.def.id) : null;
    // v22 (GPT, LD NESv28): a suggested next lesson: this department first, then this floor, then anywhere
    var dmN = doneMap(), fl = DEPTS[L.def.dept].floor, un = LESSONS.filter(function(l){ return !dmN[l.id]; });
    var nxt = un.filter(function(l){ return l.dept === L.def.dept; })[0] || un.filter(function(l){ return DEPTS[l.dept].floor === fl; })[0] || un[0] || null;
    var nxtHere = !!nxt && nxt.dept === L.def.dept, nxtLabel = !nxt ? "" : nxtHere ? "Start Lesson " + nxt.n + ": " + nxt.title : "Visit " + DEPTS[nxt.dept].name;   // GPT (LD NESv34): say exactly where it goes
    header("Feedback", "");
    // v18: a short ending first; the fact, the why and what you learned are one tap away under "Tell me more"
    host.innerHTML = '<div class="card stepcard lsn-fb"><h3 tabindex="-1">' + (first ? "Lesson complete! " : "Lesson replayed! ") + '&#11088;</h3>' +
      '<p class="lsn-short">' + esc(c.ending) + ' ' + sayBtn(c.ending) + '</p>' +
      (t ? '<p><b>' + esc(t.name) + ' says thank you!</b> That counts as helping a patient.</p>' : '') +
      (!saved ? '<p role="status">Your progress could not be saved. Retry saving before leaving this lesson.</p>' :
        nxt ? '' : '<p><b>&#127881; You have finished every lesson in the hospital!</b></p>') +
      '<div class="row">' + (!saved ? '<button class="btn lsn-retry-save" type="button">Retry saving</button>' : nxt ? '<button class="btn lsn-next" type="button">' + esc(nxtLabel) + ' &#9654;</button>' : '<button class="btn lsn-cert" type="button">&#127942; See your certificate &#9654;</button>') + '<button class="btn secondary lsn-done" type="button">Back to the hospital &#9654;</button><button class="btn ghost lsn-again" type="button">Play it again</button></div>' +
      (c.drawing ? '<div class="drawingcard"><div class="art" aria-hidden="true">' + c.drawing.art + '</div><div><h4>A drawing from ' + esc(c.name) + '</h4><p class="caption">' + esc(c.drawing.caption) + '</p></div></div>' : '') +
      (saved ? '<p class="lsn-sticker">' + d.icon + ' Sticker earned: <b>' + esc(L.def.title) + '</b>. ' + d.name + ': ' + deptDone(L.def.dept) + '/' + deptCount(L.def.dept) + ' lessons · Hospital: ' + countDone() + '/' + LESSONS.length + '</p>' : '') +
      (badgeNew ? '<p class="lsn-badge"><b>&#127894;&#65039; New badge: ' + esc(d.badge) + '!</b></p>' : '') +
      roleLines.map(function(x){ return '<p class="lsn-role" style="margin:4px 0">' + esc(x) + '</p>'; }).join("") +
      '<details class="more"><summary>Tell me more</summary>' +
        (c.fact ? '<p><b>' + esc(c.fact.title) + ':</b> ' + esc(c.fact.text) + '</p>' : '') +
        (c.more ? '<p><b>Why it works:</b> ' + esc(c.more) + '</p>' : '') +
        '<p><b>What you learned:</b> ' + esc(c.goal) + '</p>' +
        (c.drawing ? '<p>' + esc(c.drawing.fact) + '</p>' : '') + '</details>' +
      '<details><summary>Sources and simplifications</summary><ul>' + (c.sources || []).map(function(s){ return '<li>' + esc(s.url) + ' — ' + esc(s.supports) + '</li>'; }).join("") + '</ul>' +
      (c.simplified ? '<p>' + c.simplified.map(esc).join(" ") + '</p>' : '') + (c.fiction ? '<p>' + esc(c.fiction) + '</p>' : '') + '</details></div>';
    var done = host.querySelector(".lsn-done");
    done.addEventListener("click", close);
    var retry = host.querySelector(".lsn-retry-save");  // a retry draws the ending again (and afterStepRender puts focus back on its heading)
    if(retry) retry.addEventListener("click", renderFeedback);
    var cb = host.querySelector(".lsn-cert");           // v24: the finale, once every lesson is done
    if(cb) cb.addEventListener("click", function(){ close(); openFinale(); });
    var nb = host.querySelector(".lsn-next");          // v22: straight into the next lesson here, or the arrow to the next department
    if(nb) nb.addEventListener("click", function(){ close(); if(nxtHere) open(nxt.id); else if(typeof dirGuide === "function") dirGuide(nxt.dept); });
    host.querySelector(".lsn-again").addEventListener("click", function(){ L.i = 0; L.task = null; renderIntro(); });
    if(L.stage){ STAGE.step(null, "happy"); STAGE.react("cheer"); if(c.drawing) STAGE.say(c.drawing.caption, 8); }
    else { celebrate(); }
    narrate((first ? "Lesson complete! " : "Lesson replayed! ") + c.ending + (badgeNew ? " New badge: " + d.badge + "!" : "") + roleLines.filter(function(x){ return /new title/.test(x); }).map(function(x){ return " New title: " + x.split("new title: ")[1]; }).join("") + (!saved ? " Your progress could not be saved. Retry saving before leaving." : nxt ? (nxtHere ? " Next, you could try " + nxt.title + "." : " Next, you could visit " + DEPTS[nxt.dept].name + ".") : " You have finished every lesson in the hospital!"));   // v22
    if(saved && typeof lessonFinished === "function") lessonFinished(L.def.id, first);
    afterStepRender();
  }
  function celebrate(){                                // v18: a little shower of stars over the panel (not with reduced motion)
    AUDIO.sfx("success");
    if(REDUCED || !box) return;
    var cf = document.createElement("div"); cf.className = "confetti"; cf.setAttribute("aria-hidden", "true");
    for(var i = 0; i < 24; i++){ var s2 = document.createElement("span"); s2.textContent = ["\u2B50", "\u2728", "\uD83D\uDC9B"][i % 3]; s2.style.left = (Math.random()*100) + "%"; s2.style.animationDelay = (Math.random()*0.8) + "s"; cf.appendChild(s2); }
    box.appendChild(cf); setTimeout(function(){ if(cf.parentNode) cf.parentNode.removeChild(cf); }, 4200);
  }
  function deptCount(k){ return LESSONS.filter(function(l){ return l.dept === k; }).length; }   // v21: three per department; v25: four on the ground floor
  // v25: the doctor's titles, as in the original game (index.html ROLE_TRACKS, ROLE_THRESHOLDS, TEAM_ROLES, roleCounts, roleLevel; its own words
  // and numbers). Every case step is a nurse's or a doctor's step (or a team member's); the steps of each finished lesson count once. Nothing new is saved.
  var ROLE_TRACKS = {
    Nurse:  {icon:"🩺", titles:["Student Nurse","Nurse","Senior Nurse","Nurse Specialist","Lead Nurse"]},
    Doctor: {icon:"🥼", titles:["Medical Student","Junior Doctor","Doctor","Specialist Doctor","Lead Doctor"]}
  };
  var ROLE_THRESHOLDS = [0, 4, 12, 24, 40];
  var TEAM_ROLES = {Radiographer: "🩻", Physiotherapist: "🏃", Audiologist: "🎧", "Lab scientist": "🔬", Surgeon: "🧤", Dietitian: "🥗", Dentist: "🦷", Optometrist: "👓", "EEG technician": "🧠"};
  function roleLevel(count){ var lvl = 0; ROLE_THRESHOLDS.forEach(function(t, i){ if(count >= t) lvl = i; }); return lvl; }
  function flowOf(l){ var c = CASE[l.case]; return !c ? [] : l.steps ? l.steps.map(function(i){ return c.flow[i]; }) : c.flow; }
  function roleCounts(){
    var counts = {Nurse: 0, Doctor: 0}, team = {}, d = doneMap();
    LESSONS.forEach(function(l){ if(!l.case || !d[l.id]) return;
      flowOf(l).forEach(function(st){ if(!st || !st.role) return; if(counts[st.role] !== undefined) counts[st.role]++; else if(TEAM_ROLES[st.role]) team[st.role] = true; }); });
    return {counts: counts, team: team};
  }
  function titles(){ var rc = roleCounts();
    return Object.keys(ROLE_TRACKS).map(function(role){ var t = ROLE_TRACKS[role], n = rc.counts[role], lvl = roleLevel(n), nx = ROLE_THRESHOLDS[lvl + 1];
      return {role: role, icon: t.icon, title: t.titles[lvl], steps: n, next: nx !== undefined ? t.titles[lvl + 1] : null, more: nx !== undefined ? nx - n : 0}; }); }
  function teamDone(){ var tm = roleCounts().team; return Object.keys(tm).map(function(r){ return TEAM_ROLES[r] + " " + r; }); }
  function deptDone(k){ var d = doneMap(); return LESSONS.filter(function(l){ return l.dept === k && d[l.id]; }).length; }
  // the department's lesson chooser (stations, doctors, the directory)
  function chooser(k){
    var d = DEPTS[k], dm = doneMap(), ls = LESSONS.filter(function(l){ return l.dept === k; }), firstNew = ls.filter(function(l){ return !dm[l.id]; })[0];   // v19
    showCard('<h2>' + d.icon + ' ' + esc(d.name) + ' lessons</h2><p style="color:#5d7a8c;margin-top:-4px">' + esc(d.sub) + ' · ' + deptDone(k) + '/' + deptCount(k) + ' done</p>' +
      ls.map(function(l){ var at = l.custom ? 0 : placeOf(l.id);
        var nx = l === firstNew;                        // v22 (GPT): done, next and not-yet look different (colour, border and words)
        return '<div class="chrow ' + (dm[l.id] ? 'done' : nx ? 'next' : 'todo') + '" style="background:' + (dm[l.id] ? '#eefaf1' : nx ? '#fff7d6' : '#f6fbff') + ';border:2px solid ' + (dm[l.id] ? '#bfe5cc' : nx ? '#ffc94a' : 'transparent') + ';border-radius:14px;padding:8px 10px;margin:8px 0"><b>Lesson ' + l.n + ': ' + esc(l.title) + '</b>' + (dm[l.id] ? ' <span style="color:#2f8f5b">&#10003; done</span>' : nx ? ' <span style="color:#a86a00">&#11088; Try this next</span>' : '') +
          '<br><span style="font-size:13px;color:#5d7a8c">' + esc(l.blurb) + '</span><br><button class="btn stepbtn' + (l === firstNew ? ' autofocus' : '') + '" data-l="' + l.id + '">' + (at ? "&#9654; Continue (step " + at + ")" : dm[l.id] ? "&#8635; Play again" : "&#9654; Start") + '</button></div>'; }).join("") +
      '<button class="btn stepbtn" id="chClose">Back to the hospital</button>');
    el.card.querySelectorAll("[data-l]").forEach(function(b){ bindBtn(b, function(){ open(b.getAttribute("data-l")); }); });
    bindBtn(el.card.querySelector("#chClose"), hideCard);
  }
  return {open: open, close: close, isOpen: isOpen, chooser: chooser, list: function(){ return LESSONS; }, depts: function(){ return DEPTS; }, doneMap: doneMap, countDone: countDone, deptDone: deptDone, deptCount: deptCount, esc: esc, titles: titles, teamDone: teamDone, badges: function(){ return Object.keys(DEPTS).filter(function(k){ return deptDone(k) === deptCount(k); }); },   // v24
    title: function(id){ return BY[id] ? BY[id].title : id; }, has: function(id){ return !!BY[id]; },
    drawingOf: function(id){ var l = BY[id], c = l && l.case ? CASE[l.case] : null; return c && c.drawing ? {art: c.drawing.art, caption: c.drawing.caption, name: c.name} : null; },   // v18
    lookFor: function(name){ var c = CASES.filter(function(x){ return x.name === name; })[0]; return c ? c.look : null; },   // v18
    card: function(){ return box ? box.querySelector(".lsn-card") : null; }, box: function(){ return box; }, syncRead: function(){ var rb = box && box.querySelector(".lsn-read"); if(rb) rb.setAttribute("aria-pressed", SPEAK.isOn()); },
    state: function(){ return L ? {id: L.def.id, i: L.i, of: L.flow.length, type: L.i > 0 && L.i <= L.flow.length ? L.flow[L.i - 1].type : (L.i === 0 ? "intro" : "feedback"),
      role: L.i > 0 && L.i <= L.flow.length ? L.flow[L.i - 1].role || null : null, task: L.task ? L.task.name : null} : null; }};
})();

// ==================== v17: hospital directory, quick travel, floors ====================
var FLOOR_NAMES = ["Ground floor", "Floor 2", "Floor 3"];
function floorOf(x){ return x < 20 ? 0 : x < 60 ? 1 : 2; }
var pendingGuide = null, dirBoards = [];
function deptOpen(k){ return LESSON.depts()[k].open; }
function travelTo(k){                                 // quick travel: straight to a department's doorway (or to reception)
  var p = k === "reception" ? {x: 4.6, z: 6.6, yaw: 0} : LIFE.deptSpot(k);
  if(!p) return;
  hideCard(); LIFE.talkClose(); stopWalk();
  playerPos.x = p.x; playerPos.z = p.z; if(typeof p.yaw === "number"){ camYaw = p.yaw + Math.PI; playerYaw = targetYaw = p.yaw; }
  camSnap = true; setFloor(floorOf(p.x));
  LIFE.setGuide(null); pendingGuide = null;
  LIFE.hint(k === "reception" ? "You're back at reception." : "You're at " + LESSON.depts()[k].name + ".");
}
function dirGuide(k){
  var d = LESSON.depts()[k], here = floorOf(playerPos.x);
  hideCard();
  if(d.floor === here){ var p = LIFE.deptSpot(k); LIFE.setGuide(p.x, p.z, d.name); pendingGuide = null; LIFE.hint("Follow the yellow arrow to " + d.name + "."); }
  else { var lf = liftSpot(here); LIFE.setGuide(lf.x, lf.z, "the lift"); pendingGuide = k; LIFE.hint(d.name + " is on " + FLOOR_NAMES[d.floor] + ". Follow the arrow to the lift."); }
}
function liftSpot(f){ return typeof LIFTS !== "undefined" ? LIFTS[f] : {x: 7.2, z: 7.7}; }
function setFloor(f){ if(typeof showFloor === "function") showFloor(f); }
function openDirectory(){
  var D = LESSON.depts(), dm = LESSON.doneMap(), all = LESSON.list(), here = floorOf(playerPos.x), done = LESSON.countDone();
  var keys = Object.keys(D), full = keys.filter(function(k){ return LESSON.deptDone(k) === LESSON.deptCount(k); }).length;
  var html = '<h2>&#127973; Hospital directory</h2><p style="margin-top:-4px"><b>Lessons: ' + done + '/' + all.length + '</b> · Departments complete: ' + full + '/12 · You are on the <b>' + FLOOR_NAMES[here] + '</b></p>';
  [0, 1, 2].forEach(function(f){
    html += '<h3 style="margin:10px 0 4px">' + FLOOR_NAMES[f] + (f ? ' <span style="font:600 12px system-ui;color:#5d7a8c">(take the lift beside reception)</span>' : '') + '</h3>';
    keys.filter(function(k){ return D[k].floor === f; }).forEach(function(k){
      var d = D[k], n = LESSON.deptDone(k), of = LESSON.deptCount(k);
      html += '<div class="drow" style="border-left:8px solid ' + d.col + '"><div><b>' + d.icon + ' ' + d.name + '</b> <span style="font-size:12px;color:#5d7a8c">' + d.sub + ' · ' + d.staff + '</span></div>' +
        '<div style="font:700 13px system-ui;margin-top:2px;color:' + (n === of ? '#2f8f5b' : '#26445a') + '">' + n + '/' + of + ' lessons' + (n === of ? ' &#10003;' : '') + '</div>' +
        (d.open ? '<div class="dbtns"><button class="btn" data-g="' + k + '">&#10140; Show the way</button><button class="btn" data-t="' + k + '">Take me there</button></div>' : '<div style="font-size:12px;color:#a05a00">Opening soon</div>') + '</div>';   // v19: buttons side by side, under the words
    });
  });
  html += '<button class="btn stepbtn" id="dirHome">&#127968; Back to reception</button>';
  html += '<h3 style="margin:12px 0 4px">My sticker book</h3><p style="font-size:12px;color:#5d7a8c;margin:0 0 6px">One sticker for every lesson you finish. Replaying a lesson never counts twice.</p>' + stickerBookHtml() + badgesHtml() + titlesHtml();
  html += '<button class="btn stepbtn" id="dirClose">Close</button>';
  showCard(html);
  el.card.querySelectorAll("[data-g]").forEach(function(b){ bindBtn(b, function(){ dirGuide(b.getAttribute("data-g")); }); });
  el.card.querySelectorAll("[data-t]").forEach(function(b){ bindBtn(b, function(){ travelTo(b.getAttribute("data-t")); }); });
  bindBtn(el.card.querySelector("#dirHome"), function(){ travelTo("reception"); });
  bindBtn(el.card.querySelector("#dirClose"), hideCard);
}
function buildDirectoryBoard(x, z, ry){              // a wall board listing every department by floor (redrawn when progress changes)
  var c = document.createElement("canvas"); c.width = 384; c.height = 448;
  var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  var mesh = new T.Mesh(new T.PlaneGeometry(0.8, 0.93), cutPatch(new T.MeshBasicMaterial({map: tex})));
  mesh.position.set(x, 1.7, z); mesh.rotation.y = ry; mesh.userData.cut = true; scene.add(mesh);
  var fm = new Mesher(wallMat); fm.rbox(0.9, 1.03, 0.05, 0.06, "#14b8a6", 0, 0, -0.036, 0, 0.02); var fr = fm.build(); fr.position.copy(mesh.position); fr.rotation.y = ry; fr.userData.cut = true; scene.add(fr);   // v18: frame behind the picture
  var b = {c: c, tex: tex, last: -1}; dirBoards.push(b); drawDirectoryBoard(b); return mesh;
}
function drawDirectoryBoard(b){
  var g = b.c.getContext("2d"), D = LESSON.depts(), n = LESSON.countDone();
  if(b.last === n) return; b.last = n;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 384, 448);
  g.fillStyle = "#26445a"; g.font = "800 34px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("DIRECTORY", 18, 42);
  g.font = "700 18px system-ui, sans-serif"; g.fillStyle = "#2f8f5b"; g.fillText("Lessons " + n + "/" + LESSON.list().length, 230, 40);
  var y = 74;
  [0, 1, 2].forEach(function(f){
    g.fillStyle = "#5d7a8c"; g.font = "800 18px system-ui, sans-serif"; g.fillText(FLOOR_NAMES[f].toUpperCase() + (f ? "  (lift)" : ""), 18, y); y += 24;
    Object.keys(D).filter(function(k){ return D[k].floor === f; }).forEach(function(k){
      g.fillStyle = D[k].col; g.fillRect(18, y - 16, 10, 20);
      g.fillStyle = "#26445a"; g.font = "700 19px system-ui, sans-serif"; g.fillText(D[k].name, 36, y);
      g.fillStyle = "#2f8f5b"; g.font = "700 16px system-ui, sans-serif"; g.fillText(LESSON.deptDone(k) + "/" + LESSON.deptCount(k), 330, y); y += 24; });
    y += 6;
  });
  b.tex.needsUpdate = true;
}
function refreshBoards(){ dirBoards.forEach(drawDirectoryBoard); }
function openLift(){                                  // the lift: pick a floor (the floor you're guided to glows)
  var here = floorOf(playerPos.x), D = LESSON.depts();
  showCard('<h2>&#128727; Lift</h2><p>You are on the <b>' + FLOOR_NAMES[here] + '</b>. Where to?</p>' + [0, 1, 2].map(function(f){
      var list = Object.keys(D).filter(function(k){ return D[k].floor === f; }).map(function(k){ return D[k].name; }).join(", ");
      var glow = pendingGuide && D[pendingGuide].floor === f;
      return '<button class="btn stepbtn" data-f="' + f + '"' + (f === here ? ' disabled' : '') + (glow ? ' style="background:#ffd76b"' : '') + '><b>' + FLOOR_NAMES[f] + '</b>' + (f === 0 ? ' (reception)' : '') + '<br><span style="font-size:13px">' + list + '</span></button>'; }).join("") +
    '<button class="btn stepbtn" id="lfClose">Stay here</button>');
  el.card.querySelectorAll("[data-f]").forEach(function(b){ bindBtn(b, function(){ rideLift(+b.getAttribute("data-f")); }); });
  bindBtn(el.card.querySelector("#lfClose"), hideCard);
}
function rideLift(f){
  hideCard(); AUDIO.sfx("door"); stopWalk();
  var p = liftSpot(f); playerPos.x = p.x - 0.9; playerPos.z = p.z; camYaw = -Math.PI/2 + Math.PI; playerYaw = targetYaw = -Math.PI/2; camSnap = true;
  setFloor(f); LIFE.hint("Ding! " + FLOOR_NAMES[f] + ".");
  if(pendingGuide && LESSON.depts()[pendingGuide].floor === f){ var k = pendingGuide, q = LIFE.deptSpot(k); LIFE.setGuide(q.x, q.z, LESSON.depts()[k].name); pendingGuide = null; LIFE.hint("Ding! " + FLOOR_NAMES[f] + ". Follow the arrow to " + LESSON.depts()[k].name + "."); }
}

function ecgTitle(){ return lifeTask ? lifeTask.name + "'s ECG" : "ECG machine"; }
function openTask(t){
  if(LESSON.has(t.kind)){ LESSON.open(t.kind, t); return; }   // v17: a lesson with this patient
  lifeTask = t; LIFE.beginTask(t);
  if(t.kind === "ecg") openEcg(); else if(t.kind === "breath") openBreath(); else if(t.kind === "teeth") openTeeth(); else openXray();
}
function lifeActivityDone(kind){
  var t = LIFE.activityDone(kind);
  lifeTask = null;
  return t;
}
function openBoard(){
  var open = LIFE.tasks().filter(function(t){ return !t.done; });
  showCard('<h2>Task board</h2>' +
    (open.length ? '<p>These patients need a hand right now:</p><ul>' + open.map(function(t){
      return '<li><b>' + t.name + '</b> — ' + (({ecg: 'ECG heart check in <b>Cardiology</b> (with Dr. Ada)', xray: (t.part ? t.part + ' ' : '') + 'X-ray in <b>Orthopedics</b> (with Dr. Ben)', breath: 'breathing check in <b>Respiratory</b> (with Dr. Noor)', teeth: 'tooth care in <b>Dentistry</b> (with Dr. Lena)'})[t.kind] || ('lesson “' + LESSON.title(t.kind) + '” in <b>' + LESSON.depts()[t.dept].name + '</b>')) + '</li>'; }).join("") + '</ul><p style="color:#585858">Walk to the patient’s bed and press Space/Enter or tap to help.</p>'
      : '<p>No tasks right now. Patients are on their way — reception will call them, and some will need your help.</p>') +
    '<p><b>Patients you’ve helped: ' + LIFE.helped() + '</b></p>' +
    '<p style="color:#585858">You can also practise any time: the ECG machine (Cardiology), the X-ray viewer (Orthopedics), the peak flow station (Respiratory) and the tooth model (Dentistry). Or just talk to people: walk up to anyone and press Space/Enter, or tap them.</p>' +
    '<button class="btn stepbtn" id="bdClose">Back to the hospital &#9654;</button>');
  bindBtn(el.card.querySelector("#bdClose"), hideCard);
}

// ==================== v18: the first patient, and rewards you can walk up to (LD NESv21) ====================
// A new player is sent straight to someone: Zoe, in Cardiology (the lesson played in the room). A star chip in the top
// bar and a yellow arrow show the way; a ring by her bed offers "Meet Zoe". It ends when any lesson is finished.
var GOAL = {on: false, it: null};
function goalSpot(){ var sp = LIFE.stageSpot("cardio"); return {x: sp.bed.x + 0.85, z: sp.bed.z - 0.7}; }
function beginGoal(){
  var s = loadDemoSave();
  if(GOAL.on || LESSON.countDone() > 0 || s.firstDone) return;
  var g = goalSpot();
  GOAL.on = true; GOAL.it = {id: "meet", x: g.x, z: g.z, range: 1.45, label: "Meet Zoe", col: "#ffc94a", lesson: "cardio-2"};
  var ring = new T.Mesh(new T.RingGeometry(0.55, 0.72, 40), new T.MeshBasicMaterial({color: "#ffc94a", transparent: true, opacity: 0, depthWrite: false}));
  ring.rotation.x = -Math.PI/2; ring.position.set(g.x, 0.022, g.z); ring.renderOrder = 2; ring.visible = false; (floorGroups[0] || scene).add(ring); GOAL.it.ring = ring;
  interactables.push(GOAL.it);
  el.goal.style.display = "";
  goalHint(true);
}
function goalHint(first){
  if(!GOAL.on) return;
  var g = goalSpot();
  if(floorOf(playerPos.x) === 0){ LIFE.setGuide(g.x, g.z, "Zoe"); pendingGuide = null; } else dirGuide("cardio");
  if(first && LIFE.welcome(playerName)){ playerYaw = targetYaw = Math.atan2(4.6 - playerPos.x, 9.25 - playerPos.z); camYaw = playerYaw + Math.PI; camSnap = true; return; }   // v20: Nurse Kofi says hello and offers to walk you there
  var line = (first ? "Welcome" + (playerName ? ", Dr. " + playerName : "") + "! " : "") + "Zoe is waiting for you in Cardiology. Follow the yellow arrow through the red door.";
  LIFE.hint(line); LIFE.staffSay("kofi", first ? "Welcome" + (playerName ? ", Dr. " + playerName : "") + "!" : "Zoe is in Cardiology!", 3.5);
}
function endGoal(){
  if(!GOAL.on) return;
  GOAL.on = false; el.goal.style.display = "none";
  var i = interactables.indexOf(GOAL.it); if(i >= 0) interactables.splice(i, 1);
  if(GOAL.it.ring && GOAL.it.ring.parent) GOAL.it.ring.parent.remove(GOAL.it.ring);
  var g = LIFE.guide(); if(g && g.label === "Zoe") LIFE.setGuide(null);
  var s = loadDemoSave(); s.firstDone = true; saveDemoSave(s);
}
// v19: what to do next. After the first patient, the top bar keeps one suggestion: a patient waiting for help (on this
// floor first), or else the next lesson not finished yet (this floor first). Tapping it shows the way with the yellow arrow.
var NEXT = {t: 0, cur: null, key: ""};
function nextPick(){
  if(GOAL.on || !started) return null;
  if(!loadDemoSave().firstDone && LESSON.countDone() === 0) return null;
  var D = LESSON.depts(), here = floorOf(playerPos.x);
  var open = LIFE.tasks().filter(function(t){ return !t.done && D[t.dept] && interactables.some(function(i){ return i.task === t; }); });
  var t = open.filter(function(t){ return D[t.dept].floor === here; })[0] || open[0];
  if(t) return {kind: "task", t: t, dept: t.dept, text: "Help " + t.name, key: "t" + t.id};
  var dm = LESSON.doneMap(), left = LESSON.list().filter(function(l){ return !dm[l.id]; });
  if(!left.length) return null;
  var l = left.filter(function(l){ return D[l.dept].floor === here; })[0] || left[0];
  return {kind: "lesson", lesson: l.id, dept: l.dept, text: D[l.dept].name, key: "l" + l.id};
}
function nextTick(dt){
  if((NEXT.t -= dt) > 0) return; NEXT.t = 1;
  var n = nextPick(); NEXT.cur = n;
  var key = n ? n.key + "|" + n.text : "";
  if(key === NEXT.key) return; NEXT.key = key;
  if(!n){ el.next.style.display = "none"; return; }
  el.nextT.textContent = n.text; el.next.style.display = "";
  el.next.setAttribute("aria-label", (n.kind === "task" ? n.t.name + " needs your help in " : "Next lesson: ") + LESSON.depts()[n.dept].name + ". Show the way.");
}
function nextGo(){
  var n = NEXT.cur || nextPick(); if(!n) return;
  var D = LESSON.depts();
  if(n.kind === "task" && D[n.dept].floor === floorOf(playerPos.x)){ hideCard(); LIFE.guideTask(n.t); pendingGuide = null; LIFE.hint(n.t.name + " needs your help in " + D[n.dept].name + ". Follow the yellow arrow."); }
  else dirGuide(n.dept);
}
function lessonFinished(id, first){                   // called when a lesson reaches its ending
  starT = 0; drawRewardWalls();
  if(id === "cardio-2") zoeDrawing();
  endGoal();
}

