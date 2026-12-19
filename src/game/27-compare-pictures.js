// ---------- Compare two pictures (X-rays, scans) ----------
STEP_RENDERERS.compare = function(step, host){
  var wrap = stepShell(step, step.title || "Compare the pictures");
  var body = wrap.querySelector(".stepbody");
  var L = step.images.left, R = step.images.right;
  body.innerHTML =
    '<div class="xraywrap">' +
      '<div class="xraycol"><p class="xraylabel">'+L.label+'</p>'+picHTML(L.draw, L.args)+'</div>' +
      '<div class="xraycol"><p class="xraylabel">'+R.label+'</p><div class="xraybonewrap">'+picHTML(R.draw, R.args)+'<div class="hotspots"></div></div></div>' +
    '</div>' +
    (step.answer ? '<div class="row" style="justify-content:center;"><button class="btn secondary answerbtn" type="button">'+step.answer.label+'</button></div>' : '') +
    (step.action ? '<div class="row" style="justify-content:center;"><button class="btn coral actionbtn" type="button" hidden>'+step.action.label+'</button></div>' : '');
  host.appendChild(wrap);
  var startMsg = step.startMsg || "Look closely at both pictures. Tap where something looks different.";
  setMsg(wrap, startMsg, null, true);
  narrate(stepPrompt(step) + " " + startMsg);
  var solved = false, correctZone = null, correctZoneLabel = "";
  var spots = body.querySelector(".hotspots");
  var xw = body.querySelector(".xraywrap");
  xw.parentNode.insertBefore(zoomButton(xw, L.label + " and " + R.label), xw.nextSibling);
  var answerBtn = body.querySelector(".answerbtn");
  var actionBtn = body.querySelector(".actionbtn");
  function solve(text){
    solved = true;
    creditShownStep(wrap.__view);
    if(answerBtn) answerBtn.disabled = true;
    if(actionBtn){
      actionBtn.hidden = false;
      wrap.querySelector(".helpbtn").hidden = true;
      setMsg(wrap, text, "good");
      Sound.good();
    } else {
      finishStep(wrap, text);
    }
  }
  step.zones.forEach(function(z){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "hotspot";
    b.style.left = z.x + "%";
    b.style.top = z.y + "%";
    b.setAttribute("aria-label", z.label);
    if(z.correct){ correctZone = b; correctZoneLabel = z.label; }
    b.addEventListener("click", function(){
      if(solved) return;
      b.classList.remove("hint");
      if(z.correct){ solve(z.say); }
      else { setMsg(wrap, z.say, step.answer ? "" : "bad"); step.answer ? Sound.tap() : Sound.boing(); }
    });
    spots.appendChild(b);
  });
  if(answerBtn) answerBtn.addEventListener("click", function(){
    if(solved) return;
    answerBtn.classList.remove("hint");
    solve(step.answer.say);
  });
  if(actionBtn) actionBtn.addEventListener("click", function(){
    actionBtn.hidden = true;
    Sound.whoosh();
    finishStep(wrap, step.action.message);
  });
  onHelp(wrap, function(){
    if(solved) return;
    var target = correctZone || answerBtn;
    target.classList.add("hint");
    setMsg(wrap, helperName(step) + " points to the glowing " + (correctZone ? "spot: the " + correctZoneLabel : "button: “" + step.answer.label + "”") + ". " + (step.helpText || ""));
  });
};

