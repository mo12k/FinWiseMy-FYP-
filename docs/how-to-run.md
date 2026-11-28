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

### Why a short drive letter is needed
The repo path is long. React Native's C++ build step creates file paths longer than Windows'
260-character limit, so `npm run mobile:android` fails with *"Filename longer than 260 characters"*.
The easiest fix is to give the repo a short drive letter with `subst`. Nothing is moved, and you
can undo it with `subst F: /D`.

### One-time setup
1. **Phone:** Settings → About phone → tap *Build number* 7 times. Then Settings → Developer options → turn on **USB debugging**. Plug the phone in by USB and tap **Allow** on the phone.
   **or Emulator:** Android Studio → **Device Manager** → **Create device** (e.g. Pixel 7, Android 15) → ▶ Start.
2. Delete the old build cache, which still holds the long paths (it is rebuilt automatically):
   ```powershell
   Remove-Item -Recurse -Force C:\Users\Acer\Documents\GitHub\FinWiseMy-Final-Year-Project-\apps\mobile\android\app\.cxx -ErrorAction SilentlyContinue
   ```

### Every time (run these lines in EACH new PowerShell window)
```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
subst F: "C:\Users\Acer\Documents\GitHub\FinWiseMy-Final-Year-Project-"   # "Drive already SUBSTed" is fine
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
| "Filename longer than 260 characters" | You ran it from `C:\Users\...`. Use `cd F:\` (see above) and delete the `.cxx` folder |

---

## 3. Checks
```powershell
npm.cmd run check
```
