# Sovereign Architect — Complete Stitch UI/UX Bundle

This repository now contains the Stitch migration implementation across the exact target paths in `apps/web`.

## Files created from the bundle

1. `apps/web/tailwind.config.ts`
2. `apps/web/src/styles/globals.css`
3. `apps/web/src/config/lensCopy.ts`
4. `apps/web/src/components/BottomNav.tsx`
5. `apps/web/src/pages/TodayDailyField.tsx`
6. `apps/web/src/pages/AlchemyCoach.tsx`
7. `apps/web/src/pages/SignatureRitualPlayer.tsx`
8. `apps/web/src/pages/ToroidalSanctuary.tsx`
9. `apps/web/src/pages/PrivacyMemoryVault.tsx`
10. `apps/web/src/main.tsx` (route integration)

## Notes

- The bundle was integrated into the existing Router-based app shell rather than replacing the entire app runtime.
- Existing non-core routes remain available.
- The new core flow is: `/today` → `/coach` → `/ritual` plus `/sanctuary` and `/privacy-memory`, with shared bottom navigation.
