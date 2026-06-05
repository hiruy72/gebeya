import type { AdminDashboardStats } from '../../types';
import * as adminRepo from '../repositories/adminRepository';

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  return adminRepo.getDashboardStats();
}
