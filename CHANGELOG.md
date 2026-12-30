# isotropic-timeout-cancel Changelog

## 0.1.2 - 2026-12-29

### Fixed

**A `timeout` with weeks, months, or years threw a `RangeError`.** The length of a month depends on when it starts, and there was no start. These units start today now. A day is always 24 hours.

**A `timeout` over 24.8 days elapsed immediately.** This is the limit of `setTimeout`. Any timeout works now. The fix comes from `isotropic-later` `~0.16.0`.

### Changed

- Fixed the license link in the README. It pointed to a file that doesn't exist.
- Recommends `node ^26.15.1` / `npm ^11.21.3`.

### Internal

- The `lint` script includes `package.json`.

## 0.1.1 - 2026-08-23

### Changed

- Recommends `node ^26.7.0` / `npm ^11.19.0`.
- `repository` now uses npm's preferred object form with explicit `type` and `url` properties rather than the `github:` shorthand. This is package metadata only.

No runtime behavior changed in this release.

## 0.1.0 - 2026-07-15

Initial release. A subclass of `isotropic-cancel` that adds a built-in time limit.

### What it does

It does everything `isotropic-cancel` does: reasons, abort signals, silent cancellation, standardized errors, `using` support. It adds a `timeout` option that cancels the task automatically when the limit elapses.

### Features

- **Automatic timeout cancellation.** When `timeout` is a finite value, an internal `isotropic-later` timer cancels the instance with a standardized `TimeoutError` whose `details` include the `duration` and whose message is built from the configurable `subject`.
- **`Temporal.Duration` support.** `timeout` accepts either a number of milliseconds or a `Temporal.Duration`.
- **Event loop control.** `ref()`, `unref()`, and `hasRef()` pass through to the internal timer, so a pending timeout need not hold the process open.
- **Automatic timer cleanup.** The timer is cleared whenever the instance settles, through either cancellation or completion, so no timer outlives the task.
- Ships as native ES modules. There is no CommonJS entry point.
- Recommends `node ^26.5.0` / `npm ^11.17.0`. Uses the global `Temporal` object, so it may not work with older engines without a polyfill.
- When a `timeout` isn't provided or a non-finite value, no timer is started. This makes the instance behave exactly like a plain `isotropic-cancel`.

### Dependencies

`isotropic-cancel`, `isotropic-error`, `isotropic-later`, `isotropic-make`.
