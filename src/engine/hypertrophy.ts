/**
 * engine/hypertrophy.ts
 * First-order muscle decay & blendshape engine
 * 
 * Uses exponential decay with 14-day half-life to handle gaps
 * in user tracking data gracefully, preventing instant score deflation.
 */

export interface BlendshapeState {
  muscleStrength: number; // 0-100
  endurance: number; // 0-100
  recovery: number; // 0-100
  fatigue: number; // 0-100
}

export class HypertrophyEngine {
  // 14-day half-life in milliseconds
  private readonly MUSCLE_HALF_LIFE = 14 * 24 * 60 * 60 * 1000;

  private muscleState: BlendshapeState = {
    muscleStrength: 50,
    endurance: 50,
    recovery: 50,
    fatigue: 50,
  };

  private lastUpdateTime: number = 0;

  constructor(initialState?: Partial<BlendshapeState>, timestamp: number = 0) {
    if (initialState) {
      this.muscleState = { ...this.muscleState, ...initialState };
    }
    this.lastUpdateTime = timestamp;
  }

  /**
   * Apply exponential decay to muscle attributes based on time gap
   * This prevents instant deflation when tracking data has gaps
   * @param timestamp Current timestamp in milliseconds
   * @returns Updated blendshape state
   */
  public decay(timestamp: number): BlendshapeState {
    if (this.lastUpdateTime === 0) {
      this.lastUpdateTime = timestamp;
      return this.muscleState;
    }

    const timeDelta = Math.max(0, timestamp - this.lastUpdateTime);

    // Exponential decay with a true half-life: the distance from neutral halves every MUSCLE_HALF_LIFE
    const decayFactor = Math.exp((-Math.LN2 * timeDelta) / this.MUSCLE_HALF_LIFE);

    // Apply decay to all attributes, converging toward neutral (50)
    const neutral = 50;
    this.muscleState.muscleStrength =
      neutral + (this.muscleState.muscleStrength - neutral) * decayFactor;
    this.muscleState.endurance =
      neutral + (this.muscleState.endurance - neutral) * decayFactor;
    this.muscleState.recovery =
      neutral + (this.muscleState.recovery - neutral) * decayFactor;
    this.muscleState.fatigue =
      neutral + (this.muscleState.fatigue - neutral) * decayFactor;

    this.lastUpdateTime = timestamp;
    return this.muscleState;
  }

  /**
   * Update muscle state based on activity input
   * @param activityLevel 0-100 representing workout intensity
   * @param timestamp Current timestamp
   * @returns Updated blendshape state
   */
  public updateActivity(activityLevel: number, timestamp: number): BlendshapeState {
    // First apply decay for time gap
    this.decay(timestamp);

    // Clamp activity level
    const clamped = Math.max(0, Math.min(100, activityLevel));

    // Apply activity changes:
    // High activity increases strength and endurance but increases fatigue
    this.muscleState.muscleStrength = Math.min(
      100,
      this.muscleState.muscleStrength + clamped * 0.02
    );
    this.muscleState.endurance = Math.min(
      100,
      this.muscleState.endurance + clamped * 0.015
    );
    this.muscleState.fatigue = Math.min(
      100,
      this.muscleState.fatigue + clamped * 0.03
    );

    // Recovery decreases with high activity
    this.muscleState.recovery = Math.max(
      0,
      this.muscleState.recovery - clamped * 0.01
    );

    this.lastUpdateTime = timestamp;
    return this.muscleState;
  }

  /**
   * Apply recovery boost (e.g., from sleep data)
   * @param sleepHours Hours of sleep
   * @param timestamp Current timestamp
   * @returns Updated blendshape state
   */
  public applySleep(sleepHours: number, timestamp: number): BlendshapeState {
    this.decay(timestamp);

    // Sleep improves recovery and reduces fatigue
    const sleepFactor = Math.min(sleepHours / 8, 1); // 8 hours is optimal
    this.muscleState.recovery = Math.min(
      100,
      this.muscleState.recovery + sleepFactor * 15
    );
    this.muscleState.fatigue = Math.max(
      0,
      this.muscleState.fatigue - sleepFactor * 20
    );

    this.lastUpdateTime = timestamp;
    return this.muscleState;
  }

  /**
   * Get current blendshape state
   */
  public getState(): BlendshapeState {
    return { ...this.muscleState };
  }

  /**
   * Calculate composite score from blendshape state (0-100)
   */
  public calculateCompositeScore(): number {
    const weights = {
      muscleStrength: 0.35,
      endurance: 0.3,
      recovery: 0.25,
      fatigue: -0.1, // Negative weight; fatigue reduces score
    };

    const score =
      this.muscleState.muscleStrength * weights.muscleStrength +
      this.muscleState.endurance * weights.endurance +
      this.muscleState.recovery * weights.recovery +
      this.muscleState.fatigue * weights.fatigue;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Reset engine state
   */
  public reset(
    initialState?: Partial<BlendshapeState>,
    timestamp: number = 0
  ): void {
    this.muscleState = {
      muscleStrength: 50,
      endurance: 50,
      recovery: 50,
      fatigue: 50,
      ...initialState,
    };
    this.lastUpdateTime = timestamp;
  }
}
