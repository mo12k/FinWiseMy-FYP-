import { z } from 'zod';
import { AppError } from '../errors/app-error.js';
import { codeFromIssues, createValidationPipe } from './validation.pipe.js';

const schema = z.object({
  email: z.email({ message: 'UC01_M2' }),
  displayName: z.string().trim().min(1, { message: 'UC01_M3' }),
});

describe('validation pipe (NFR-06)', () => {
  it('uses the M-code of the first failing rule', async () => {
    const pipe = createValidationPipe();
    const run = pipe.transform({ email: 'not-an-email', displayName: '' }, { type: 'body', metatype: Object, data: undefined, schema } as never);
    await expect(run).rejects.toBeInstanceOf(AppError);
    await run.catch((error: AppError) => expect(error.code).toBe('UC01_M2'));
  });

  it('falls back to COMMON_INVALID_REQUEST when no M-code applies', () => {
    expect(codeFromIssues([{ message: 'Expected string' }])).toBe('COMMON_INVALID_REQUEST');
  });

  it('passes valid input through', async () => {
    const pipe = createValidationPipe();
    await expect(
      pipe.transform({ email: 'a@example.com', displayName: ' Ali ' }, { type: 'body', metatype: Object, data: undefined, schema } as never),
    ).resolves.toEqual({ email: 'a@example.com', displayName: 'Ali' });
  });
});
