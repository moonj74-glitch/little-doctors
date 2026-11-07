# CURRENT_WORK — Little Doctors, Claude independent build (LD ABv1)

Branch: `claude/hospital-alternative-v16` (from approved v1.6 main `e53df874`). Not merged, not published.
Status: IN PROGRESS. Checkpoint 1 pushed. This file is rewritten at each checkpoint.

## Done so far
- 10 hands-on machine simulations (vital signs monitor, pulse oximeter, ECG, X-ray, ultrasound, MRI, microscope,
  centrifuge, phoropter, training AED), each with How it works / Go deeper / career card / sources.
- Career Passport screen; hub card listing every machine (works without 3D).
- Machine stamps live in their own localStorage key `littleDoctors.explore.v1`; main save untouched.
- `tools/update-csp-hashes.js` rewrites the `_headers` script hashes. Run it after editing index.html scripts.

## Next
- Machines placed in the 3D walk, new Imaging + Engineering rooms, graphics pass, new tests, perf comparison.
