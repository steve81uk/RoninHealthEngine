// npm test: the decay constants are true half-lives (the gap halves after exactly one half-life).
import assert from "node:assert/strict";
import { DriftCalculator } from "../engine/drift";

const H = 60 * 60 * 1000;
const close = (a: number, b: number, msg: string) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} != ${b}`);

// downward: from 100 towards 0, 12 h later the gap (100) has halved -> 50
let d = new DriftCalculator();
d.updateDrift(100, 1);
close(d.updateDrift(0, 1 + 12 * H), 50, "12 h downward half-life");

// upward: from 0 towards 100, 6 h later -> 50
d = new DriftCalculator();
d.updateDrift(0, 1);
close(d.updateDrift(100, 1 + 6 * H), 50, "6 h upward half-life");

// asymmetry: rises faster than it falls
d = new DriftCalculator();
d.updateDrift(50, 1);
const up = d.updateDrift(100, 1 + 3 * H) - 50;
d = new DriftCalculator();
d.updateDrift(50, 1);
const down = 50 - d.updateDrift(0, 1 + 3 * H);
assert.ok(up > down, "fast up, slow down");

console.log("half-life tests passed");
