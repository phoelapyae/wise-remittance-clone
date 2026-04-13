"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateBeneficiariesTable1700000003000 = void 0;
const typeorm_1 = require("typeorm");
class CreateBeneficiariesTable1700000003000 {
    constructor() {
        this.name = 'CreateBeneficiariesTable1700000003000';
    }
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'beneficiaries',
            columns: [
                { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
                { name: 'userId', type: 'uuid' },
                { name: 'fullName', type: 'varchar' },
                { name: 'country', type: 'varchar' },
                { name: 'bankName', type: 'varchar' },
                { name: 'accountNumber', type: 'varchar' },
                { name: 'routingNumber', type: 'varchar', isNullable: true },
                { name: 'swiftCode', type: 'varchar', isNullable: true },
                { name: 'iban', type: 'varchar', isNullable: true },
                { name: 'phoneNumber', type: 'varchar', isNullable: true },
                { name: 'relationship', type: 'varchar', isNullable: true },
                { name: 'isActive', type: 'boolean', default: true },
                { name: 'createdAt', type: 'timestamptz', default: 'now()' },
                { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
            ],
        }), true);
        await queryRunner.createForeignKey('beneficiaries', new typeorm_1.TableForeignKey({ columnNames: ['userId'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'CASCADE' }));
        await queryRunner.query(`CREATE INDEX "IDX_beneficiaries_userId" ON "beneficiaries" ("userId")`);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('beneficiaries');
    }
}
exports.CreateBeneficiariesTable1700000003000 = CreateBeneficiariesTable1700000003000;
//# sourceMappingURL=1700000003000-CreateBeneficiariesTable.js.map