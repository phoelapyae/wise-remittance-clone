import { BaseEntity } from '../../../common/entities/base.entity';
import { UserRole } from '../enums/user-role.enum';
import { KycLevel } from '../enums/kyc-level.enum';
export declare class User extends BaseEntity {
    email: string;
    passwordHash: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    address: string;
    phoneNumber: string;
    idDocumentType: string;
    idDocumentNumber: string;
    idDocumentUrl: string;
    kycLevel: KycLevel;
    kycApproved: boolean;
    kycRejectionReason: string;
    isActive: boolean;
}
