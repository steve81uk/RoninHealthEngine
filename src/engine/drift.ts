/**
 * engine/drift.ts
 * Time-Asymmetric Low-Pass Filter (Asymmetric Linear Drift Calculator)
 * 
 * Implements dual-decay filtering:
 * - Fast upward response at 6-hour resolution
 * - Slow downward decay at 12-hour resolution
 * - Hysteresis to prevent tier oscillation
 */

import { TierThresholds, DEFAULT_TIER_THRESHOLDS } from "../types/telemetry";

export class DriftCalculator {
  private lastDriftedScore: number = 50;
  private lastUpdateTime: number = 0;
  private thresholds: TierThresholds;

  // Time constants in milliseconds
  private readonly UPWARD_HALF_LIFE = 6 * 60 * 60 * 1000; // 6 hours
  private readonly DOWNWARD_HALF_LIFE = 12 * 60 * 60 * 1000; // 12 hours

  constructor(
    initialScore: number = 50,
    thresholds: TierThresholds = DEFAULT_TIER_THRESHOLDS
  ) {
    this.lastDriftedScore = initialScore;
    this.thresholds = thresholds;
  }

  /**
   * Calculate drifted score using asymmetric low-pass filter
   * @param rawScore Current raw score (0-100)
   * @param timestamp Current timestamp in milliseconds
   * @returns Drifted score after filtering
   */
  public updateDrift(rawScore: number, timestamp: number): number {
    // Initialize on first call
    if (this.lastUpdateTime === 0) {
      this.lastUpdateTime = timestamp;
      this.lastDriftedScore = rawScore;
      return rawScore;
    }

    // Calculate time delta in milliseconds
    const timeDelta = Math.max(0, timestamp - this.lastUpdateTime);

    // Determine if we're moving up or down
    const isMovingUp = rawScore > this.lastDriftedScore;

    // Select appropriate half-life based on direction
    const halfLife = isMovingUp
      ? this.UPWARD_HALF_LIFE
      : this.DOWNWARD_HALF_LIFE;

    // Exponential decay filter using the formula:
    // filtered = current + (previous - current) * exp(-timeDelta / halfLife)
    const decayFactor = Math.exp(-timeDelta / halfLife);
    const newDriftedScore =
      rawScore + (this.lastDriftedScore - rawScore) * decayFactor;

    // Update state
    this.lastDriftedScore = newDriftedScore;
    this.lastUpdateTime = timestamp;

    return newDriftedScore;
  }

  /**
   * Determine tier based on drifted score with hysteresis
   * @param driftedScore Current drifted score
   * @param currentTier Current tier for hysteresis comparison
   * @returns Tier: "Shizuka", "Konton", or "Recovery"
   */
  public determineTier(
    driftedScore: number,
    currentTier: "Shizuka" | "Konton" | "Recovery"
  ): "Shizuka" | "Konton" | "Recovery" {
    // Hysteresis: upper threshold for transitioning IN, lower for transitioning OUT
    switch (currentTier) {
      case "Shizuka":
        // Stay in Shizuka until dropping below lower threshold
        if (driftedScore < this.thresholds.shizukaLower) {
          return "Konton";
        }
        return "Shizuka";

      case "Konton":
        // From Konton: can go up to Shizuka or down to Recovery
        if (driftedScore >= this.thresholds.shizukaUpper) {
          return "Shizuka";
        }
        if (driftedScore < this.thresholds.kontonLower) {
          return "Recovery";
        }
        return "Konton";

      case "Recovery":
        // Stay in Recovery until reaching upper Konton threshold
        if (driftedScore >= this.thresholds.kontonUpper) {
          return "Konton";
        }
        return "Recovery";
    }
  }

  /**
   * Get current state
   */
  public getLastDriftedScore(): number {
    return this.lastDriftedScore;
  }

  /**
   * Reset calculator state
   */
  public reset(initialScore: number = 50, timestamp: number = 0): void {
    this.lastDriftedScore = initialScore;
    this.lastUpdateTime = timestamp;
  }
}
