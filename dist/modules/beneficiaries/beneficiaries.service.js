"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeneficiariesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const beneficiary_entity_1 = require("./entities/beneficiary.entity");
let BeneficiariesService = class BeneficiariesService {
    constructor(beneficiariesRepository) {
        this.beneficiariesRepository = beneficiariesRepository;
    }
    async create(userId, dto) {
        const beneficiary = this.beneficiariesRepository.create({ ...dto, userId });
        return this.beneficiariesRepository.save(beneficiary);
    }
    async findAllByUser(userId) {
        return this.beneficiariesRepository.find({
            where: { userId, isActive: true },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id, userId) {
        const beneficiary = await this.beneficiariesRepository.findOne({
            where: { id },
        });
        if (!beneficiary)
            throw new common_1.NotFoundException(`Beneficiary ${id} not found`);
        if (beneficiary.userId !== userId)
            throw new common_1.ForbiddenException('Access denied to this beneficiary');
        return beneficiary;
    }
    async findById(id) {
        const b = await this.beneficiariesRepository.findOne({ where: { id } });
        if (!b)
            throw new common_1.NotFoundException(`Beneficiary ${id} not found`);
        return b;
    }
    async update(id, userId, dto) {
        const beneficiary = await this.findOne(id, userId);
        Object.assign(beneficiary, dto);
        return this.beneficiariesRepository.save(beneficiary);
    }
    async remove(id, userId) {
        const beneficiary = await this.findOne(id, userId);
        beneficiary.isActive = false;
        await this.beneficiariesRepository.save(beneficiary);
    }
};
exports.BeneficiariesService = BeneficiariesService;
exports.BeneficiariesService = BeneficiariesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(beneficiary_entity_1.Beneficiary)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BeneficiariesService);
//# sourceMappingURL=beneficiaries.service.js.map