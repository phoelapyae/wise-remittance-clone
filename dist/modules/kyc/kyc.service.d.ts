import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { RejectKycDto } from './dto/reject-kyc.dto';
export declare class KycService {
    private readonly usersRepository;
    constructor(usersRepository: Repository<User>);
    getStatus(userId: string): Promise<{
        kycLevel: KycLevel;
        kycApproved: boolean;
        kycRejectionReason: string | null;
        idDocumentType: string | null;
        idDocumentNumber: string | null;
    }>;
    submitKyc(userId: string, dto: SubmitKycDto): Promise<User>;
    findPendingKycUsers(): Promise<User[]>;
    approveKyc(userId: string): Promise<User>;
    rejectKyc(userId: string, dto: RejectKycDto): Promise<User>;
    setKycLevel(userId: string, level: KycLevel): Promise<User>;
}
