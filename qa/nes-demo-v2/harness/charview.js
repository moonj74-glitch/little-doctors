const { chromium } = require('playwright');
const O=(process.argv[3] || 'qa-out') + '/'; require('node:fs').mkdirSync(O, {recursive:true});
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:800}});
  await p.goto('file://' + require('node:path').resolve(process.argv[2] || '.', 'nes-demo.html')); await p.waitForTimeout(500); await p.click('#bStart');
  await p.keyboard.press('KeyC'); // CLOSE
  const cam=()=>p.evaluate(()=>window.__NES_DEMO__.cam()); const pos=()=>p.evaluate(()=>window.__NES_DEMO__.pos());
  // walk away from the camera (W) and capture mid-walk: which way does the face point?
  await p.keyboard.down('KeyW'); await p.waitForTimeout(500); await p.screenshot({path:O+'25-close-walking-away-from-camera.png'}); await p.keyboard.up('KeyW');
  console.log('after W', await pos(), await cam());
  // stand still and orbit the camera half way round: back of the head
  for (let i=0;i<9;i++) await p.click('#bRotL'); await p.waitForTimeout(200);
  await p.screenshot({path:O+'26-close-camera-orbited-180.png'});
  for (let i=0;i<4;i++) await p.click('#bRotL'); await p.waitForTimeout(200);
  await p.screenshot({path:O+'27-close-camera-side-view.png'});
  // Nurse Kofi from the player's side: walk toward the desk
  await b.close();
})();
