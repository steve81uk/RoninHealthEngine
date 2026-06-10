/**
 * simulator.ts
 * Main execution script: 6-hour interval time-loop simulator
 * 
 * Runs the 14-day mock dataset through the health-gamification engine
 * and displays time, raw score, drifted score, and tier state transitions.
 */

import { generateMockDataset, calculateRawScore, formatTimestamp } from "./mock/dataset";
import { DriftCalculator } from "./engine/drift";
import { HypertrophyEngine } from "./engine/hypertrophy";
import { EngineState, DEFAULT_TIER_THRESHOLDS } from "./types/telemetry";

/**
 * Main simulator function
 */
function runSimulator(): void {
  console.log("\n╔════════════════════════════════════════════════════════════════╗");
  console.log("║  RONIN HEALTH GAMIFICATION ENGINE - 14-DAY SIMULATION        ║");
  console.log("║  6-Hour Interval Loop | Asymmetric Drift + Hypertrophy      ║");
  console.log("╚════════════════════════════════════════════════════════════════╝\n");

  // Initialize engines
  const driftCalc = new DriftCalculator(50, DEFAULT_TIER_THRESHOLDS);
  const hypertrophyEngine = new HypertrophyEngine({}, 0);

  // Load mock data
  const dataset = generateMockDataset();

  // Simulation state
  let currentTier: "Shizuka" | "Konton" | "Recovery" = "Shizuka";
  const engineStates: EngineState[] = [];

  console.log("┌─────────────────────────────────────────────────────────────┐");
  console.log("│ TS              │ Raw Score │ Drifted │ Tier       │ Muscle  │");
  console.log("├─────────────────────────────────────────────────────────────┤");

  // Process each data point
  for (let i = 0; i < dataset.length; i++) {
    const telemetry = dataset[i];

    // Calculate raw score from telemetry
    const rawScore = calculateRawScore(telemetry);

    // Update drift calculator
    const driftedScore = driftCalc.updateDrift(rawScore, telemetry.timestamp);

    // Update hypertrophy engine
    hypertrophyEngine.updateActivity(rawScore, telemetry.timestamp);
    hypertrophyEngine.applySleep(telemetry.sleepHours, telemetry.timestamp);
    const muscleScore = hypertrophyEngine.calculateCompositeScore();

    // Determine tier with hysteresis
    currentTier = driftCalc.determineTier(driftedScore, currentTier);

    // Store state
    const state: EngineState = {
      timestamp: telemetry.timestamp,
      rawScore: Math.round(rawScore * 100) / 100,
      driftedScore: Math.round(driftedScore * 100) / 100,
      tier: currentTier,
      hypertrophyFactor: Math.round(muscleScore * 100) / 100,
      lastUpdateTime: telemetry.timestamp,
    };

    engineStates.push(state);

    // Format for display
    const timeStr = formatTimestamp(telemetry.timestamp);
    const rawStr = rawScore.toFixed(1).padStart(5);
    const driftStr = driftedScore.toFixed(1).padStart(6);
    const tierStr = currentTier.padEnd(10);
    const muscleStr = muscleScore.toFixed(1).padStart(6);

    // Color tier based on state (using Unicode symbols for terminal)
    let tierMarker = "◯";
    if (currentTier === "Shizuka") {
      tierMarker = "🔥"; // High activity
    } else if (currentTier === "Konton") {
      tierMarker = "⚡"; // Medium activity
    } else {
      tierMarker = "🌙"; // Recovery mode
    }

    // Log row
    console.log(
      `│ ${timeStr} │ ${rawStr}    │ ${driftStr}  │ ${tierMarker} ${tierStr} │ ${muscleStr}   │`
    );

    // Detect tier transitions and highlight them
    if (i > 0 && engineStates[i - 1].tier !== currentTier) {
      console.log("├─────────────────────────────────────────────────────────────┤");
      console.log(
        `│ ⚠ TIER TRANSITION: ${engineStates[i - 1].tier} → ${currentTier}${" ".repeat(
          37 - engineStates[i - 1].tier.length - currentTier.length
        )}│`
      );
      console.log("├─────────────────────────────────────────────────────────────┤");
    }
  }

  // Summary statistics
  console.log("└─────────────────────────────────────────────────────────────┘\n");
  console.log("╔════════════════════════════════════════════════════════════════╗");
  console.log("║                      SIMULATION SUMMARY                        ║");
  console.log("╚════════════════════════════════════════════════════════════════╝\n");

  const statesByTier = {
    Shizuka: engineStates.filter((s) => s.tier === "Shizuka"),
    Konton: engineStates.filter((s) => s.tier === "Konton"),
    Recovery: engineStates.filter((s) => s.tier === "Recovery"),
  };

  console.log(`Total Samples:              ${engineStates.length}`);
  console.log(`Simulation Duration:        14 days (336 hours)`);
  console.log(`Interval:                   6 hours\n`);

  console.log(`Tier Distribution:`);
  console.log(`  🔥 Shizuka (High):        ${statesByTier.Shizuka.length} samples (${(
    (statesByTier.Shizuka.length / engineStates.length) *
    100
  ).toFixed(1)}%)`);
  console.log(`  ⚡ Konton (Medium):        ${statesByTier.Konton.length} samples (${(
    (statesByTier.Konton.length / engineStates.length) *
    100
  ).toFixed(1)}%)`);
  console.log(`  🌙 Recovery (Low):        ${statesByTier.Recovery.length} samples (${(
    (statesByTier.Recovery.length / engineStates.length) *
    100
  ).toFixed(1)}%)\n`);

  // Score statistics
  const rawScores = engineStates.map((s) => s.rawScore);
  const driftedScores = engineStates.map((s) => s.driftedScore);

  const avgRaw = (rawScores.reduce((a, b) => a + b, 0) / rawScores.length).toFixed(1);
  const avgDrifted = (driftedScores.reduce((a, b) => a + b, 0) / driftedScores.length).toFixed(1);
  const minDrifted = Math.min(...driftedScores).toFixed(1);
  const maxDrifted = Math.max(...driftedScores).toFixed(1);

  console.log(`Score Statistics:`);
  console.log(`  Raw Score Avg:            ${avgRaw}`);
  console.log(`  Drifted Score Avg:        ${avgDrifted}`);
  console.log(`  Drifted Score Range:      ${minDrifted} - ${maxDrifted}\n`);

  // Tier transitions
  let transitionCount = 0;
  for (let i = 1; i < engineStates.length; i++) {
    if (engineStates[i].tier !== engineStates[i - 1].tier) {
      transitionCount++;
    }
  }

  console.log(`Tier Transitions:           ${transitionCount}`);
  console.log("\n✓ Simulation complete.\n");
}

// Execute simulator
runSimulator();
