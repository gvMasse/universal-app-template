# Mobile release

How the app goes from a commit to TestFlight, Google Play testing and the stores. Nothing here is
set up in a fresh copy of the template: link an EAS project first (`bunx eas-cli@latest init` in
`apps/mobile`), then follow the Apple and Google steps.

## The path

```
push to main ──▶ CI (ci.yml): format, lint, types, unit, API and web e2e
                    │
manual run or tag ──▶ Mobile release (mobile-release.yml): mobile checks, then
                    │   eas build --profile <staging|production> --auto-submit
                    ▼
                 EAS Build: native build in the cloud, signed with credentials stored on EAS
                    │
                    ▼
                 EAS Submit
                    ├─ staging    ─▶ TestFlight (iOS)        + Play "internal testing" (Android)
                    └─ production ─▶ App Store Connect build + Play "production" track, as a draft
```

| Profile      | Who gets it                             | API                               | How to start                                  |
| ------------ | --------------------------------------- | --------------------------------- | --------------------------------------------- |
| `preview`    | Developers (iOS simulator, Android APK) | Local (`localhost` / `10.0.2.2`)  | `bunx eas-cli@latest build --profile preview` |
| `staging`    | Testers through TestFlight and Play     | `https://staging.app.example.com` | Actions → Mobile release → Run, `staging`     |
| `production` | Store users, after a manual release     | `https://app.example.com`         | Push a tag such as `mobile-v1.2.0`            |

Production never goes live on its own: the Play build lands as a draft, and the App Store build
waits until someone submits it for review in App Store Connect.

## One-time setup

### Expo / EAS

- `bunx eas-cli@latest init` writes `owner` and `extra.eas.projectId` into `apps/mobile/app.json`.
- EAS keeps the Android upload keystore it generated on the first build. Never delete it: Play
  ties the app to it.
- For CI, create an access token (expo.dev → Account settings → Access tokens), preferably for a
  robot user with access to this project only, and add it as the `EXPO_TOKEN` repository secret.
  Until that secret exists, the release workflow only prints a notice.
- Values the app reads at build time that are not secret enough for git go in EAS environments,
  not in `eas.json`:

  ```bash
  bunx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_SOME_KEY --value <value> --visibility plaintext
  ```

  `staging` builds read the `preview` environment, `production` builds the `production` one.

### Apple

1. Join the Apple Developer Program (99 USD a year). Simulator builds do not need it; anything that
   runs on a real iPhone does.
2. In App Store Connect, create the app with the bundle id `com.example.app`. Note its Apple ID
   (a number): it is the `ascAppId`.
3. Create an App Store Connect API key (Users and Access → Integrations, role App Manager) and
   download the `.p8` file once.
4. Run `bunx eas-cli@latest credentials`, choose iOS, and add the API key. EAS then creates and
   renews the distribution certificate and the provisioning profile without asking for an Apple password or 2FA code.
5. Add `"ios": { "ascAppId": "<number>" }` to both `submit.staging` and `submit.production` in
   `apps/mobile/eas.json`.
6. In TestFlight, create an internal testers group (up to 100 people from the team, no review). An
   external group needs a short beta review the first time.

### Google

1. Create a Play Console developer account (25 USD once). A new personal account must run a closed
   test with at least 12 testers for 14 days before it can publish to production.
2. Create the app with the package `com.example.app` and keep Play App Signing on. The EAS keystore
   becomes the upload key.
3. Upload the first build by hand: Google's API cannot create the first release. Build it with
   `bunx eas-cli@latest build --profile staging --platform android` and upload the `.aab` to
   internal testing.
4. In Google Cloud, create a service account, give it access to the app in Play Console (Users and
   permissions, release rights), create a JSON key, and add it with `bunx eas-cli@latest credentials`
   (Android → Google Service Account). EAS Submit then uploads every later build.

## Day to day

- **Test build:** GitHub → Actions → Mobile release → Run workflow, profile `staging`. Testers get it
  in TestFlight and in Play internal testing, usually within the hour.
- **Store release:** merge the `chore(repo): release mobile X.Y.Z` pull request (see "Releases"
  in the README). It sets the version, tags `mobile-vX.Y.Z` and starts the production build. Then
  promote the Play draft (a staged rollout, for example 10 % first), and submit the iOS build
  for review in App Store Connect.

- **Version numbers:** `version` is the one users see and comes from the commits: `feat` raises
  the minor, `fix` the patch. Build numbers live on EAS
  (`appVersionSource: remote`) and go up by one on every `staging` and `production` build.
- **Forced updates:** raise `MIN_APP_VERSION` on the API once the new version is live in both
  stores. Older apps then show the update screen.

JavaScript-only fixes could skip the stores with EAS Update. It needs the `expo-updates` package
(not installed) and one channel per profile.

## Before the first public release

- A privacy policy URL.
- Apple App Privacy and Google Data safety forms. They must list:
  - the account data (e-mail, name);
  - whatever your features store (the example stores item titles).
- Account deletion inside the app, which both stores require: done (Profile → Delete my account).
- A real sender domain for verification e-mails (SPF, DKIM and DMARC records at the mail provider).
- Screenshots for each store, the age rating questionnaire, and a test account for the reviewers
  (Apple asks for one when sign-in is needed).

## Costs

| Item                    | Cost                                                     |
| ----------------------- | -------------------------------------------------------- |
| EAS free plan           | 0; a monthly build quota, slower queue, no surprise bill |
| Apple Developer Program | 99 USD a year                                            |
| Google Play Console     | 25 USD once                                              |
| EAS Submit              | Included                                                 |
