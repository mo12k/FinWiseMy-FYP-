# Account Management: test values and checklist

The account screens currently use **placeholder answers** (no backend, nothing is saved, data
resets when the app reloads). The placeholder gives the same message codes the real backend will
send, so every message can be shown.

- Mobile placeholder: `apps/mobile/src/controllers/account/placeholderAccountService.ts`
- Admin placeholder: `apps/admin/src/controllers/AdminPortalUIController.ts` + `AdminDemoStore.tsx`

## Test values

### Mobile: Log In (UC-02)
| Email | Password | Result |
|---|---|---|
| `demo@finwisemy.my` | `Demo#1234` | Logged in → Home |
| `suspended@finwisemy.my` | `Demo#1234` | UC-02 M2 "Your account has been suspended. Please contact support." |
| any other email or password | | UC-02 M1 "Incorrect email or password." (same message for an unknown email and a wrong password) |
| one field empty | | UC-02 M8 "Please enter your email address and password." |
| `offline@finwisemy.my` | anything | "Unable to connect. Please check your internet connection and try again." |
| **Continue with Google** button | | Simulated. **First time:** the first-time setup screen (UC-02 A2). After you finish it, the button signs in directly |
| **Forgot password?** | | See "Forgot / reset password" below |

### Mobile: Register (UC-01)
| Enter | Result |
|---|---|
| Privacy box not ticked | **Create Account** disabled, UC-01 M9 shown |
| Email `taken@finwisemy.my` | UC-01 M7 under Email |
| Mobile `012-345 6789` | UC-01 M8 under Mobile number |
| Email `offline@finwisemy.my` | no-connection banner |
| Bad email / empty name / bad mobile / weak password / passwords differ | M2 / M3 / M6 / M4 / M5 under the field |
| Valid new details | UC-01 M1 banner, then the **Set Wallet PIN** screen (UC-05) |

### Mobile: Google first-time setup (UC-02 A2)
Log In → **Continue with Google** (the first time only).
| Enter | Result |
|---|---|
| Privacy box not ticked | **Create Account** disabled, UC-01 M9 text |
| Mobile `12345` | UC-02 M5 under the field |
| Mobile `012-345 6789` | UC-02 M6 under the field |
| Valid mobile + ticked | Account created, then **Set Wallet PIN**. The profile shows **no Change password** and says the password is managed by Google (UC-04 A6) |

### Mobile: Forgot / reset password (UC-02 A6)
Log In → **Forgot password?**
| Do | Result |
|---|---|
| Bad email | UC-01 M2 text under the field |
| Any good email, **Send Reset Link** | UC-02 M3 (the same for every email) |
| **Open the reset link** (demo button) | Choose a new password screen |
| Weak password / passwords differ | UC-02 M9 / M10 under the field |
| Good password twice | back at Log In with UC-02 M4 |
| **Open an expired link** (demo button), Save | UC-02 M7 and a **Request a new link** button |

### Mobile: Log Out (UC-03)
Profile (or More) → **Log Out** → dialog with UC-03 M1. **Cancel** keeps you signed in; **Log Out** returns to Log In.

### Mobile: Profile (UC-04)
Home → profile icon, or More → **My Profile**.
| Do | Result |
|---|---|
| Email field | Shown, greyed out, cannot be edited |
| Empty display name | UC-04 M11 |
| Income `-5` or `100.555` | UC-04 M12. An empty income is allowed |
| Valid changes, **Save Changes** | Toast with UC-04 M1 |
| **Mobile number** → wrong password | UC-04 M5 |
| Correct password `Demo#1234`, then bad / `012-345 6789` / new number | M3 / M4 / M2 (toast) |
| **Change password**: wrong current / weak / differ / same as current / good | M7 / M8 / M9 / M10 / M6 |

### Mobile: Wallet PIN (UC-05)
Register (or Log In, then More → **Wallet PIN**).
| Do | Result |
|---|---|
| After registering, **Later** | Home, toast with UC-05 M8 |
| PIN with 5 digits / two different PINs | UC-05 M3 / M4 |
| Good PIN twice | Toast with UC-05 M1 |
| **Change PIN**: same as current / wrong current | UC-05 M7 / M5 |
| Wrong current PIN 5 times | UC-05 M6, and the PIN screen shows it is locked for 30 minutes |
| **Forgot PIN** with the wrong password / the right one, then a new PIN | UC-05 M10 / M9, and the lock is cleared |

### Mobile: Merchant (UC-06, UC-07)
More → **Become a Merchant**.
| Do | Result |
|---|---|
| Submit with an empty field | UC-06 M2 under each empty field |
| Valid details | Toast with UC-06 M1, then the status screen (**Pending**) |
| More → **Merchant Application** again | UC-06 M4 banner on the status screen |
| Demo shortcut **Reject my application** | Status **Rejected**, the reason, and **Correct and Resubmit** (form pre-filled) |
| Demo shortcut **Approve my application** | Status **Approved** with UC-06 M5 |
| More → **Switch Workspace** before approval | Tapping Merchant gives UC-07 M1 and stays in the personal workspace |
| After approval, **Merchant workspace** | Merchant workspace, then **Merchant profile** (business details, contact from your profile, merchant ID MY-M-00042) |

The demo shortcuts (dashed boxes) exist only while the placeholder answers. They are not part of the report.

Valid example: `new@example.com`, name `Aisyah`, mobile `019-876 5432`, password `Strong#123` (twice).

### Admin portal
| Email | Password | Result |
|---|---|---|
| `admin@finwisemy.my` | `Admin#1234` | Logged in → Overview |
| anything else | | UC-18 M1 "Incorrect email or password." |
| empty fields | | UC-18 M3 "Please enter your email address and password." |

These placeholder logins exist only in the placeholder controllers and in this checklist. They must never be created as real accounts.

User Accounts has 8 placeholder users. `Suspended Test User` starts suspended.

## Checkpoint 1 checklist (style review)
- [ ] Mobile **Log In**: the tests in the table above, password show/hide, loading spinner on Log In
- [ ] Mobile **Register**: every field error appears in red under its field, Create Account disabled until ticked, Read the Privacy Notice link
- [ ] Admin **Log In**: wrong login shows a red banner, the correct login opens Overview
- [ ] Admin **User Accounts**: search by name, email or mobile number; filter Active/Suspended; empty state + Clear search; Suspend asks for a reason (required); Reactivate; success banner
- [ ] Admin **theme switch** (sun / monitor / moon, top bar): Light, Match my device and Dark change EVERY page, and the choice is remembered after reload
- [ ] Admin **Overview**, **Merchant Applications** (filter, Review, Approve with UC-21 M1/M2, Reject needs a reason: M4, then M3), **Guidance Rules** (invalid values show UC-22 M2 / M3 / M4; valid shows M1), **System Report** (switch User / Transaction statistics, period; `September 2026` shows UC-23 M1; Export CSV downloads a file)
- [ ] Admin **Log Out** (top right) logs out straight away, with no confirmation (UC-19). Mobile Log Out still asks first (UC-03 M1)
