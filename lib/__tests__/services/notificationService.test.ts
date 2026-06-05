import * as notificationRepo from '../../repositories/notificationRepository';
import {
  getNotifications,
  markNotificationReadOne,
  markNotificationsRead,
} from '../../services/notificationService';

jest.mock('../../repositories/notificationRepository');

describe('notificationService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('fetches notifications', async () => {
    (notificationRepo.findNotifications as jest.Mock).mockResolvedValue([]);
    await getNotifications('u1');
    expect(notificationRepo.findNotifications).toHaveBeenCalledWith('u1');
  });

  it('marks all read', async () => {
    await markNotificationsRead('u1');
    expect(notificationRepo.markAllRead).toHaveBeenCalledWith('u1');
  });

  it('marks one read', async () => {
    await markNotificationReadOne('u1', 'n1');
    expect(notificationRepo.markOneRead).toHaveBeenCalledWith('u1', 'n1');
  });
});
