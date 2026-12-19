// ---------- Care simulation with supervision: pick the right tool for each stage ----------
STEP_RENDERERS.procedure = function(step, host){
  var wrap = stepShell(step, step.title || "Care simulation");
  var body = wrap.querySelector(".stepbody");
  var who = step.supervisor || MENTORS.Doctor;
  body.innerHTML =
    '<div class="modelwrap">' +
      '<div class="supervisor" data-live aria-live="polite"><span class="who">'+who+':</span><span class="line"></span></div>' +
      (step.hands === "spacer"
        ? '<div class="handsart"><div class="modelsvg procart"></div><div class="handlayer"></div></div>' +
          '<div class="breathbar" hidden aria-hidden="true"><p>🐢 Slide slowly for a slow, deep breath in</p>' +
            '<div class="breathtrack"><div class="breathfill"></div><div class="breathknob">🫁</div></div></div>' +
          '<p class="handsnote" aria-hidden="true">✋ Use your hands on the picture. The buttons below work too.</p>'
        : '<div class="modelsvg procart"></div><p class="handsnote" aria-hidden="true">✋ Tap the right tool, or drag it onto the picture.</p>') +
      '<div class="tray"></div>' +
    '</div>';
  host.appendChild(wrap);
  var line = body.querySelector(".line");
  var art = body.querySelector(".procart");
  var tray = body.querySelector(".tray");
  var stage = 0, drawOpts = {}, hands = null;
  function draw(){ art.innerHTML = DRAW[step.draw](stage, drawOpts); }
  function show(quiet){
    draw();
    tray.innerHTML = "";
    if(hands) hands.render(stage);
    if(stage >= step.stages.length) return;
    var st = step.stages[stage];
    line.textContent = st.say;
    if(!quiet) narrate(who + " says: " + st.say);
    st.tools.forEach(function(t){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "trayitem";
      b.setAttribute("data-tool", t.id);
      b.innerHTML = '<span class="ti">'+t.icon+'</span><span class="tl">'+t.label+'</span>';
      b.addEventListener("click", function(e){ if(!(b.__dragged && e.detail)) choose(t.id); });
      enableDropDrag(b, function(){ return [body.querySelector(".handsart") || art]; }, function(){ choose(t.id); });
      tray.appendChild(b);
    });
  }
  function choose(id){
    if(stage >= step.stages.length) return;
    var st = step.stages[stage];
    if(id === st.correct){
      if(STAGE.isOn()) STAGE.prop((st.tools.filter(function(t){ return t.id === id; })[0] || {}).icon);   // v24: the right tool appears beside the patient
      stage++;
      drawOpts = {};
      Sound.good();
      show(true);
      if(stage >= step.stages.length){
        line.textContent = step.doneLine || "All done. Lovely teamwork!";
        finishStep(wrap, st.done + " " + (step.doneText || ""));
      } else {
        setMsg(wrap, st.done, "good", true);
        narrate(st.done + " " + who + " says: " + step.stages[stage].say);
        rescueFocus(tray.querySelector(".trayitem"));
      }
    } else {
      Sound.boing();
      setMsg(wrap, (st.wrong && st.wrong[id]) || "Not that one yet. Listen to the hint and try again.", "bad");
    }
  }
  if(step.hands === "spacer"){
    hands = SpacerHands(body.querySelector(".handlayer"), body.querySelector(".breathbar"), step, wrap, {
      choose: choose,
      stage: function(){ return stage; },
      redraw: function(o){ drawOpts = o || {}; draw(); }
    });
  }
  show(true);
  narrate(stepPrompt(step) + " " + who + " says: " + step.stages[0].say);
  onHelp(wrap, function(){
    if(stage >= step.stages.length) return;
    var st = step.stages[stage];
    var b = tray.querySelector('[data-tool="'+st.correct+'"]');
    if(b) b.classList.add("hint");
    if(hands) hands.hint();
    var tool = st.tools.filter(function(t){ return t.id === st.correct; })[0];
    setMsg(wrap, who + " points to the right tool: “" + tool.label + "” — it's glowing.");
  });
};

