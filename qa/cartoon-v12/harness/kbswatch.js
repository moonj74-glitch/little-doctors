const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); await p.goto('file:///home/user/cartoon/cartoon-demo.html'); await p.waitForTimeout(600);
  for(let i=0;i<12;i++){ const ok=await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('swatch')&&[...document.querySelectorAll('.swatch')].indexOf(document.activeElement)===3); if(ok) break; await p.keyboard.press('Tab'); }
  await p.keyboard.press('Space'); await p.waitForTimeout(100);
  const sel=await p.evaluate(()=>[...document.querySelectorAll('.swatch')].findIndex(s=>s.classList.contains('sel')));
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  const saved=await p.evaluate(()=>localStorage.getItem('littleDoctors.cartoonDemo.v1'));
  console.log({selectedSwatchIndex: sel, saved}); await b.close(); })();
