# Mission Sky Android App

This is the Android application shell for the existing Mission Sky website. It does not create a second frontend or backend: the app opens the same production Mission Sky experience and uses the same APIs and PostgreSQL-backed services.

## Current implementation

- Android application ID: `com.missionsky.app`
- Minimum Android version: API 24
- Target SDK: Android 16 / API 36
- Launches the owned Mission Sky domain using AndroidX Trusted Web Activity.
- Uses a Custom Tab fallback until Digital Asset Links domain verification is configured.
- Debug APK is built by the GitHub Actions workflow `.github/workflows/android-app-build.yml`.

## Important release requirements

1. Create the Mission Sky app in Google Play Console and confirm the final package ID.
2. Generate and securely retain the upload signing key. Never commit keystores or passwords.
3. Obtain the Play App Signing SHA-256 fingerprint and publish the matching `/.well-known/assetlinks.json` on the verified production domain.
4. Build and test a signed Android App Bundle (AAB), including sign-in, navigation, back handling, external links, uploads, and offline/error states.
5. Complete the Play listing, privacy policy, Data safety form, content rating, app access instructions, screenshots, and any required testing track before public release.

The first workflow intentionally creates a **debug APK only**. It is for technical verification, not Play Store submission. A release AAB must be signed with the protected upload key.

## Build locally

Requires JDK 17, Android SDK Platform 36, Build Tools 36.0.0, and Gradle 8.13:

```bash
cd android-app
gradle :app:assembleDebug
```

The debug APK is generated at `app/build/outputs/apk/debug/app-debug.apk`.
