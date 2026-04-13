import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Beneficiary } from './entities/beneficiary.entity';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';
import { UpdateBeneficiaryDto } from './dto/update-beneficiary.dto';

@Injectable()
export class BeneficiariesService {
  constructor(
    @InjectRepository(Beneficiary)
    private readonly beneficiariesRepository: Repository<Beneficiary>,
  ) {}

  async create(userId: string, dto: CreateBeneficiaryDto): Promise<Beneficiary> {
    const beneficiary = this.beneficiariesRepository.create({ ...dto, userId });
    return this.beneficiariesRepository.save(beneficiary);
  }

  async findAllByUser(userId: string): Promise<Beneficiary[]> {
    return this.beneficiariesRepository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Beneficiary> {
    const beneficiary = await this.beneficiariesRepository.findOne({
      where: { id },
    });
    if (!beneficiary) throw new NotFoundException(`Beneficiary ${id} not found`);
    if (beneficiary.userId !== userId)
      throw new ForbiddenException('Access denied to this beneficiary');
    return beneficiary;
  }

  async findById(id: string): Promise<Beneficiary> {
    const b = await this.beneficiariesRepository.findOne({ where: { id } });
    if (!b) throw new NotFoundException(`Beneficiary ${id} not found`);
    return b;
  }

  async update(id: string, userId: string, dto: UpdateBeneficiaryDto): Promise<Beneficiary> {
    const beneficiary = await this.findOne(id, userId);
    Object.assign(beneficiary, dto);
    return this.beneficiariesRepository.save(beneficiary);
  }

  async remove(id: string, userId: string): Promise<void> {
    const beneficiary = await this.findOne(id, userId);
    beneficiary.isActive = false;
    await this.beneficiariesRepository.save(beneficiary);
  }
}
