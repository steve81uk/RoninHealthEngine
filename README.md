# RoninHealthEngine

A clean-architecture health-gamification dashboard engine designed for rapid Node.js/ts-node testing while being structured for easy migration to cross-platform frameworks (React Native, Capacitor, etc.).

## Project Structure

```
RoninHealthEngine/
├── package.json              # NPM configuration with TypeScript & ts-node
├── tsconfig.json             # Strict TypeScript configuration
├── dist/                     # Compiled JavaScript output
│   ├── engine/
│   ├── mock/
│   ├── types/
│   └── simulator.js
└── src/
    ├── types/
    │   └── telemetry.ts      # Unified telemetry & engine state types
    ├── engine/
    │   ├── drift.ts          # Time-Asymmetric Low-Pass Filter
    │   └── hypertrophy.ts    # First-order muscle decay & blendshape engine
    ├── mock/
    │   └── dataset.ts        # 14-day realistic tracking data
    └── simulator.ts          # Main execution script (6-hour interval loop)
```

## Architecture Overview

### Clean Architecture Layers

1. **Types Layer** (`src/types/telemetry.ts`)
   - Unified data contracts: `WearableTelemetry`, `EngineState`, `TierThresholds`
   - Framework-agnostic interfaces for cross-platform portability

2. **Engine Layer** (`src/engine/`)
   - **DriftCalculator**: Time-asymmetric filtering with dual-sided hysteresis
   - **HypertrophyEngine**: Exponential decay modeling for muscle attributes

3. **Data Layer** (`src/mock/`)
   - **MockDataset**: 14 days of realistic user tracking data (56 samples at 6-hour intervals)
   - **Score Calculation**: Raw score derivation from telemetry

4. **Simulation Layer** (`src/simulator.ts`)
   - Main execution loop demonstrating engine integration
   - Clean console output for testing and validation

### Key Algorithms

#### Time-Asymmetric Drift Filter (DriftCalculator)

**Purpose**: Smooth raw scores while responding quickly to improvements and slowly to degradation.

**Parameters**:
- Upward half-life: **6 hours** (fast response to gains)
- Downward half-life: **12 hours** (slow response to losses)
- Hysteresis: **88/82** (Shizuka), **62/58** (Konton)

**Mathematical Model**:
```
filtered(t) = raw(t) + (previous - raw(t)) * exp(-Δt / halfLife)
```

Where:
- `halfLife = 6h` when `raw(t) > previous` (ascending)
- `halfLife = 12h` when `raw(t) < previous` (descending)

**Tier States** (with hysteresis):
- 🔥 **Shizuka** (High): Score ≥ 88, stays until ≤ 82
- ⚡ **Konton** (Medium): Score 62-88, gateway between Shizuka and Recovery
- 🌙 **Recovery** (Low): Score < 62, bounces back at ≥ 62

#### Hypertrophy Engine (Muscle Decay Model)

**Purpose**: Prevent instantaneous score deflation during training data gaps using exponential decay.

**Blendshape Attributes**:
- `muscleStrength`: 0-100 (primary fitness indicator)
- `endurance`: 0-100 (aerobic capacity)
- `recovery`: 0-100 (muscle recovery status)
- `fatigue`: 0-100 (accumulated fatigue)

**Decay Model**:
```
attribute(t) = neutral + (current - neutral) * exp(-Δt / halfLife)
```
- Half-life: **14 days** (prevents rapid collapse during data gaps)
- Neutral point: **50** (baseline state)

**Activity Integration**:
- High activity (+) increases strength/endurance but increases fatigue
- Sleep data (-) improves recovery and reduces fatigue

## Running the Simulator

### Development Mode (with ts-node)
```bash
npm start
# or
npm run dev
```

### Production Build
```bash
npm run build
node dist/simulator.js
```

### Expected Output

The simulator processes 56 data points (14 days × 4 readings per day):

```
╔════════════════════════════════════════════════════════════════╗
║  RONIN HEALTH GAMIFICATION ENGINE - 14-DAY SIMULATION        ║
║  6-Hour Interval Loop | Asymmetric Drift + Hypertrophy      ║
╚════════════════════════════════════════════════════════════════╝

[Table showing: Timestamp | Raw Score | Drifted Score | Tier | Muscle Factor]
[Tier transitions highlighted with ⚠ markers]

Simulation Summary:
- Tier Distribution (Shizuka/Konton/Recovery %)
- Score Statistics (average, range)
- Number of tier transitions
```

## Extending to Cross-Platform Frameworks

### For React Native / Capacitor

1. **Keep Engine Layer Untouched**
   - `src/engine/*` remains pure business logic
   - No React/UI dependencies

2. **Create UI Adapters**
   - Replace `simulator.ts` with UI component
   - Map `EngineState` to component props
   - Implement tier visualization (colors, animations)

3. **Data Integration**
   - Connect `telemetry.ts` contracts to native health APIs:
     - iOS: `HealthKit`
     - Android: `Google Fit`
   - Mock data persists unchanged for testing

4. **Example Structure**
   ```
   src/
   ├── engine/          # Shared logic (unchanged)
   ├── types/           # Shared contracts (unchanged)
   ├── mock/            # Testing data (unchanged)
   ├── adapters/        # Platform-specific wrappers (NEW)
   │   ├── healthkit.ts
   │   └── google-fit.ts
   └── ui/              # Framework components (NEW)
       ├── dashboard.tsx
       ├── tier-display.tsx
       └── score-chart.tsx
   ```

## Testing & Validation

**Current Test Data**:
- 14 consecutive days of realistic wearable data
- Progression: High activity (Shizuka) → Stress accumulation (Konton) → Recovery phase
- Demonstrates tier transitions and asymmetric filtering behavior

**Generate Custom Datasets**:
Edit `src/mock/dataset.ts`:
- Adjust step counts, heart rates, sleep hours
- Modify date ranges for different simulation periods
- Add noise patterns for stress or illness scenarios

## Type Safety

All TypeScript files are compiled with **strict mode**:
```
"strict": true,
"noImplicitAny": true,
"strictNullChecks": true,
"noUnusedLocals": true,
"noUnusedParameters": true,
```

## Performance Characteristics

- **Compilation**: ~2 seconds (tsc)
- **Execution**: <1 second (simulator with 56 data points)
- **Memory**: < 10MB (typical run)
- **Scalability**: Linear O(n) with data points, suitable for real-time mobile

## Next Steps

1. ✓ Run simulator: `npm start`
2. ✓ Review console output and tier transitions
3. Modify mock data in `src/mock/dataset.ts` for custom scenarios
4. Extend `HypertrophyEngine` for additional muscle metrics
5. Port `src/engine/` and `src/types/` to target framework
