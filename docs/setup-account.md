# A0 setup guide: Supabase + Google sign-in (do this yourself)

Takes about 30 minutes. **Never paste keys into the chat, and never commit `.env` / `env.ts`.**
Both are git-ignored. Supabase and Google sometimes rename menus. If a step doesn't match
what you see, tell Claude what is on your screen (not the key values).

---

## 1. Create the Supabase project
1. Go to https://supabase.com/dashboard → **New project**.
2. Name `finwisemy`, region **Southeast Asia (Singapore)**, free plan.
3. Set a strong **database password** and save it in your password manager. You need it in A2.
4. When it's ready, note the **Project ref**: the part of the project URL after `/project/`, e.g. `abcdefghijkl`.

## 2. Authentication settings (Supabase dashboard)
**Authentication → Sign In / Providers**
- **Confirm email: OFF** (UC-01: the user is logged in right after registering).
- Under **Email**:
  - **Email OTP Expiration = `900`** seconds (15 min). This is how long the reset link works, and it works only once (NFR-03).
  - **Minimum password length = `8`**.
  - **Password requirements = "Lowercase, uppercase letters, digits and symbols"** (NFR-01).

**Authentication → URL Configuration → Redirect URLs** → **Add URL**:
```
finwisemy://reset-password
```
After Supabase checks a reset link, it opens this address, which opens the app's Reset Password screen. If the address is missing from the list, Supabase sends the user to the Site URL instead and the reset fails.

**Custom SMTP (Gmail)**, under **Project Settings → Authentication → SMTP Settings** (on some dashboards: **Authentication → Emails → SMTP Settings**). Turn on **Enable custom SMTP**. Without it, Supabase only emails your organisation's team members, a few times an hour, and templates can't be edited.
- **Sender email:** the Gmail address. **Sender name:** `FinWiseMY`.
- **Host:** `smtp.gmail.com`. **Port:** `465`, or `587` if 465 doesn't work.
- **Username:** the Gmail address.
- **Password:** a Gmail **app password**. Create it at Google Account → Security → 2-Step Verification → App passwords; 2-Step Verification must be on. Type it **only** in this dashboard field, never in a file in this repo and never in the chat.
- Optional: **Authentication → Rate Limits** controls how many auth emails can be sent per hour. Gmail itself allows about 500 a day.

**Authentication → Emails → Templates → Reset Password**
- **Subject:** `Reset your FinWiseMY password`
- **Message body:** keep `{{ .ConfirmationURL }}` as the link. Supabase checks the link (single use, 900 s) and then opens `finwisemy://reset-password` in the app.
```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5F7;padding:24px 0;font-family:Arial,Helvetica,sans-serif;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:12px;">
      <tr><td style="background:#0B5D5B;border-radius:12px 12px 0 0;padding:20px 28px;color:#FFFFFF;font-size:20px;font-weight:bold;">FinWiseMY</td></tr>
      <tr><td style="padding:28px;color:#1F2933;font-size:15px;line-height:1.6;">
        <h1 style="margin:0 0 12px;font-size:20px;color:#1F2933;">Reset your password</h1>
        <p style="margin:0 0 16px;">We received a request to reset the password for your FinWiseMY account.</p>
        <p style="margin:0 0 24px;">Open this email on your phone and tap the button below to choose a new password in the FinWiseMY app.</p>
        <p style="margin:0 0 24px;text-align:center;">
          <a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#0B5D5B;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:8px;">Reset my password</a>
        </p>
        <p style="margin:0 0 16px;"><strong>This link works once and expires in 15 minutes.</strong> If it has expired, request a new one from the Forgot Password screen.</p>
        <p style="margin:0;color:#52606D;font-size:13px;">If you did not ask to reset your password, you can ignore this email. Your password will not change.</p>
      </td></tr>
      <tr><td style="padding:16px 28px;border-top:1px solid #E4E7EB;color:#7B8794;font-size:12px;">FinWiseMY will never ask for your password or wallet PIN by email.</td></tr>
    </table>
  </td></tr>
</table>
```

## 3. Google sign-in (Google Cloud Console)
1. Go to https://console.cloud.google.com → create the project `FinWiseMY`.
2. **APIs & Services → OAuth consent screen**: User type **External**. App name `FinWiseMY`, your email as support/developer contact. Under **Test users**, add the Gmail account(s) you will test with.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - **Web application**, name `FinWiseMY Web`. Under **Authorised redirect URIs**, add `https://<project-ref>.supabase.co/auth/v1/callback`. After creating it, note the **Client ID** and **Client secret**.
   - **Android**, name `FinWiseMY Android debug`. Package name `com.finwisemymobile`. SHA-1 certificate fingerprint:
     ```
     5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
     ```
     This is the SHA-1 of `apps/mobile/android/app/debug.keystore`, the standard public React Native debug key, so it's not a secret.
4. Back in **Supabase → Authentication → Sign In / Providers → Google**:
   - Turn it **ON**.
   - **Client IDs** = the **Web** client ID.
   - **Client Secret** = the Web client secret. Type it here only.
   - Save.
   - If Google sign-in later fails with a "nonce" error, turn on **Skip nonce check**.

## 4. Backend env file: `services/api/.env`
Supabase → **Project Settings → API Keys** (or **API**). Create the file with these lines and fill in the values:
```
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<publishable key, starts with sb_publishable_>
SUPABASE_SECRET_KEY=<secret key, starts with sb_secret_>
PORT=3001
PUBLIC_API_URL=http://localhost:3001/api
```
(`PUBLIC_API_URL` isn't used by the reset link any more. Leave it as it is for now.)
Use the **new** keys from the **API Keys** tab (`sb_publishable_…` / `sb_secret_…`), not the legacy `anon` / `service_role` keys. The backend refuses to start Supabase calls with a legacy key. If no secret key exists yet, click **Create new secret key**.

The **secret key** can read and change everything. It goes **only** in `services/api/.env`, never in the mobile app or the admin portal.

## 5. Mobile config file: `apps/mobile/src/config/env.ts`
```ts
export const env = {
  API_BASE_URL: 'http://localhost:3001/api',
  GOOGLE_WEB_CLIENT_ID: '<the Web client ID from step 3>',
};
```
Use the **Web** client ID, not the Android one.

## 6. Connecting your phone to the backend (USB)
With the phone plugged in and USB debugging on, run this once after each reconnect:
```
adb reverse tcp:3001 tcp:3001
adb reverse tcp:8081 tcp:8081
```
After that, `localhost:3001` on the phone reaches the backend on your PC, and port 8081 is Metro.

## 7. Supabase CLI login
In Claude Code, type:
```
! npx supabase login
```
It opens your browser to log in. Claude runs `supabase init` in A2, then asks you to run `! npx supabase link --project-ref <project-ref>`, which asks for the database password from step 1.

---
**Tell Claude "A0 done"** when sections 1–7 are finished. Don't send any values.
