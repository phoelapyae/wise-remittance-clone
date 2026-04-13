import { KycService } from './kyc.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { RejectKycDto } from './dto/reject-kyc.dto';
import { User } from '../users/entities/user.entity';
export declare class KycController {
    private readonly kycService;
    constructor(kycService: KycService);
    getStatus(user: User): Promise<{
        kycLevel: import("../users/enums/kyc-level.enum").KycLevel;
        kycApproved: boolean;
        kycRejectionReason: string | null;
        idDocumentType: string | null;
        idDocumentNumber: string | null;
    }>;
    submitKyc(user: User, dto: SubmitKycDto): Promise<User>;
    getPendingUsers(): Promise<User[]>;
    approveKyc(id: string): Promise<User>;
    rejectKyc(id: string, dto: RejectKycDto): Promise<User>;
}
