// Two-phase (Kociemba) solver off the main thread. In: facelet string. Out: move string, at most 22 turns.
importScripts('../vendor/cubejs/cube.js', '../vendor/cubejs/solve.js');
let ready = false;
onmessage = e => { if (!ready) { Cube.initSolver(); ready = true; } postMessage(Cube.fromString(e.data).solve()); };
