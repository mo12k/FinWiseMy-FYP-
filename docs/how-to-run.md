# How to run FinWiseMY (Windows, PowerShell)

The account screens run on **placeholder data** for now: no Supabase or backend is needed.
Test logins and trigger values are in `docs/test-checklist-account.md`.

---

## 1. Admin portal (browser)

```powershell
cd C:\Users\Acer\Documents\GitHub\FinWiseMy-Final-Year-Project-
npm.cmd run admin:dev
```
Open **http://localhost:3000/admin/login** and log in with the placeholder administrator in `docs/test-checklist-account.md`.
Stop the server with `Ctrl + C`.

---

## 2. Mobile app (Android phone or emulator)

### Windows path-length handling
Gradle automatically creates `apps/mobile/android/.gradle` as a project-local incremental-build cache. It is expected and is not the source of the 260-character error. The Windows launcher and Gradle wrapper use `%USERPROFILE%\.gradle` for dependency transforms. The launcher reads the Android SDK path from `local.properties` and adds `adb` and the emulator tools to `PATH`. React Native CMake intermediates use `%TEMP%\FinWiseMYMobile-cmake` to keep generated object paths shorter. If you built before these settings were added, clear the stale native caches once:

```powershell
Remove-Item -Recurse -Force .\apps\mobile\node_modules\react-native-screens\android\.cxx -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:TEMP\FinWiseMYMobile-cmake" -ErrorAction SilentlyContinue
```

### One-time setup
1. **Phone:** enable **USB debugging**, connect by USB, and accept the prompt on the phone. **Or emulator:** start one from Android Studio Device Manager.
2. Ensure JDK 17 and Android SDK are installed.

### Every time (run these lines in EACH new PowerShell window)
```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
cd D:\GitHub\FinWiseMy-FYP-
```
If Windows still reports a path-length error, map the repository to an unused drive letter, then run from that drive:

```powershell
subst F: D:\GitHub\FinWiseMy-FYP-
cd F:\
```

**Window 1: Metro (the JavaScript server):**
```powershell
npm.cmd run mobile:start
```

**Window 2: build and install the app** (the first build takes several minutes):
```powershell
adb devices                 # your phone/emulator must be listed as "device"
npm.cmd run mobile:android
```
The app opens on the **Welcome** screen. Tap **Sign In**, or **Create Account**.

**Reload after code changes:** press `r` in the Metro window, or shake the phone → *Reload*.
**After adding a native library** (e.g. the icon library added in this step), run `npm.cmd run mobile:android` again.

### If something goes wrong
| Problem | Fix |
|---|---|
| `adb` not recognised | Run the four "Every time" lines in that window |
| `adb devices` shows `unauthorized` | Unlock the phone and accept the USB debugging prompt |
| Red screen "Unable to load script" | Window 1 (Metro) must be running. Then run `adb reverse tcp:8081 tcp:8081` and reload |
| "Filename longer than 260 characters" | Clear the old `apps/mobile/android/app/.cxx` cache. If it persists, use the short `subst` path above. |

---

## 3. Checks
```powershell
npm.cmd run check
```
