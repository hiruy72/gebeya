jest.mock('../../supabase', () => require('../../__mocks__/supabase'));

import { supabase } from '../../supabase';
import { findNotifications } from '../../repositories/notificationRepository';

describe('notificationRepository', () => {
  it('maps notification rows', async () => {
    const chain = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({
        data: [
          {
            id: 'n1',
            recipient_id: 'u1',
            sender_id: null,
            type: 'follow',
            post_id: null,
            message: 'New follower',
            is_read: false,
            created_at: '2026-01-01T00:00:00Z',
          },
        ],
        error: null,
      }),
    };
    (supabase.from as jest.Mock).mockReturnValue(chain);

    const list = await findNotifications('u1');
    expect(list).toHaveLength(1);
    expect(list[0].message).toBe('New follower');
  });
});
