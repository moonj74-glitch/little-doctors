// ---------- Hands-on minigames: peak flow meter and inhaler + spacer ----------
// Both add direct manipulation on top of the existing lab/procedure steps. The step's buttons stay
// as the keyboard and switch-access path, and every gesture ends in the same step logic.

// Pointer x as a 0–1 fraction across an element.
function fracX(elm, clientX){
  var r = elm.getBoundingClientRect();
  return r.width ? Math.max(0, Math.min(1, (clientX - r.left) / r.width)) : 0;
}
function handButton(layer, cls, x, y, label, icon){
  var b = document.createElement("button");
  b.type = "button";
  b.className = "hand " + cls;
  b.style.left = x + "%";
  b.style.top = y + "%";
  b.tabIndex = -1;                          // pointer-only: the step's buttons are the keyboard path
  b.setAttribute("aria-hidden", "true");
  b.title = label;
  b.innerHTML = icon;
  layer.appendChild(b);
  return b;
}

// Peak flow: slide the marker to zero, then press the mouthpiece and flick toward the meter.
// Noah's readings come from his story (step.readings); practice readings follow the flick speed.
function PeakFlowHands(box, step, wrap, ctx){
  var METER_X0 = 52, METER_W = 160;            // the scale in DRAW.peakMeter's 240-wide drawing
  var st = {marker: 40, atZero: false, tries: [], pending: null};
  var unit = step.readings ? "pct" : "points";
  var practiceSeq = [84, 90, 87];
  function current(){ return step.prep[ctx.index()] || null; }
  function fmt(r){ return unit === "pct" ? "about " + r + "% of his personal best" : r + " points on the practice meter"; }
  function markerLeft(p){ return (METER_X0 + METER_W * p / 100) / 240 * 100; }
  function triesText(){
    if(!st.tries.length) return "";
    var best = Math.max.apply(null, st.tries);
    return st.tries.map(function(r, i){ return "Try " + (i + 1) + ": " + (unit === "pct" ? "about " + r + "%" : r + " points"); }).join(" · ") +
      (st.tries.length === 3 ? " — highest: " + (unit === "pct" ? "about " + best + "%" : best + " points") : "");
  }
  function render(){
    box.innerHTML = '<div class="handsart">' + DRAW.peakMeter({marker: st.marker, unit: unit, tries: st.tries}) + '</div>' +
      '<p class="handsnote" aria-hidden="true">' + (triesText() || "✋ Slide the red marker to zero, then press the mouthpiece and flick toward the meter. The buttons below work too.") + '</p>';
    var art = box.querySelector(".handsart");
    if(ctx.index() >= step.prep.length) return;
    var mk = handButton(art, "handmarker", markerLeft(st.marker), 49, "Marker: slide it back to zero", "↔️");
    var mp = handButton(art, "handblow", 10, 47, "Mouthpiece: blow hard and fast", "💨");
    bindMarker(mk, art);
    bindBlow(mp, art);
  }
  function setZero(){
    st.marker = 0;
    st.atZero = true;
    var p = current();
    if(p && p.act === "reset") ctx.doPrep();
    else { render(); ctx.msg("The marker is at zero. Now press the mouthpiece and flick toward the meter — hard and fast."); }
  }
  function bindMarker(mk, art){
    var drag = null;
    mk.addEventListener("pointerdown", function(e){ mk.__dragged = false; drag = {moved: false, x: e.clientX}; try{ mk.setPointerCapture(e.pointerId); }catch(err){} });
    mk.addEventListener("pointermove", function(e){
      if(!drag || (!drag.moved && Math.abs(e.clientX - drag.x) < 6)) return;   // a shaky tap is still a tap
      var p = Math.max(0, Math.min(st.marker, (fracX(art, e.clientX) * 240 - METER_X0) / METER_W * 100));
      drag.moved = true;
      drag.p = p;
      mk.style.left = markerLeft(p) + "%";
      var m = art.querySelector(".pfmarker");
      if(m) m.setAttribute("x", (METER_X0 + METER_W * p / 100 - 3).toFixed(1));
    });
    mk.addEventListener("pointerup", function(){
      if(!drag) return;
      var d = drag; drag = null;
      if(!d.moved) return;                     // a plain tap is handled by click
      mk.__dragged = true;
      if(d.p <= 5) setZero();
      else { mk.style.left = markerLeft(st.marker) + "%"; render(); ctx.msg("Slide it all the way down to zero."); }
    });
    mk.addEventListener("click", function(){
      if(mk.__dragged){ mk.__dragged = false; return; }
      setZero();                                // tap or keyboard: slide it to zero
    });
  }
  function bindBlow(mp, art){
    var start = null;
    mp.addEventListener("pointerdown", function(e){ mp.__flicked = false; start = {x: e.clientX, t: e.timeStamp}; try{ mp.setPointerCapture(e.pointerId); }catch(err){} });
    mp.addEventListener("pointerup", function(e){
      if(!start) return;
      var dx = e.clientX - start.x, dt = Math.max(16, e.timeStamp - start.t);
      start = null;
      if(dx > 24){
        mp.__flicked = true;
        var w = art.getBoundingClientRect().width || 300;
        blow((dx / w) / (dt / 1000));
      }
    });
    mp.addEventListener("click", function(){
      if(mp.__flicked){ mp.__flicked = false; return; }
      blow(null);                               // tap or keyboard: one good, steady blow
    });
  }
  function blow(widthsPerSecond){
    var p = current();
    if(!p) return;
    if(!st.atZero){ ctx.msg("Slide the marker back to zero first, then blow."); return; }
    if(p.act !== "blow" && p.act !== "resetBlow") return;
    var n = st.tries.length;
    if(step.readings) st.pending = step.readings[n];
    else st.pending = widthsPerSecond == null ? practiceSeq[n % 3] : Math.max(30, Math.min(99, Math.round(35 + 16 * widthsPerSecond)));
    ctx.doPrep();
  }
  return {
    render: render,
    hint: function(){
      var b = box.querySelector(st.atZero ? ".handblow" : ".handmarker");
      if(b) b.classList.add("hint");
    },
    tries: function(){ return st.tries.slice(); },
    onPrep: function(i){
      var p = step.prep[i];
      if(p.act === "reset"){ st.marker = 0; st.atZero = true; }
      else if(p.act === "blow" || p.act === "resetBlow"){
        var n = st.tries.length;
        var r = st.pending != null ? st.pending : (step.readings ? step.readings[n] : practiceSeq[n % 3]);
        st.pending = null;
        st.tries.push(r);
        st.marker = r;
        st.atZero = false;
      }
      render();
    },
    sayAfter: function(i){
      var p = step.prep[i];
      if(p.act !== "blow" && p.act !== "resetBlow") return "";
      var r = st.tries[st.tries.length - 1], out = " Try " + st.tries.length + ": " + fmt(r) + ".";
      if(!step.readings && r < 60) out += " That was a gentle blow. A peak flow blow is hard and fast.";
      if(st.tries.length === 3) out += (unit === "pct" ? " His highest try: about " : " The highest try: ") + Math.max.apply(null, st.tries) + (unit === "pct" ? "%." : " points.");
      return out;
    }
  };
}

// Inhaler + spacer: tap the cap; drag the inhaler into the spacer and wiggle it to shake; breathe out
// to the side; tap the mouthpiece; press the canister once; then a slow breath in on a slider that
// only moves at a slow pace (a whistle says when it's too fast). No countdowns or time limits.
function SpacerHands(layer, bar, step, wrap, ctx){
  var attached = false, picked = false;
  function msg(t){ setMsg(wrap, t); }
  function render(stage){
    layer.innerHTML = "";
    bar.hidden = true;
    if(stage >= step.stages.length) return;
    var id = step.stages[stage].correct;
    if(id === "cap"){
      handButton(layer, "handsoft", 9.6, 31, "Inhaler", "").addEventListener("click", function(){ msg("Cap first: take the cap off the mouthpiece."); });
      handButton(layer, "handcap", 17.5, 49, "Cap: tap to take it off", "🧢").addEventListener("click", function(){ ctx.choose("cap"); });
    }
    if(id === "attach") attached ? shake() : attach();
    if(id === "out"){
      handButton(layer, "handout", 88, 24, "Breathe out, away from the spacer", "😮‍💨").addEventListener("click", function(){ ctx.choose("out"); });
      handButton(layer, "handsoft", 77, 49, "Mouthpiece", "").addEventListener("click", function(){ msg("First breathe out, away from the spacer."); });
    }
    if(id === "lips") handButton(layer, "handmouth", 77, 49, "Mouthpiece: close lips around it", "👄").addEventListener("click", function(){ ctx.choose("lips"); });
    if(id === "press") handButton(layer, "handpress", 25.4, 15, "Inhaler: press it once", "👆").addEventListener("click", function(){ ctx.choose("press"); });
    if(id === "slow") breath();
  }
  function attach(){
    var inh = handButton(layer, "handinhaler", 9.6, 31, "Inhaler: drag it into the spacer, or tap it and then tap the spacer", "✋");
    var drop = handButton(layer, "handdrop", 34, 49, "End of the spacer: put the inhaler here", "⬚");
    var drag = null;
    inh.addEventListener("pointerdown", function(e){
      inh.__dragged = false;
      drag = {x: e.clientX, y: e.clientY, moved: false};
      try{ inh.setPointerCapture(e.pointerId); }catch(err){}
    });
    inh.addEventListener("pointermove", function(e){
      if(!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true;
      inh.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
    });
    inh.addEventListener("pointerup", function(e){
      if(!drag) return;
      var d = drag; drag = null;
      inh.style.transform = "";
      if(!d.moved) return;
      inh.__dragged = true;
      var r = drop.getBoundingClientRect();
      var near = e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
      if(near) done(); else msg("Drag it right to the end of the spacer.");
    });
    inh.addEventListener("click", function(){
      if(inh.__dragged){ inh.__dragged = false; return; }
      picked = true;
      inh.classList.add("picked");
      msg("Got it. Now tap the end of the spacer.");
    });
    drop.addEventListener("click", function(){
      if(picked) done(); else msg("Pick up the inhaler first, then put it on the end of the spacer.");
    });
    function done(){
      attached = true;
      picked = false;
      ctx.redraw({attached: true});
      render(ctx.stage());
      msg("In the spacer! Now shake them together: wiggle the inhaler back and forth, or tap it 3 times.");
    }
  }
  function shake(){
    var b = handButton(layer, "handshake", 25.4, 31, "Inhaler: wiggle it to shake, or tap it 3 times", "🔄");
    var taps = 0, wiggles = 0, lastDir = 0, last = null, down = false;
    b.addEventListener("pointerdown", function(e){ b.__wiggled = false; down = true; last = e.clientX; try{ b.setPointerCapture(e.pointerId); }catch(err){} });
    b.addEventListener("pointermove", function(e){
      if(!down || last == null) return;
      var dx = e.clientX - last;
      if(Math.abs(dx) < 8) return;
      var dir = dx > 0 ? 1 : -1;
      if(dir !== lastDir){ wiggles++; lastDir = dir; }
      last = e.clientX;
      b.__wiggled = true;
      if(wiggles >= 4){ down = false; ctx.choose("attach"); }
    });
    b.addEventListener("pointerup", function(){ down = false; });
    b.addEventListener("click", function(){
      if(b.__wiggled){ b.__wiggled = false; return; }
      taps++;
      if(taps >= 3) ctx.choose("attach"); else msg("Shake " + taps + "…");
    });
  }
  function breath(){
    bar.hidden = false;
    var track = bar.querySelector(".breathtrack"), fill = bar.querySelector(".breathfill"), knob = bar.querySelector(".breathknob");
    var value = 0, want = 0, down = false, raf = 0, last = 0, lastWhistle = -2000;
    var RATE = 40;                              // most the breath can fill per second: a slow breath
    function show(){
      fill.style.width = value + "%";
      knob.style.left = value + "%";
      if(value >= 99){ value = 100; down = false; ctx.choose("slow"); }
    }
    // While the finger is down, the breath follows it at a slow pace (racing ahead only makes the whistle).
    function follow(t){
      raf = 0;
      if(!down || !track.isConnected || track.offsetParent === null){ down = false; return; }   // left the screen
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
      last = t;
      if(want > value) value = Math.min(want, value + RATE * dt);
      show();
      if(down) raf = requestAnimationFrame(follow);
    }
    // The last few percent of the track count as the end, so a finger that stops just short still finishes.
    function reach(e){ return Math.min(100, fracX(track, e.clientX) * 106); }
    function whistle(t){
      if(t - lastWhistle < 1200) return;
      lastWhistle = t;
      msg("🎵 Whistle! If a spacer whistles, the breath is too fast. Slow and deep works best.");
    }
    show();
    track.onpointerdown = function(e){
      down = true;
      last = 0;
      want = reach(e);
      try{ track.setPointerCapture(e.pointerId); }catch(err){}
      if(!raf) raf = requestAnimationFrame(follow);
    };
    track.onpointermove = function(e){
      if(!down) return;
      want = reach(e);
      if(want > value + 25) whistle(e.timeStamp);
    };
    track.onpointerup = track.onpointercancel = track.onlostpointercapture = function(){ down = false; };
  }
  return {
    render: render,
    hint: function(){
      if(!bar.hidden){ bar.querySelector(".breathtrack").classList.add("hint"); return; }
      var b = layer.querySelector(picked ? ".handdrop" : ".hand:not(.handsoft):not(.handdrop)");
      if(b) b.classList.add("hint");
    }
  };
}


  STEP_RENDERERS.examine = function(step, host){ var view = currentStepView;
    var wrap = document.createElement("div");
    wrap.className = "card stepcard";
    var mentor = MENTORS[step.role] || "A colleague";
    wrap.innerHTML =
      '<h3>Examine '+roleTag(step.role)+'</h3>' +
      '<p class="stepnote">'+step.instruction+' '+sayBtn(step.instruction)+'</p>' +
      '<div class="examine-wrap">' +
        '<div class="bubble" hidden></div>' +
        '<div class="bodywrap">' + bodySvg(activeCase.look, "worried") + '<div class="hotspots"></div></div>' +
        (step.tool
          ? '<div class="toolrow"><div class="tool" aria-hidden="true">'+step.tool+'</div>' +
            '<span class="toolhint">Drag '+step.toolName+' onto '+activeCase.name+' — or just tap the right spot.</span></div>'
          : '') +
        '<div class="examine-msg" data-live aria-live="polite">Tap the body to find the right spot.</div>' +
        '<div class="row">' +
          '<button class="btn secondary nextbtn" type="button" hidden>Next →</button>' +
          '<button class="btn ghost helpbtn" type="button">💡 Help me</button>' +
        '</div>' +
      '</div>';
    host.appendChild(wrap);

    var hotspotHost = wrap.querySelector(".hotspots");
    var msg = wrap.querySelector(".examine-msg");
    var bubble = wrap.querySelector(".bubble");
    var bodywrap = wrap.querySelector(".bodywrap");
    var nextBtn = wrap.querySelector(".nextbtn");
    var helpBtn = wrap.querySelector(".helpbtn");
    var solved = false;
    var correctDot = null, correctLabel = "";
    narrate(step.instruction);

    step.hotspots.forEach(function(h){
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hotspot";
      dot.style.left = h.x+"%";
      dot.style.top = h.y+"%";
      dot.setAttribute("aria-label", h.label);
      if(h.correct){ correctDot = dot; correctLabel = h.label; }
      dot.addEventListener("click", function(){
        if(solved) return;
        msg.textContent = h.say;
        bubble.hidden = false;
        if(h.correct){
          solved = true;
          creditShownStep(view);
          msg.className = "examine-msg good";
          dot.classList.remove("hint");
          bodywrap.querySelector(".mouth").setAttribute("d", MOUTHS.ok);
          bubble.textContent = step.found || "Yes, that's the spot!";
          if(step.sound === "heartFast") Sound.heartbeat(5, 120);
          else if(step.sound === "heart") Sound.heartbeat(4, 76);
          else if(step.sound === "gurgle") Sound.gurgle();
          else Sound.good();
          narrate(bubble.textContent + " " + h.say);
          helpBtn.hidden = true;
          nextBtn.hidden = false;
        } else {
          msg.className = "examine-msg bad";
          bubble.textContent = GIGGLES[Math.floor(Math.random()*GIGGLES.length)];
          bodywrap.classList.remove("giggle");
          void bodywrap.offsetWidth;
          bodywrap.classList.add("giggle");
          Sound.giggle();
          narrate(h.say);
        }
      });
      hotspotHost.appendChild(dot);
    });

    helpBtn.addEventListener("click", function(){
      if(solved) return;
      correctDot.classList.add("hint");
      msg.className = "examine-msg";
      msg.textContent = mentor + " points to the glowing spot: the " + correctLabel + ". Try there!";
      Sound.tap();
      narrate(msg.textContent);
    });
    nextBtn.addEventListener("click", function(){ Sound.tap(); advanceFlow(); });
    if(step.tool) enableToolDrag(wrap.querySelector(".tool"), hotspotHost, function(){ return solved; });
  };
  STEP_RENDERERS.decision = function(step, host){ var view = currentStepView;
    var ewrap = document.createElement("div");
    ewrap.className = "card stepcard";
    ewrap.innerHTML =
      '<h3>Your call '+roleTag(step.role)+'</h3>' +
      '<p class="stepnote">'+step.question+' '+sayBtn(step.question)+'</p>' +
      '<div class="choices"></div>' +
      '<div class="explain" data-live aria-live="polite" aria-atomic="true" hidden></div>' +
      (canSpeak ? '<div class="msgrow"><button class="say msgsay" type="button" aria-label="Read this answer out loud" hidden>🔊</button></div>' : '') +
      '<p class="helper-note" hidden>Curious? Tap another answer to see how it would go.</p>' +
      '<div class="row" style="margin-top:12px;">' +
        '<button class="btn secondary nextbtn" type="button" hidden>Continue →</button>' +
        '<button class="btn ghost helpbtn" type="button">💡 Help me</button>' +
      '</div>';
    host.appendChild(ewrap);
    narrate(step.question + " Choices: " + step.options.map(function(o){ return o.text; }).join("; ") + ".");

    var optHost = ewrap.querySelector(".choices");
    var explainBox2 = ewrap.querySelector(".explain");
    var curious = ewrap.querySelector(".helper-note");
    var continueBtn = ewrap.querySelector(".nextbtn");
    var decHelp = ewrap.querySelector(".helpbtn");
    var question = {key: activeCase.id + "#" + flowIndex, token: viewToken(), options: step.options, caseData: activeCase, idx: flowIndex};
    var unlocked = false;
    var choiceBtns = [], goodBtns = [], goodTexts = [];

    // Feedback for one evaluated answer: visible words + icon on the choice and in the explanation.
    var showFeedback = function(oi, good){
      var btn = choiceBtns[oi];
      choiceBtns.forEach(function(b){ b.classList.remove("picked"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.remove("hint");
      btn.classList.add("picked", good ? "good" : "think");
      btn.setAttribute("aria-pressed", "true");
      if(!btn.querySelector(".verdict")){
        var v = document.createElement("span");
        v.className = "verdict";
        v.innerHTML = good ? '<span aria-hidden="true">✅</span> Good choice' : '<span aria-hidden="true">🤔</span> Think again';
        btn.appendChild(v);
      }
      var label = good ? "Good choice." : "Have another think.";
      var tail = good ? "" : " Try a different answer.";
      explainBox2.hidden = false;
      explainBox2.className = "explain " + (good ? "good" : "think");
      explainBox2.innerHTML = '<strong><span aria-hidden="true">' + (good ? "✅" : "🤔") + '</span> ' + label + '</strong> ' + esc(step.options[oi].note) + tail;
      var dsay = ewrap.querySelector(".msgsay");
      if(dsay){ dsay.hidden = false; dsay.setAttribute("data-say", label + " " + step.options[oi].note + tail); }
      if(good){
        if(!unlocked){ unlocked = true; Sound.good(); } else Sound.tap();
        continueBtn.hidden = false;
        decHelp.hidden = true;
        curious.hidden = false;
      } else {
        Sound.tap();
      }
      narrate(label + " " + step.options[oi].note + tail);
    };
    var answer = function(oi, id, token){
      var res = deliverAnswer(Object.freeze({id: id, token: token || question.token, question: question.key, option: oi}), question);
      if(res) showFeedback(oi, res.good);
      return res;
    };

    step.options.forEach(function(opt, oi){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.textContent = opt.text;
      btn.setAttribute("aria-pressed", "false");
      if(isGoodOption(opt, oi)){ goodBtns.push(btn); goodTexts.push("“" + opt.text + "”"); }
      btn.addEventListener("click", function(e){ answer(oi, answerEventId(e), question.token); });
      choiceBtns.push(btn);
      optHost.appendChild(btn);
    });
    decHelp.addEventListener("click", function(){
      if(unlocked) return;
      Sound.tap();
      goodBtns.forEach(function(b){ b.classList.add("hint"); });
      var said = (MENTORS[step.role] || "A colleague") + " says: " + listJoin(goodTexts) +
        (goodTexts.length === 1 ? " is a good choice." : " are all good choices.") + " " + (goodTexts.length === 1 ? "It's" : "They're") + " glowing now.";
      explainBox2.hidden = false;
      explainBox2.className = "explain";
      explainBox2.textContent = said;
      narrate(said);
    });
    continueBtn.addEventListener("click", function(){ if(question.token !== viewToken() || !unlocked) return; Sound.tap(); advanceFlow(); });
    if(TEST_HOOKS) TEST_HOOKS.question = {key: question.key, token: question.token, answer: answer, newId: function(){ return answerEventId(null); }};
  };
  STEP_RENDERERS.journey = function(step, host){ var view = currentStepView;
    var hwrap = document.createElement("div");
    hwrap.className = "card stepcard";

    var count = step.nodes.length;
    var positions = step.nodes.map(function(n, idx){
      var angle = (-90 + (360/count)*idx) * Math.PI / 180;
      return { x: Math.round(110 + 85*Math.cos(angle)), y: Math.round(110 + 85*Math.sin(angle)) };
    });

    var svgParts = '<polygon class="jedge" points="' + positions.map(function(p){return p.x+","+p.y;}).join(" ") + '"/>';
    step.nodes.forEach(function(node, idx){
      svgParts += '<circle class="jnode" id="jnode-'+node.key+'" cx="'+positions[idx].x+'" cy="'+positions[idx].y+'" r="14"/>';
      svgParts += '<text class="jlabel" x="'+positions[idx].x+'" y="'+(positions[idx].y+22)+'">'+node.label+'</text>';
    });
    svgParts += '<circle class="journeymarker" r="9" cx="'+positions[0].x+'" cy="'+positions[0].y+'"/>';

    hwrap.innerHTML =
      '<h3>Teaching model '+roleTag(step.role)+'</h3>' +
      '<p class="stepnote">'+step.instruction+' '+sayBtn(step.instruction)+'</p>' +
      '<div class="journeydiagram"><svg viewBox="0 0 220 220" aria-hidden="true">'+svgParts+'</svg></div>' +
      '<div class="journey-msg" data-live aria-live="polite">Tap stop 1 to begin.</div>' +
      '<div class="journeyboard"></div>' +
      '<div class="row">' +
        '<button class="btn secondary nextbtn" type="button" hidden>Next →</button>' +
        '<button class="btn ghost helpbtn" type="button">💡 Help me</button>' +
      '</div>' +
      '<p class="helper-note">No wrong order to worry about — just gentle nudges back on track.</p>';
    host.appendChild(hwrap);
    narrate(step.instruction);

    var board = hwrap.querySelector(".journeyboard");
    var jmsg = hwrap.querySelector(".journey-msg");
    var marker = hwrap.querySelector(".journeymarker");
    var jNext = hwrap.querySelector(".nextbtn");
    var jHelp = hwrap.querySelector(".helpbtn");
    var nextIdx = 0;

    function finishJourney(text){
      creditShownStep(view);
      jmsg.className = "journey-msg good";
      jmsg.textContent = text;
      Sound.good();
      narrate(text);
      jHelp.hidden = true;
      jNext.hidden = false;
    }
    jNext.addEventListener("click", function(){ Sound.tap(); advanceFlow(); });
    jHelp.addEventListener("click", function(){
      var target = board.children[nextIdx];
      if(!target) return;
      target.classList.add("hint");
      jmsg.className = "journey-msg";
      jmsg.textContent = (MENTORS[step.role] || "A colleague") + " points: “" + step.nodes[nextIdx].label + "” comes next — it's glowing.";
      Sound.tap();
      narrate(jmsg.textContent);
    });

    function moveMarkerTo(idx, color){
      marker.style.opacity = 1;
      marker.style.cx = positions[idx].x;
      marker.style.cy = positions[idx].y;
      marker.style.fill = color || "var(--sky)";
    }

    step.nodes.forEach(function(node, idx){
      var nbtn = document.createElement("button");
      nbtn.type = "button";
      nbtn.className = "journeynode" + (idx===0 ? " next" : "");
      nbtn.innerHTML = '<span class="n">STOP '+node.n+'</span><span>'+node.label+'</span>';
      nbtn.addEventListener("click", function(){
        if(nextIdx >= step.nodes.length) return;
        if(idx === nextIdx){
          nbtn.classList.remove("next", "hint");
          nbtn.classList.add("done");
          hwrap.querySelector("#jnode-"+node.key).classList.remove("next");
          hwrap.querySelector("#jnode-"+node.key).classList.add("done");
          moveMarkerTo(idx, node.color);
          jmsg.className = "journey-msg good";
          jmsg.textContent = node.say;
          narrate(node.say);
          nextIdx++;
          if(nextIdx < step.nodes.length){
            Sound.tap();
            board.children[nextIdx].classList.add("next");
            hwrap.querySelector("#jnode-"+step.nodes[nextIdx].key).classList.add("next");
          } else if(step.loop){
            Sound.tap();
            jHelp.hidden = true;
            creditShownStep(view);                 // the whole loop has been shown: credit it now, not after the animation
            setTimeout(function(){
              if(view.gen !== viewGeneration) return;
              moveMarkerTo(0, "var(--sky)");
              finishJourney(step.loopMessage);
            }, 1200);
          } else {
            creditShownStep(view);
            jHelp.hidden = true;
            jNext.hidden = false;
            if(step.closingMessage){
              jmsg.textContent = node.say + " " + step.closingMessage;
              narrate(jmsg.textContent);
            }
            Sound.good();
          }
        } else if(idx < nextIdx){
          jmsg.className = "journey-msg";
          jmsg.textContent = "You already visited " + node.label + " — keep following the path forward.";
          narrate(jmsg.textContent);
          Sound.tap();
        } else {
          jmsg.className = "journey-msg bad";
          jmsg.textContent = "Boing! Not yet — " + node.label + " comes later in the path.";
          Sound.boing();
          narrate(jmsg.textContent);
        }
      });
      board.appendChild(nbtn);
    });
  };

