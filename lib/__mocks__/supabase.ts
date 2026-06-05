type QueryResult = { data: unknown; error: null | { message: string } };

function chainable(overrides: Partial<QueryResult> = {}): Record<string, unknown> {
  const result: QueryResult = { data: overrides.data ?? [], error: overrides.error ?? null };
  const chain: Record<string, unknown> = {};
  const methods = [
    'select',
    'insert',
    'update',
    'delete',
    'eq',
    'neq',
    'in',
    'or',
    'gte',
    'order',
    'range',
    'limit',
    'maybeSingle',
    'single',
  ];
  for (const m of methods) {
    chain[m] = jest.fn(() => chain);
  }
  chain.then = (resolve: (v: QueryResult) => void) => Promise.resolve(result).then(resolve);
  Object.assign(chain, {
    ...chain,
    [Symbol.toStringTag]: 'Promise',
  });
  return chain;
}

export const supabase = {
  from: jest.fn(() => chainable()),
  auth: {
    getSession: jest.fn(async () => ({ data: { session: null }, error: null })),
    signInWithPassword: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(),
  },
};

export function mockSupabaseFrom(result: Partial<QueryResult>) {
  (supabase.from as jest.Mock).mockReturnValueOnce(chainable(result));
}

export function resetSupabaseMock() {
  (supabase.from as jest.Mock).mockReset();
  supabase.from.mockImplementation(() => chainable());
}
