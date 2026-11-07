// Reproduces: Orthopedics has no east (outer) wall; the player can walk out of the hospital.
const { chromium } = require('playwright'), path = require('node:path');
(async()=>{
  const out = process.argv[3]; const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:800}});
  await p.goto('file://' + path.resolve(process.argv[2], 'cartoon-demo.html')); await p.waitForTimeout(500); await p.click('#bStart'); await p.waitForTimeout(200);
  const pos=()=>p.evaluate(()=>window.__NES_DEMO__.pos());
  const hold=async(k,cond,ms)=>{await p.keyboard.down(k);const t0=Date.now();while(Date.now()-t0<(ms||6000)){if(cond(await pos()))break;await p.waitForTimeout(30);}await p.keyboard.up(k);};
  await hold('KeyD',q=>q.x>=4.5); await hold('KeyW',q=>q.z<=-4);
  console.log('inside Orthopedics:', await pos());
  await hold('KeyD',q=>q.x>=12,5000);
  const q = await pos(); console.log('after holding D (east) for up to 5 s:', q, q.x > 8 ? '→ OUTSIDE the hospital (east wall is at x=8)' : '');
  await p.screenshot({path: out + '/25-ortho-walked-out-east.png'});
  await hold('KeyA',q=>q.x<=6,5000); console.log('walked back in:', await pos());
  await b.close();
})();
