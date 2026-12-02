/** One row of the `users` table, in camelCase. Never contains a password or PIN hash. */
export type UserRecord = {
  userId: string;
  email: string;
  displayName: string;
  phoneE164: string;
  accountStatus: 'active' | 'suspended';
  currentWorkspace: 'personal' | 'merchant';
  createdAt: Date;
};

/** What UC-01 stores. `userId` is the Supabase Auth id; `email` is already lowercase; `phoneE164` is +60... */
export type NewUser = {
  userId: string;
  email: string;
  displayName: string;
  phoneE164: string;
};

/** `email_taken` / `phone_taken` mean a unique index rejected the row (a race); the Service maps them to M7 / M8. */
export type CreateUserResult =
  | { ok: true; value: UserRecord }
  | { ok: false; reason: 'email_taken' | 'phone_taken' | 'unavailable' };
