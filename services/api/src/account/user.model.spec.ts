import { vi } from 'vitest';
import type { SupabaseClients } from '../common/supabase/supabase-clients.js';
import { UserModel } from './user.model.js';

const row = {
  user_id: 'u1',
  email: 'a@example.com',
  display_name: 'Ali',
  phone_e164: '+60123456789',
  account_status: 'active',
  current_workspace: 'personal',
  created_at: '2026-12-01T00:00:00Z',
};
const newUser = { userId: 'u1', email: 'A@Example.com', displayName: 'Ali', phoneE164: '+60123456789' };

function fakeClients(result: { data: unknown; error: unknown }) {
  const eq = vi.fn();
  const query = { select: vi.fn(() => query), insert: vi.fn(() => query), eq, maybeSingle: vi.fn(async () => result), single: vi.fn(async () => result) };
  eq.mockReturnValue(query);
  const from = vi.fn(() => query);
  return { clients: { admin: { from } } as unknown as SupabaseClients, from, query, eq };
}

describe('UserModel', () => {
  it('findByEmail looks up the lowercase email in the users table', async () => {
    const { clients, from, eq } = fakeClients({ data: row, error: null });
    const found = await new UserModel(clients).findByEmail('A@Example.com');
    expect(from).toHaveBeenCalledWith('users');
    expect(eq).toHaveBeenCalledWith('email', 'a@example.com');
    expect(found).toMatchObject({ userId: 'u1', phoneE164: '+60123456789' });
  });

  it('returns null when nothing matches', async () => {
    const { clients } = fakeClients({ data: null, error: null });
    await expect(new UserModel(clients).findByPhone('+60123456789')).resolves.toBeNull();
  });

  it('throws (not "not found") when the database fails', async () => {
    const { clients } = fakeClients({ data: null, error: { code: '08006', message: 'down' } });
    await expect(new UserModel(clients).findById('u1')).rejects.toMatchObject({ code: 'COMMON_SERVER_ERROR' });
  });

  it('create stores a lowercase email', async () => {
    const { clients, query } = fakeClients({ data: row, error: null });
    const result = await new UserModel(clients).create(newUser);
    expect(result.ok).toBe(true);
    expect(query.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'u1', email: 'a@example.com' }));
  });

  it('create maps unique-index violations to email_taken / phone_taken, other errors to unavailable', async () => {
    const dup = (message: string) => fakeClients({ data: null, error: { code: '23505', message } }).clients;
    await expect(new UserModel(dup('duplicate key value violates unique constraint "users_email_lower_key"')).create(newUser)).resolves.toEqual({ ok: false, reason: 'email_taken' });
    await expect(new UserModel(dup('duplicate key value violates unique constraint "users_phone_e164_key"')).create(newUser)).resolves.toEqual({ ok: false, reason: 'phone_taken' });
    await expect(new UserModel(dup('duplicate key value violates unique constraint "users_pkey"')).create(newUser)).resolves.toEqual({ ok: false, reason: 'unavailable' });
    await expect(new UserModel(fakeClients({ data: null, error: { code: '08006', message: 'down' } }).clients).create(newUser)).resolves.toEqual({ ok: false, reason: 'unavailable' });
  });
});
