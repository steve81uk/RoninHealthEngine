/**
 * types/telemetry.ts
 * Unified JSON payload schema for wearable data
 */

export interface WearableTelemetry {
  timestamp: number; // Unix timestamp in milliseconds
  steps: number;
  heartRate: number;
  caloriesBurned: number;
  activeMinutes: number;
  sleepHours: number;
  stressLevel: number; // 0-100
  hydrationLiter: number;
}

export interface EngineState {
  timestamp: number;
  rawScore: number;
  driftedScore: number;
  tier: "Shizuka" | "Konton" | "Recovery";
  hypertrophyFactor: number;
  lastUpdateTime: number;
}

export interface TierThresholds {
  shizukaUpper: number;
  shizukaLower: number;
  kontonUpper: number;
  kontonLower: number;
}

export const DEFAULT_TIER_THRESHOLDS: TierThresholds = {
  shizukaUpper: 88,
  shizukaLower: 82,
  kontonUpper: 62,
  kontonLower: 58,
};
