import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError, CommonCode } from '../common/errors/app-error.js';
import { SupabaseClients } from '../common/supabase/supabase-clients.js';
import type { CreateUserResult, NewUser, UserRecord } from './user.types.js';

const COLUMNS = 'user_id,email,display_name,phone_e164,account_status,current_workspace,created_at';

type UserRow = {
  user_id: string;
  email: string;
  display_name: string;
  phone_e164: string;
  account_status: 'active' | 'suspended';
  current_workspace: 'personal' | 'merchant';
  created_at: string;
};

const toRecord = (row: UserRow): UserRecord => ({
  userId: row.user_id,
  email: row.email,
  displayName: row.display_name,
  phoneE164: row.phone_e164,
  accountStatus: row.account_status,
  currentWorkspace: row.current_workspace,
  createdAt: new Date(row.created_at),
});

/**
 * UserModel: reads and writes ONLY the `users` table. No business rules (the Service decides what the answers mean).
 * Callers pass email already lowercase and phone already in +60 format.
 */
@Injectable()
export class UserModel {
  constructor(private readonly clients: SupabaseClients) {}

  findById(userId: string): Promise<UserRecord | null> {
    return this.findOne('user_id', userId);
  }

  findByEmail(email: string): Promise<UserRecord | null> {
    return this.findOne('email', email.toLowerCase());
  }

  findByPhone(phoneE164: string): Promise<UserRecord | null> {
    return this.findOne('phone_e164', phoneE164);
  }

  async create(newUser: NewUser): Promise<CreateUserResult> {
    const { data, error } = await this.clients.admin
      .from('users')
      .insert({
        user_id: newUser.userId,
        email: newUser.email.toLowerCase(),
        display_name: newUser.displayName,
        phone_e164: newUser.phoneE164,
      })
      .select(COLUMNS)
      .single();
    if (error) {
      if (error.code === '23505') {
        const detail = `${error.message} ${error.details ?? ''}`;
        if (detail.includes('users_email_lower_key')) return { ok: false, reason: 'email_taken' };
        if (detail.includes('users_phone_e164_key')) return { ok: false, reason: 'phone_taken' };
      }
      return { ok: false, reason: 'unavailable' };
    }
    return { ok: true, value: toRecord(data as UserRow) };
  }

  private async findOne(column: 'user_id' | 'email' | 'phone_e164', value: string): Promise<UserRecord | null> {
    const { data, error } = await this.clients.admin.from('users').select(COLUMNS).eq(column, value).maybeSingle();
    // A database outage must not look like "not found": registration would then continue with unchecked data.
    if (error) throw new AppError(CommonCode.ServerError, HttpStatus.INTERNAL_SERVER_ERROR);
    return data ? toRecord(data as UserRow) : null;
  }
}
