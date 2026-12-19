// ---------- Sort it out: tap a card, then tap the group it belongs in ----------
STEP_RENDERERS.sort = function(step, host){
  var wrap = stepShell(step, step.title || "Sort it out");
  var body = wrap.querySelector(".stepbody");
  body.innerHTML =
    (step.art ? '<div class="modelwrap" style="margin-bottom:8px;"><div class="modelsvg">'+DRAW[step.art](step.artArgs || {})+'</div></div>' : '') +
    '<p class="toolhint" style="text-align:center;margin:0 0 8px;">Tap a card, then tap the group it belongs in — or drag the card onto its group.</p>' +
    '<div class="sortitems"></div><div class="sortbins" style="margin-top:10px;"></div>';
  host.appendChild(wrap);
  var itemsBox = body.querySelector(".sortitems");
  var binsBox = body.querySelector(".sortbins");
  var selected = null, placed = 0;
  var binEls = {};
  step.bins.forEach(function(bin){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "sortbin";
    b.innerHTML = '<span class="binlabel">'+bin.label+'</span><span class="placed"></span>';
    b.addEventListener("click", function(){
      b.classList.remove("hint");
      if(!selected){ setMsg(wrap, "First tap a card, then tap this group."); return; }
      var item = selected.item;
      if(item.bin === bin.id){
        var tag = document.createElement("span");
        tag.textContent = item.label;
        b.querySelector(".placed").appendChild(tag);
        b.setAttribute("aria-label", bin.label + ". Has: " + [].map.call(b.querySelectorAll(".placed span"), function(x){ return x.textContent; }).join(", "));
        selected.el.remove();
        selected = null;
        placed++;
        Sound.tap();
        if(placed === step.items.length) finishStep(wrap, item.why + " " + step.doneText);
        else setMsg(wrap, item.why, "good");
      } else {
        Sound.boing();
        setMsg(wrap, item.hint || "Hmm, not that group. Think about what it does, then try another one.", "bad");
      }
    });
    binEls[bin.id] = b;
    binsBox.appendChild(b);
  });
  step.items.forEach(function(item){
    var it = document.createElement("button");
    it.type = "button";
    it.className = "sortitem";
    it.textContent = item.label;
    it.setAttribute("aria-pressed", "false");
    function pick(){
      itemsBox.querySelectorAll(".selected").forEach(function(x){ x.classList.remove("selected"); x.setAttribute("aria-pressed", "false"); });
      it.classList.add("selected");
      it.setAttribute("aria-pressed", "true");
      selected = {item: item, el: it};
    }
    it.addEventListener("click", function(e){
      if(it.__dragged && e.detail) return;
      pick();
      Sound.tap();
    });
    enableDropDrag(it, function(){ return Object.keys(binEls).map(function(k){ return binEls[k]; }); }, function(bin){ pick(); bin.click(); });
    itemsBox.appendChild(it);
  });
  onHelp(wrap, function(){
    if(placed === step.items.length) return;
    if(!selected){
      var first = itemsBox.querySelector(".sortitem");
      if(first){ first.__dragged = false; first.click(); }
    }
    if(!selected) return;
    Object.keys(binEls).forEach(function(k){ binEls[k].classList.remove("hint"); });
    binEls[selected.item.bin].classList.add("hint");
    var bin = step.bins.filter(function(b){ return b.id === selected.item.bin; })[0];
    setMsg(wrap, helperName(step) + " says: “" + selected.item.label + "” goes in “" + bin.label + "” — the glowing group.");
  });
};

