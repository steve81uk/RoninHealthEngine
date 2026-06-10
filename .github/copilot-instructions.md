# RoninHealthEngine - Copilot Instructions

## Project Overview
Health-gamification dashboard engine with clean architecture designed for rapid Node.js/ts-node development and cross-platform migration (React Native, Capacitor).

## Key Design Principles
- **Clean Architecture**: Separation of concerns (types → engine → simulator)
- **Framework Agnostic**: Core engine has zero UI/platform dependencies
- **Cross-Platform Ready**: Easy migration to mobile frameworks
- **Strict TypeScript**: Full type safety with zero implicit any

## Architecture Summary

### Core Engines
- **DriftCalculator**: Time-asymmetric low-pass filter with:
  - 6-hour upward resolution (fast response to gains)
  - 12-hour downward decay (slow response to losses)
  - Hysteresis thresholds: 88/82 (Shizuka), 62/58 (Konton)
  
- **HypertrophyEngine**: Exponential decay with 14-day half-life
  - Prevents instant muscle deflation during data gaps
  - Tracks: strength, endurance, recovery, fatigue

### Tier States
- 🔥 **Shizuka**: High performance (score ≥ 88)
- ⚡ **Konton**: Medium performance (score 62-88)
- 🌙 **Recovery**: Rest mode (score < 62)

## Development Commands

```bash
npm install          # Install dependencies
npm run build        # Compile TypeScript → dist/
npm start            # Run simulator with ts-node
npm run dev          # Same as npm start
```

## File Organization

```
src/
├── types/telemetry.ts       # Data contracts (WearableTelemetry, EngineState)
├── engine/drift.ts          # Asymmetric filter implementation
├── engine/hypertrophy.ts    # Muscle decay engine
├── mock/dataset.ts          # 14-day test data + scoring
└── simulator.ts             # Main loop (6-hour intervals)
```

## Extension Points

### Adding Custom Metrics
1. Extend `BlendshapeState` in `hypertrophy.ts`
2. Add decay/update logic in `HypertrophyEngine`
3. Update `calculateCompositeScore()` weightings

### Porting to Mobile
1. Keep `src/engine/` and `src/types/` unchanged
2. Create framework-specific adapters in `src/adapters/`
3. Wire native health APIs (HealthKit/Google Fit) to `WearableTelemetry` contracts
4. Use `EngineState` for UI rendering

### Custom Tier Thresholds
- Modify `DEFAULT_TIER_THRESHOLDS` in `types/telemetry.ts`
- Pass custom thresholds to `DriftCalculator` constructor

## Testing & Validation

**Current Dataset**: 14 days realistic wearable data (56 samples @ 6-hour intervals)
- Demonstrates Shizuka → Konton transition
- Shows asymmetric drift filter behavior
- Includes hypertrophy tracking through full cycle

**To modify scenarios**:
- Edit `generateMockDataset()` in `mock/dataset.ts`
- Adjust daily step counts, sleep hours, stress levels
- Run `npm start` to see new simulation output

## Performance Notes
- Compilation: ~2s (strict TypeScript)
- Execution: <1s (56 data points)
- Memory: <10MB
- Scalability: O(n) - suitable for real-time mobile

## Code Quality
- ✓ Strict TypeScript (`strict: true`, `noImplicitAny`, etc.)
- ✓ ES2020 target with declaration files
- ✓ Source maps enabled for debugging
- ✓ No external dependencies (types-only on @types/node)

## Troubleshooting

**Compilation fails**: Run `npm install` to ensure dependencies are installed
**Types error**: Check `tsconfig.json` has `strict: true`
**Output not showing transitions**: Verify mock data in `dataset.ts` creates variance in raw scores
