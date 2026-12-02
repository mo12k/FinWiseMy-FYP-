import { z } from 'zod';
import { ApiCode } from '../../common/errors/message-codes.js';

const { UC01 } = ApiCode;

/** Same rule as UC-01 C1 and the app's meetsPasswordRules: 8+ chars with upper, lower, digit and symbol. */
const strongPassword = (value: string) =>
  value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);

/** Body of POST /api/accounts/register. The message of each rule is the UC-01 message code. */
export const registerSchema = z.object({
  email: z.string({ message: UC01.InvalidEmail }).trim().pipe(z.email({ message: UC01.InvalidEmail })),
  displayName: z.string({ message: UC01.MissingDisplayName }).trim().min(1, { message: UC01.MissingDisplayName }),
  phone: z.string({ message: UC01.InvalidPhone }).trim().min(1, { message: UC01.InvalidPhone }),
  password: z.string({ message: UC01.WeakPassword }).refine(strongPassword, { message: UC01.WeakPassword }),
});

export type RegisterDto = z.infer<typeof registerSchema>;
