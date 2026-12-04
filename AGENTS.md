# Project rules

- Recovery paths (boot guard in `index.html`, `GlobalErrorBoundary`, cache-clear buttons) may clear Cache Storage and unregister the service worker but must never remove login keys from localStorage. Why: users must stay signed in after an update or a crash.
- The boot guard must not wipe caches while the device is offline. Why: the cached app shell is what makes offline clock in/out work.
- Rules that decide what the app allows or computes live as pure functions in `src/lib/` with a Vitest test beside them (`bunx vitest run`). Keep Vitest on a major that supports the project's Vite major. Why: components here are large and untestable in isolation.
- Correction requests (`attendance_correction_requests`) are never deleted; closing one sets it to rejected with an automatic reviewer note. Why: attendance data is append-only and the employee must see the outcome.
- Scheduled edge functions that send messages are publicly reachable, so each must be safe to call repeatedly (resend guard based on stored state) and return counts only. Why: no shared secret exists between pg_cron and the functions.
- Edge functions that only one function needs keep their code in that function's folder; cron schedules for them are created with data SQL, not migrations. Why: the URL and key are project-specific.
- Birthday visibility combines an app_settings master flag with existing per-area restrictions through a tested pure helper; missing flags preserve existing visibility. Why: rollout must not override site preferences or hide cards on older installations.

- Keep the pre-React recovery guard inline and dependency-free, signal readiness only after React commits, and test the actual guard with a VM harness; failed module imports must not disable recovery.
