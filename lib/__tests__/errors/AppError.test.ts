import { AppError, fromSupabaseError } from '../../errors/AppError';

describe('AppError', () => {
  it('stores code and message', () => {
    const err = new AppError('NOT_FOUND', 'Missing resource');
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Missing resource');
    expect(err.name).toBe('AppError');
  });

  it('maps supabase errors', () => {
    const err = fromSupabaseError({ message: 'RLS violation' });
    expect(err.code).toBe('NETWORK');
    expect(err.message).toBe('RLS violation');
  });

  it('uses fallback for unknown errors', () => {
    const err = fromSupabaseError(null, 'Failed');
    expect(err.message).toBe('Failed');
  });
});
