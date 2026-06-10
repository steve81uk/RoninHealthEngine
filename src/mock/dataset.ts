/**
 * mock/dataset.ts
 * 14 days of realistic user tracking data
 * Progression: Shizuka (high) -> Konton (medium) -> Recovery (low)
 * Sampled at 6-hour intervals
 */

import { WearableTelemetry } from "../types/telemetry";

// Base date: January 1, 2026, 00:00 UTC
const BASE_DATE = new Date("2026-01-01T00:00:00Z").getTime();

// 6-hour interval in milliseconds
const INTERVAL = 6 * 60 * 60 * 1000;

/**
 * Generate 14 days of mock telemetry data
 * Returns array of 56 data points (14 days * 4 readings per day)
 */
export function generateMockDataset(): WearableTelemetry[] {
  const data: WearableTelemetry[] = [];

  // Days 1-3: Shizuka phase (high activity, full recovery)
  for (let i = 0; i < 12; i++) {
    data.push({
      timestamp: BASE_DATE + i * INTERVAL,
      steps: 12000 + Math.random() * 3000,
      heartRate: 65 + Math.random() * 15,
      caloriesBurned: 450 + Math.random() * 150,
      activeMinutes: 45 + Math.random() * 15,
      sleepHours: 7.5 + Math.random() * 1,
      stressLevel: 35 + Math.random() * 15,
      hydrationLiter: 2.5 + Math.random() * 0.5,
    });
  }

  // Days 4-7: Transition to Konton (activity maintains, recovery decreases)
  for (let i = 12; i < 28; i++) {
    data.push({
      timestamp: BASE_DATE + i * INTERVAL,
      steps: 10500 + Math.random() * 2500,
      heartRate: 70 + Math.random() * 18,
      caloriesBurned: 400 + Math.random() * 180,
      activeMinutes: 40 + Math.random() * 18,
      sleepHours: 6.5 + Math.random() * 1.5, // Sleep degrading
      stressLevel: 50 + Math.random() * 20, // Stress increasing
      hydrationLiter: 2.2 + Math.random() * 0.6,
    });
  }

  // Days 8-11: Konton phase (medium activity, stress accumulation)
  for (let i = 28; i < 44; i++) {
    data.push({
      timestamp: BASE_DATE + i * INTERVAL,
      steps: 8500 + Math.random() * 2000,
      heartRate: 75 + Math.random() * 20,
      caloriesBurned: 350 + Math.random() * 150,
      activeMinutes: 35 + Math.random() * 15,
      sleepHours: 5.5 + Math.random() * 1.5, // Poor sleep
      stressLevel: 65 + Math.random() * 20, // High stress
      hydrationLiter: 1.8 + Math.random() * 0.7,
    });
  }

  // Days 12-14: Recovery phase (reduced activity, rest-focused)
  for (let i = 44; i < 56; i++) {
    data.push({
      timestamp: BASE_DATE + i * INTERVAL,
      steps: 5000 + Math.random() * 2000,
      heartRate: 60 + Math.random() * 12,
      caloriesBurned: 250 + Math.random() * 100,
      activeMinutes: 20 + Math.random() * 10,
      sleepHours: 8 + Math.random() * 1, // Extended sleep recovery
      stressLevel: 30 + Math.random() * 15, // Recovering stress
      hydrationLiter: 2.8 + Math.random() * 0.4,
    });
  }

  return data;
}

/**
 * Calculate raw score from telemetry (0-100)
 * Composite of steps, heart rate stability, active minutes, and recovery
 */
export function calculateRawScore(telemetry: WearableTelemetry): number {
  // Normalize each metric to 0-100 range
  const stepsScore = Math.min(100, (telemetry.steps / 15000) * 100);
  const activeMinutesScore = Math.min(100, (telemetry.activeMinutes / 60) * 100);
  const sleepScore = Math.min(100, (telemetry.sleepHours / 8) * 100);
  const stressScore = Math.max(0, 100 - telemetry.stressLevel); // Inverse
  const hydrationScore = Math.min(100, (telemetry.hydrationLiter / 3) * 100);

  // Weighted composite
  const rawScore =
    stepsScore * 0.25 +
    activeMinutesScore * 0.25 +
    sleepScore * 0.25 +
    stressScore * 0.15 +
    hydrationScore * 0.1;

  return Math.round(rawScore * 100) / 100; // Round to 2 decimals
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toISOString().replace("T", " ").substring(0, 16);
}
