import { BeneficiariesService } from './beneficiaries.service';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';
import { UpdateBeneficiaryDto } from './dto/update-beneficiary.dto';
import { User } from '../users/entities/user.entity';
export declare class BeneficiariesController {
    private readonly beneficiariesService;
    constructor(beneficiariesService: BeneficiariesService);
    create(user: User, dto: CreateBeneficiaryDto): Promise<import("./entities/beneficiary.entity").Beneficiary>;
    findAll(user: User): Promise<import("./entities/beneficiary.entity").Beneficiary[]>;
    findOne(id: string, user: User): Promise<import("./entities/beneficiary.entity").Beneficiary>;
    update(id: string, user: User, dto: UpdateBeneficiaryDto): Promise<import("./entities/beneficiary.entity").Beneficiary>;
    remove(id: string, user: User): Promise<void>;
}
