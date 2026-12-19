  // ---------- v18: steps played on the patient in the room (same data and rules as the pictures) ----------
  var STAGED = {};
  STAGED.examine = function(step, host){ var view = currentStepView;
    if(!STAGE.canSpot(step.hotspots)){ STEP_RENDERERS.examine(step, host); return; }
    var wrap = document.createElement("div"); wrap.className = "card stepcard";
    var mentor = MENTORS[step.role] || "A colleague", nm = esc(activeCase.name);
    wrap.innerHTML = '<h3>Examine ' + roleTag(step.role) + '</h3><p class="stepnote">' + step.instruction + ' ' + sayBtn(step.instruction) + '</p>' +
      '<div class="stg-ex">' + (step.tool ? '<div class="toolrow"><div class="tool" aria-hidden="true" style="cursor:default;touch-action:auto">' + step.tool + '</div><span class="toolhint">Tap the right spot on ' + nm + '.</span></div>' : '') +
      '<div class="examine-msg" data-live aria-live="polite">Tap ' + nm + ' to find the right spot.</div>' +
      '<div class="row"><button class="btn secondary nextbtn" type="button" hidden>Next &#8594;</button><button class="btn ghost helpbtn" type="button">&#128161; Help me</button></div></div>';
    host.appendChild(wrap);
    var msg = wrap.querySelector(".examine-msg"), nextBtn = wrap.querySelector(".nextbtn"), helpBtn = wrap.querySelector(".helpbtn"), solved = false, correctEl = null, correctLabel = "";
    narrate(step.instruction);
    var els = STAGE.setSpots(step.hotspots, function(i, b){
      if(solved) return;
      var h = step.hotspots[i]; msg.textContent = h.say;
      if(h.correct){
        solved = true; creditShownStep(view); msg.className = "examine-msg good"; b.classList.remove("hint"); b.classList.add("done");
        STAGE.say(step.found || "Yes, that's the spot!", 7); STAGE.react("found"); if(step.tool) STAGE.placeTool(step.tool, i);
        if(step.sound === "heartFast") Sound.heartbeat(5, 120); else if(step.sound === "heart") Sound.heartbeat(4, 76); else if(step.sound === "gurgle") Sound.gurgle(); else Sound.good();
        narrate((step.found || "") + " " + h.say); helpBtn.hidden = true; nextBtn.hidden = false; STAGE.lockSpots(); rescueFocus(nextBtn);
      } else {
        msg.className = "examine-msg bad"; STAGE.say(GIGGLES[Math.floor(Math.random()*GIGGLES.length)], 1.8); STAGE.react("giggle"); Sound.giggle(); narrate(h.say);
      }
    });
    step.hotspots.forEach(function(h, i){ if(h.correct){ correctEl = els[i]; correctLabel = h.label; } });
    helpBtn.addEventListener("click", function(){ if(solved) return; correctEl.classList.add("hint"); msg.className = "examine-msg"; msg.textContent = mentor + " points to the glowing spot: the " + correctLabel + ". Try there!"; Sound.tap(); narrate(msg.textContent); });
    nextBtn.addEventListener("click", function(){ Sound.tap(); advanceFlow(); });
  };
  STAGED.decision = function(step, host){
    STEP_RENDERERS.decision(step, host);
    var cardEl = host.lastElementChild;
    cardEl.addEventListener("click", function(e){ var b = e.target && e.target.closest ? e.target.closest(".choice") : null; if(b) STAGE.react(b.classList.contains("good") ? "good" : "think"); });
  };
  STAGED.journey = function(step, host){ STEP_RENDERERS.journey(step, host); STAGE.react("model"); };
  STAGED.coverage = function(step, host){             // v24: "cover every spot" on the patient (same zones, words and order); Kenji's EEG head picture stays in the sheet
    if(step.drawing !== "patient" || !STAGE.canSpot(step.zones)){ STEP_RENDERERS.coverage(step, host); return; }
    var wrap = stepShell(step, step.title || "Cover every spot"), body = wrap.querySelector(".stepbody"), count = 0;
    body.innerHTML = '<p class="toolhint" style="margin:0;">Tap each spot on ' + esc(activeCase.name) + '.</p><div class="stopdots">' + step.zones.map(function(){ return '<span></span>'; }).join("") + '</div>';
    host.appendChild(wrap);
    var dots = body.querySelectorAll(".stopdots span");
    var els = STAGE.setSpots(step.zones, function(i, b){
      if(b.classList.contains("done") || stepGone(wrap)) return;
      b.classList.add("done"); b.classList.remove("hint"); b.setAttribute("aria-pressed", "true"); dots[i].className = "seen"; count++; Sound.tap(); STAGE.react("found");
      if(count === step.zones.length){ STAGE.lockSpots(); finishStep(wrap, step.zones[i].say + " " + step.doneText); }
      else setMsg(wrap, step.zones[i].say, "good");
    });
    els.forEach(function(b){ b.setAttribute("aria-pressed", "false"); });
    onHelp(wrap, function(){ for(var i = 0; i < els.length; i++) if(!els[i].classList.contains("done")){ els[i].classList.add("hint"); setMsg(wrap, helperName(step) + " points to a spot that still needs doing: " + step.zones[i].label + "."); return; } });
  };

