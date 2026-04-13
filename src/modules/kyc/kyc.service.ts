import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { KycLevel } from '../users/enums/kyc-level.enum';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { RejectKycDto } from './dto/reject-kyc.dto';

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async getStatus(userId: string): Promise<{
    kycLevel: KycLevel;
    kycApproved: boolean;
    kycRejectionReason: string | null;
    idDocumentType: string | null;
    idDocumentNumber: string | null;
  }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return {
      kycLevel: user.kycLevel,
      kycApproved: user.kycApproved,
      kycRejectionReason: user.kycRejectionReason ?? null,
      idDocumentType: user.idDocumentType ?? null,
      idDocumentNumber: user.idDocumentNumber ?? null,
    };
  }

  async submitKyc(userId: string, dto: SubmitKycDto): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (user.kycApproved) {
      throw new BadRequestException('KYC already approved');
    }

    user.idDocumentType = dto.idDocumentType;
    user.idDocumentNumber = dto.idDocumentNumber;
    if (dto.idDocumentUrl) user.idDocumentUrl = dto.idDocumentUrl;
    user.kycRejectionReason = null;

    return this.usersRepository.save(user);
  }

  async findPendingKycUsers(): Promise<User[]> {
    return this.usersRepository
      .createQueryBuilder('u')
      .where('u.kycApproved = false')
      .andWhere('u.idDocumentNumber IS NOT NULL')
      .orderBy('u.createdAt', 'ASC')
      .getMany();
  }

  async approveKyc(userId: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (user.kycApproved) {
      throw new BadRequestException('KYC already approved');
    }

    user.kycApproved = true;
    user.kycLevel = KycLevel.LEVEL_1;
    user.kycRejectionReason = null;

    return this.usersRepository.save(user);
  }

  async rejectKyc(userId: string, dto: RejectKycDto): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    user.kycApproved = false;
    user.kycRejectionReason = dto.reason;

    return this.usersRepository.save(user);
  }

  async setKycLevel(userId: string, level: KycLevel): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    user.kycLevel = level;
    return this.usersRepository.save(user);
  }
}
