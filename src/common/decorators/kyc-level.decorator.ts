import { SetMetadata } from '@nestjs/common';
import { KycLevel } from '../../modules/users/enums/kyc-level.enum';

export const KYC_LEVEL_KEY = 'kycLevel';
export const RequiredKycLevel = (level: KycLevel) =>
  SetMetadata(KYC_LEVEL_KEY, level);
