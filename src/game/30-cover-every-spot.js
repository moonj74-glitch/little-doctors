// ---------- Cover every spot: tap or rub each zone ----------
STEP_RENDERERS.coverage = function(step, host){
  var wrap = stepShell(step, step.title || "Cover every spot");
  var body = wrap.querySelector(".stepbody");
  var art = step.drawing === "patient" ? bodySvg(activeCase.look, "ok") : DRAW[step.drawing](step.drawArgs || {});
  body.innerHTML =
    '<div class="modelwrap"><div class="coverwrap">' + art + '<div class="zones"></div></div>' +
    '<p class="toolhint" style="margin:0;">Tap each glowing circle, or rub your finger across them.</p>' +
    '<div class="stopdots">'+step.zones.map(function(){ return '<span></span>'; }).join("")+'</div></div>';
  host.appendChild(wrap);
  var cover = body.querySelector(".coverwrap");
  var zonesBox = body.querySelector(".zones");
  var dots = body.querySelectorAll(".stopdots span");
  var count = 0, rubbing = false;
  var zoneEls = [];
  function mark(i){
    var z = zoneEls[i];
    if(z.classList.contains("done")) return;
    z.classList.add("done");
    z.classList.remove("hint");
    z.setAttribute("aria-pressed", "true");
    dots[i].className = "seen";
    count++;
    Sound.tap();
    if(count === step.zones.length) finishStep(wrap, step.zones[i].say + " " + step.doneText);
    else setMsg(wrap, step.zones[i].say, "good");
  }
  step.zones.forEach(function(zd, i){
    var z = document.createElement("button");
    z.type = "button";
    z.className = "zone";
    z.style.left = zd.x + "%";
    z.style.top = zd.y + "%";
    z.setAttribute("aria-label", zd.label);
    z.setAttribute("aria-pressed", "false");
    if(step.zoneSize) z.style.width = step.zoneSize + "%";
    z.addEventListener("click", function(){ mark(i); });
    zoneEls.push(z);
    zonesBox.appendChild(z);
  });
  cover.addEventListener("pointerdown", function(){ rubbing = true; });
  cover.addEventListener("pointermove", function(e){
    if(!rubbing) return;
    var hit = document.elementFromPoint(e.clientX, e.clientY);
    var z = hit && hit.closest ? hit.closest(".zone") : null;
    if(z && zoneEls.indexOf(z) !== -1) mark(zoneEls.indexOf(z));
  });
  ["pointerup","pointercancel","pointerleave"].forEach(function(t){ cover.addEventListener(t, function(){ rubbing = false; }); });
  onHelp(wrap, function(){
    for(var i=0;i<zoneEls.length;i++){
      if(!zoneEls[i].classList.contains("done")){
        zoneEls[i].classList.add("hint");
        setMsg(wrap, helperName(step) + " points to a spot that still needs doing: " + step.zones[i].label + ".");
        return;
      }
    }
  });
};

