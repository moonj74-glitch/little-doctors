const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const f of [process.argv[2], process.argv[3]]) {
    const p = await b.newPage({viewport:{width:1280,height:800}});
    await p.goto('file://' + f); await p.waitForTimeout(500);
    await p.focus('#bStart'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    const started = await p.evaluate(()=>document.getElementById('start').style.display==='none');
    // walk to the ECG with keys (face rooms first by rotating with the button if needed)
    for (let i=0;i<40;i++){ const c=await p.evaluate(()=>window.__NES_DEMO__.cam()); if(Math.abs(Math.atan2(Math.sin(c.yaw),Math.cos(c.yaw)))<0.2) break; await p.click('#bRotR'); }
    const hold=async(k,cond)=>{await p.keyboard.down(k);for(let i=0;i<200;i++){const q=await p.evaluate(()=>window.__NES_DEMO__.pos());if(cond(q))break;await p.waitForTimeout(30);}await p.keyboard.up(k);};
    await hold('KeyA',q=>q.x<=-4.5); await hold('KeyW',q=>q.z<=-5.3);
    await p.evaluate(()=>window.__NES_DEMO__.interact()); await p.waitForTimeout(200);   // open the card (only to reach the Next button)
    await p.evaluate(()=>{ document.querySelectorAll('.spot,.spotdot').forEach(s=>{ if(s.dataset.ok!=='0') s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); s.dispatchEvent(new MouseEvent('click',{bubbles:true})); }); });
    await p.focus('#aNext'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    const step2 = /Step 2/.test(await p.textContent('#card'));
    console.log(f.includes('/old/') ? '83beacc' : '108f3bc', {enterStarts: started, enterOnNextAdvances: step2});
    await p.close();
  }
  await b.close();
})();
