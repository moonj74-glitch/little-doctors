// ---------- Slider teaching model: change something, watch what happens ----------
STEP_RENDERERS.slider = function(step, host){
  var wrap = stepShell(step, step.title || "Teaching model");
  var body = wrap.querySelector(".stepbody");
  var id = "slider-" + activeCase.id + "-" + flowIndex;
  body.innerHTML =
    '<div class="modelwrap">' +
      '<div class="modelsvg"></div>' +
      '<div class="readout"></div>' +
      '<label for="'+id+'" class="toolhint">'+step.sliderLabel+'</label>' +
      '<input type="range" class="slider" id="'+id+'" min="0" max="100" step="1" value="'+(step.start || 0)+'">' +
      '<div class="sliderends"><span>'+step.ends[0]+'</span><span>'+step.ends[1]+'</span></div>' +
      '<div class="stopdots">'+step.stops.map(function(){ return '<span></span>'; }).join("")+'</div>' +
    '</div>';
  host.appendChild(wrap);
  var svgBox = body.querySelector(".modelsvg");
  var readout = body.querySelector(".readout");
  var input = body.querySelector("input");
  var dots = body.querySelectorAll(".stopdots span");
  var seen = step.stops.map(function(){ return false; });
  var done = false, lastStop = -1;
  function stopFor(v){
    for(var i=0;i<step.stops.length;i++){ if(v <= step.stops[i].upTo) return i; }
    return step.stops.length - 1;
  }
  function update(v, silent){
    svgBox.innerHTML = MODELS[step.model](v);
    var si = stopFor(v);
    readout.textContent = step.stops[si].text;
    input.setAttribute("aria-valuetext", step.stops[si].text);
    if(!seen[si]){ seen[si] = true; dots[si].className = "seen"; if(!silent) Sound.tap(); }
    if(si !== lastStop && !silent) narrate(step.stops[si].text);
    lastStop = si;
    if(!done && seen.every(Boolean)){
      done = true;
      finishStep(wrap, step.doneText);
    }
  }
  input.addEventListener("input", function(){ update(+input.value); });
  update(+input.value, true);
  onHelp(wrap, function(){
    if(done) return;
    setMsg(wrap, helperName(step) + " moves the slider slowly so you can watch every part.");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var v = 0;
    input.disabled = true;
    var timer = setInterval(function(){
      if(stepGone(wrap)){ clearInterval(timer); return; }
      v = reduce ? Math.min(100, v + 34) : v + 4;
      input.value = Math.min(v, 100);
      update(+input.value, true);
      if(v >= 100 || !document.body.contains(input)){
        clearInterval(timer);
        input.disabled = false;
      }
    }, reduce ? 400 : 90);
  });
};

