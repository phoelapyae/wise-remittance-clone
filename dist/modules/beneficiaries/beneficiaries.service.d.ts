import { Repository } from 'typeorm';
import { Beneficiary } from './entities/beneficiary.entity';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';
import { UpdateBeneficiaryDto } from './dto/update-beneficiary.dto';
export declare class BeneficiariesService {
    private readonly beneficiariesRepository;
    constructor(beneficiariesRepository: Repository<Beneficiary>);
    create(userId: string, dto: CreateBeneficiaryDto): Promise<Beneficiary>;
    findAllByUser(userId: string): Promise<Beneficiary[]>;
    findOne(id: string, userId: string): Promise<Beneficiary>;
    findById(id: string): Promise<Beneficiary>;
    update(id: string, userId: string, dto: UpdateBeneficiaryDto): Promise<Beneficiary>;
    remove(id: string, userId: string): Promise<void>;
}
