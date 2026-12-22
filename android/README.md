# GreenCorridor AI for Android · 1.7

Install dist/Android/GreenCorridor-AI.apk on an Android 8 or later test phone with a current Android System WebView. This is a self-signed classroom build. The signing identity matches version 1.0. Do not override device security policies if the device rejects installation.

## Live OpenStreetMap

Open Live OSM map from the signed-in home screen. My location requests foreground location for the production Vercel origin. On the first Android prompt, allow while using the app, then tap My location again. Approximate location is supported. The first request is declined while Android asks for permission. No background location permission is requested. A driver can independently enable sharing in Account during an accepted or corridor trip. Command and admin can follow a fresh trip fix. Hiding the app stops sharing. A connected device and internet are required.

## Credential-only startup

Upload the latest dist/online folder to the existing Vercel project before installing the APK update. The launcher opens https://greencorridor-ai.vercel.app/#app-login in the WebView. Only email, password and Sign in are offered on launch. Account creation remains on the public website. Use the same Supabase account. Sign out to return to the credential form.

This version needs internet access. The legacy offline and USB menus no longer appear at launch. Historical local data is not migrated to Supabase. Do not uninstall the existing app if you want to retain that data. The legacy scripts remain as test fixtures and are not loaded at startup.

## Build and validation

The source requires Python 3, Node 24 and a JDK with Java and keytool. Set JAVA_HOME or put both commands on PATH. Run python -B android/build.py then node android/verify.mjs from the root. The builder uses backend/catalog.mjs, backend/network.mjs and portal/icon-192.png. It generates a new private signing identity only if none exists. Keep android/.private secure and out of submissions. A new identity cannot update the supplied APK in place.

The local SDK-free builder emits binary XML, resources and the fixed Activity using android/resources.py and android/dex.py with android/launcher.mjs. MainActivity.java documents the equivalent Android source. Editing Java alone does not change the generated DEX. JDK cryptography produces the v2 signature. The separate Node checker validates the package digest, signature, alignment, DEX header, assets, both connection URLs and the offline exercise under a simulated DOM. The shared-session regression uses real server handlers with simulated transport and DOM.

No Android emulator, connected device, Android package verifier or Play Console was available. Confirm installation, sign-in, navigation, touch controls, rotation and persistence on a real device before presenting. The APK is not a Play Store release.

- [APK signing format](https://source.android.com/docs/security/features/apksigning/v2)
- [Android DEX format](https://source.android.com/docs/core/runtime/dex-format)
- [Android network security configuration](https://developer.android.com/privacy-and-security/security-config)
