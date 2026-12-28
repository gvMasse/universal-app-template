# Mobile e2e (Maestro)

Flows drive the app inside Expo Go on an iOS simulator or an Android emulator.

## Setup

1. Install Java 17+ and the Maestro CLI.
2. Reset fake data: `bun run db:seed` (the items flow expects the demo user's seeded items).
3. Start the API (`bun run dev:web`) and Metro (`bun run dev:mobile`), and open the app once in
   Expo Go on the device so Expo Go is installed.
4. Android only: forward Metro and the API into the emulator.

```bash
adb reverse tcp:8081 tcp:8081 && adb reverse tcp:3000 tcp:3000
```

## Run

```bash
bun run --filter @app/mobile test:e2e          # iOS
bun run --filter @app/mobile test:e2e:android  # Android
```

The app id is passed as `APP_ID` because Expo Go uses `host.exp.Exponent` on iOS and
`host.exp.exponent` on Android.

`02-account.yaml` (tag `mail`) signs up, reads the code from Mailpit and deletes the account. It
needs Mailpit (`bun run db:up`) and the API started with `MAIL_PROVIDER=mailpit`. Skip it with
`--exclude-tags=mail`.

## When a flow is stuck: look for a popup

Maestro reports "element not found" when something covers the app, so look at the device before
touching the flow. A failed run also keeps a screenshot in `~/.maestro/tests`.

| Popup                                                                                              | Where          | What to do                                                                                                    |
| -------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| Expo Go developer menu or intro sheet, after an install or a cleared state                         | Mostly Android | `common/open.yaml` closes it                                                                                  |
| "Save Password?", after a sign-in or sign-up                                                       | iOS            | `common/dismiss-save-password.yaml` taps "Not Now". Maestro cannot see this sheet                             |
| "Use Strong Password?", over the keyboard                                                          | iOS            | `02-account.yaml` closes it                                                                                   |
| A dialog of the emulator itself or of the system ("isn't responding", a permission, a first start) | Emulator start | Accept it by hand, then cold boot (`emulator -avd <name> -no-snapshot`) and run again to see if it comes back |

Capture the screen with `adb exec-out screencap -p > screen.png` or
`xcrun simctl io booted screenshot screen.png`. A dialog drawn by the emulator's own window is not in
the capture: look at the window.
