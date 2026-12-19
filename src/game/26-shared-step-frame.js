// ---------- Shared step frame for the newer interaction types ----------
var STEP_RENDERERS = {};

function stepShell(step, title){
  var wrap = document.createElement("div");
  wrap.className = "card stepcard";
  var prompt = stepPrompt(step);
  wrap.innerHTML =
    '<h3>'+title+' '+roleTag(step.role)+'</h3>' +
    (step.modelNote ? '<p class="modelnote">🧩 Teaching model: a simplified picture to help you understand the body. It is not a treatment.</p>' : '') +
    (step.practiceNote ? '<p class="modelnote">'+step.practiceNote+'</p>' : '') +
    (step.simNote ? '<p class="modelnote">🧑‍⚕️ Practice simulation: in real life, trained grown-ups do this. '+(step.supervisor || MENTORS.Doctor)+' is right beside you.</p>' : '') +
    '<p class="stepnote">'+prompt+' '+sayBtn(prompt)+'</p>' +
    '<div class="stepbody"></div>' +
    '<div class="msgrow"><div class="examine-msg stepmsg" data-live aria-live="polite"></div>' +
      (canSpeak ? '<button class="say msgsay" type="button" aria-label="Read this message out loud" hidden>🔊</button>' : '') + '</div>' +
    '<div class="row">' +
      '<button class="btn secondary nextbtn" type="button" hidden>'+(step.practice ? 'Finish practice' : 'Next →')+'</button>' +
      '<button class="btn ghost helpbtn" type="button">💡 Help me</button>' +
    '</div>';
  wrap.querySelector(".nextbtn").addEventListener("click", function(){ Sound.tap(); if(step.practice) finishPractice(); else advanceFlow(); });
  // Practice has no view: finishStep's creditShownStep(null) records nothing.
  wrap.__view = step.practice ? null : currentStepView;
  narrate(prompt);
  return wrap;
}
// A step that is no longer on screen (left, replaced, backup) takes no more messages or finishes.
function stepGone(wrap){ return wrap.__view ? wrap.__view.gen !== viewGeneration : (!wrap.isConnected || wrap.offsetParent === null); }
function setMsg(wrap, text, kind, quiet){
  if(stepGone(wrap)) return;
  if(kind && STAGE.isOn()) STAGE.react(kind === "good" ? "good" : kind === "bad" ? "think" : "");   // v24: the room answers every step played in the sheet
  var m = wrap.querySelector(".stepmsg");
  m.className = "examine-msg stepmsg" + (kind ? " " + kind : "");
  m.textContent = text;
  var sb = wrap.querySelector(".msgsay");
  if(sb){ sb.hidden = !text; sb.setAttribute("data-say", text || ""); }
  if(!quiet) narrate(text);
}
// When a step hides, disables or rebuilds the control that had keyboard focus, focus moves to `next`
// (the next tool, the next job, or Next) instead of falling to the top of the page.
function rescueFocus(next){
  var a = document.activeElement;
  var lost = !a || a === document.body || !document.body.contains(a) || a.disabled || a.hidden || a.offsetParent === null;
  if(lost && next && document.body.contains(next) && !next.hidden && !next.disabled){
    try{ next.focus({preventScroll: true}); }catch(e){ next.focus(); }
  }
}
function finishStep(wrap, text){
  if(stepGone(wrap)) return;
  creditShownStep(wrap.__view);
  wrap.querySelector(".helpbtn").hidden = true;
  wrap.querySelector(".nextbtn").hidden = false;
  if(text) setMsg(wrap, text, "good");
  Sound.good();
  rescueFocus(wrap.querySelector(".nextbtn"));
}
function helperName(step){ return MENTORS[step.role] || "A colleague"; }
function onHelp(wrap, fn){ wrap.querySelector(".helpbtn").addEventListener("click", function(){ Sound.tap(); fn(); }); }

