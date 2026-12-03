# FinWiseMY brand assets

`FinWiseMY_Wallet_Logo.png` is the supplied transparent artwork (1254 x 1254 pixels).
Keep this file as the source of truth. Runtime copies live in:

- `apps/mobile/src/assets/brand/FinWiseMY_Wallet_Logo.png`
- `apps/admin/public/brand/FinWiseMY_Wallet_Logo.png`

When replacing the artwork, update both copies. The reusable `BrandLogo`
components currently display cropped viewports of this original: the full logo
uses `(x: 110, y: 225, width: 1030, height: 820)` and the wallet symbol uses
`(x: 300, y: 230, width: 660, height: 620)`. Update these coordinates in both
components if the source layout changes. This removes excess margins without
altering the original pixels. Both components preserve transparency and add no
background. On dark admin surfaces, a display overlay makes only the wordmark
white; the wallet retains its original purple and white details.

The mobile image is bundled with the installed app, works offline and requires
no gallery or storage permissions. The admin image is served by Next.js from
`/brand/FinWiseMY_Wallet_Logo.png`. Neither image requires Supabase Storage.

The previous white-background logo has been removed. Admin light-theme colors
match the mobile tokens in `apps/mobile/src/theme/tokens.ts`; dark mode uses
indigo surfaces and lighter indigo interaction colors for contrast.

Launcher icons and the native startup splash screen are maintained separately.
