import * as profileRepo from '../../repositories/profileRepository';
import * as verificationRepo from '../../repositories/verificationRepository';
import { submitVerificationRequest } from '../../services/verificationService';

jest.mock('../../repositories/verificationRepository');
jest.mock('../../repositories/profileRepository');

describe('verificationService', () => {
  it('submits request and marks profile pending', async () => {
    const input = {
      seller_id: 's1',
      business_name: 'Shop',
      business_category: 'retail',
      business_registration_number: null,
      owner_full_name: 'Owner',
      owner_id_type: 'national_id' as const,
      owner_id_number: '123',
      business_license_url: null,
      owner_id_front_url: null,
      owner_id_back_url: null,
      selfie_with_id_url: null,
      address: 'Addis',
      city: 'Addis Ababa',
    };
    await submitVerificationRequest(input);
    expect(verificationRepo.insertVerificationRequest).toHaveBeenCalledWith(input);
    expect(profileRepo.setVerificationPending).toHaveBeenCalledWith('s1');
  });
});
