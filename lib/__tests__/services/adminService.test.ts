import * as adminRepo from '../../repositories/adminRepository';
import { getAdminDashboardStats } from '../../services/adminService';

jest.mock('../../repositories/adminRepository');

describe('adminService', () => {
  it('returns dashboard stats from repository', async () => {
    const stats = {
      totalUsers: 100,
      totalSellers: 20,
      verifiedSellers: 10,
      pendingVerifications: 3,
      postsToday: 5,
    };
    (adminRepo.getDashboardStats as jest.Mock).mockResolvedValue(stats);
    expect(await getAdminDashboardStats()).toEqual(stats);
  });
});
