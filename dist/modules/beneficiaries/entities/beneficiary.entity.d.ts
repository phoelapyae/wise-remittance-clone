import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class Beneficiary extends BaseEntity {
    user: User;
    userId: string;
    fullName: string;
    country: string;
    bankName: string;
    accountNumber: string;
    routingNumber: string;
    swiftCode: string;
    iban: string;
    phoneNumber: string;
    relationship: string;
    isActive: boolean;
}
