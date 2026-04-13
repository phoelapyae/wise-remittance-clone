import { KycLevel } from '../../modules/users/enums/kyc-level.enum';
export declare const KYC_LEVEL_KEY = "kycLevel";
export declare const RequiredKycLevel: (level: KycLevel) => import("@nestjs/common").CustomDecorator<string>;
