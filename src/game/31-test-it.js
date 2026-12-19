// ---------- Test it: try each stimulus and watch the body respond ----------
STEP_RENDERERS.stimulus = function(step, host){
  var wrap = stepShell(step, step.title || "Test it");
  var body = wrap.querySelector(".stepbody");
  body.innerHTML =
    '<div class="modelwrap">' +
      '<div class="rewardtop"><div class="afterpic stimpatient">'+bodySvg(activeCase.look, "ok", step.accessory || null, "33 0 54 54")+'</div>' +
      '<div class="bubble stimbubble" hidden></div></div>' +
      '<div class="modelsvg stimchart">'+picHTML(step.chart, {heard: []})+'</div>' +
      '<div class="stimrow"></div>' +
    '</div>';
  host.appendChild(wrap);
  var row = body.querySelector(".stimrow");
  var chart = body.querySelector(".stimchart");
  var bubble = body.querySelector(".stimbubble");
  chart.parentNode.insertBefore(zoomButton(chart, step.chart === "audiogram" ? "the hearing chart" : "the reflex chart"), chart.nextSibling);
  var tried = [], btns = [];
  step.stimuli.forEach(function(s, i){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "stimbtn";
    b.textContent = s.label;
    b.addEventListener("click", function(){
      b.classList.remove("hint");
      if(s.freq) Sound.beep(s.freq);
      bubble.hidden = false;
      bubble.textContent = s.response;
      if(tried.indexOf(i) === -1){
        tried.push(i);
        b.classList.add("done");
        chart.innerHTML = picHTML(step.chart, {heard: tried.map(function(t){ return step.stimuli[t]; })});
      }
      if(tried.length === step.stimuli.length && wrap.querySelector(".nextbtn").hidden) finishStep(wrap, s.result + " " + step.doneText);
      else setMsg(wrap, s.result, "good");
    });
    btns.push(b);
    row.appendChild(b);
  });
  onHelp(wrap, function(){
    for(var i=0;i<btns.length;i++){
      if(tried.indexOf(i) === -1){
        btns[i].classList.add("hint");
        setMsg(wrap, helperName(step) + " says: try “" + step.stimuli[i].label + "” next — it's glowing.");
        return;
      }
    }
  });
};

