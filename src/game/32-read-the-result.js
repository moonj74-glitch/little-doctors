// ---------- Read the result: prepare a test, then read what it shows ----------
STEP_RENDERERS.lab = function(step, host){
  var wrap = stepShell(step, step.title || "Read the result");
  var body = wrap.querySelector(".stepbody");
  var lateArgs = typeof step.result.args === "function";      // practice: the chart shows the player's own tries
  body.innerHTML =
    '<div class="modelwrap">' +
      (step.hands === "peakFlow" ? '<div class="handsbox"></div>' : '') +
      '<div class="tray prep"></div>' +
      '<div class="modelsvg labresult" hidden>'+(lateArgs ? '' : picHTML(step.result.draw, step.result.args))+'</div>' +
      '<p class="toolhint labask" hidden style="margin:0;">'+(step.ask || "Which one matches?")+'</p>' +
      '<div class="labchart" hidden></div>' +
    '</div>';
  host.appendChild(wrap);
  var prep = body.querySelector(".prep");
  var resultBox = body.querySelector(".labresult");
  var ask = body.querySelector(".labask");
  var chart = body.querySelector(".labchart");
  var handsBox = body.querySelector(".handsbox");
  var prepIndex = 0, solved = false, prepBtns = [], optBtns = [], hands = null;
  var zoomRes = zoomButton(resultBox, "the result");
  zoomRes.hidden = true;
  resultBox.parentNode.insertBefore(zoomRes, resultBox.nextSibling);
  function showReading(){
    if(lateArgs) resultBox.innerHTML = picHTML(step.result.draw, step.result.args(hands));
    if(handsBox) handsBox.hidden = true;
    resultBox.hidden = false; zoomRes.hidden = false; ask.hidden = false; chart.hidden = false;
  }
  // One preparation job, from its button or from the hands-on meter.
  function doPrep(i){
    if(i !== prepIndex || !prepBtns[i]) return;
    var b = prepBtns[i];
    b.classList.remove("hint");
    b.disabled = true;
    b.style.opacity = ".55";
    prepIndex++;
    Sound.tap();
    if(hands) hands.onPrep(i);
    var said = step.prep[i].say + (hands ? hands.sayAfter(i) : "");
    var last = !prepBtns[prepIndex];
    setMsg(wrap, said, "good", last);
    if(!last){
      prepBtns[prepIndex].disabled = false;
      rescueFocus(prepBtns[prepIndex]);
    } else {
      showReading();
      narrate(said + " " + (step.ask || "Which one matches?"));
      rescueFocus(chart.querySelector(".labopt"));
    }
  }
  (step.prep || []).forEach(function(p, i){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "trayitem";
    b.innerHTML = '<span class="ti">'+p.icon+'</span><span class="tl">'+p.label+'</span>';
    b.disabled = i !== 0;
    b.addEventListener("click", function(){ doPrep(i); });
    prepBtns.push(b);
    prep.appendChild(b);
  });
  if(handsBox){
    hands = PeakFlowHands(handsBox, step, wrap, {
      index: function(){ return prepIndex; },
      doPrep: function(){ doPrep(prepIndex); },
      msg: function(t){ setMsg(wrap, t); }
    });
    hands.render();
  }
  if(!prepBtns.length){ showReading(); narrate(stepPrompt(step) + " " + (step.ask || "Which one matches?")); }
  step.options.forEach(function(o){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "labopt";
    b.innerHTML = (o.draw ? DRAW[o.draw](o.args || {}) : '') + '<span>'+o.label+'</span>';
    b.addEventListener("click", function(){
      if(solved) return;
      b.classList.remove("hint");
      if(o.correct){ solved = true; finishStep(wrap, o.say + " " + (step.doneText || "")); }
      else { Sound.boing(); setMsg(wrap, o.say, "bad"); }
    });
    optBtns.push({b: b, o: o});
    chart.appendChild(b);
  });
  onHelp(wrap, function(){
    if(solved) return;
    if(prepBtns[prepIndex]){
      prepBtns[prepIndex].classList.add("hint");
      if(hands) hands.hint();
      setMsg(wrap, helperName(step) + " points to the next job: “" + step.prep[prepIndex].label + "”.");
      return;
    }
    var right = "";
    optBtns.forEach(function(x){ if(x.o.correct){ x.b.classList.add("hint"); right = x.o.label; } });
    setMsg(wrap, helperName(step) + ": " + (step.helpText || "Compare carefully.") + " The matching answer is “" + right + "” — it's glowing.");
  });
};

