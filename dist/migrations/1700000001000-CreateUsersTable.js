"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUsersTable1700000001000 = void 0;
const typeorm_1 = require("typeorm");
class CreateUsersTable1700000001000 {
    constructor() {
        this.name = 'CreateUsersTable1700000001000';
    }
    async up(queryRunner) {
        await queryRunner.query(`CREATE TYPE "user_role_enum" AS ENUM ('admin', 'sender')`);
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'users',
            columns: [
                { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
                { name: 'email', type: 'varchar', isUnique: true },
                { name: 'passwordHash', type: 'varchar' },
                { name: 'role', type: 'user_role_enum', default: "'sender'" },
                { name: 'firstName', type: 'varchar' },
                { name: 'lastName', type: 'varchar' },
                { name: 'dateOfBirth', type: 'date' },
                { name: 'nationality', type: 'varchar' },
                { name: 'address', type: 'varchar' },
                { name: 'phoneNumber', type: 'varchar' },
                { name: 'idDocumentType', type: 'varchar', isNullable: true },
                { name: 'idDocumentNumber', type: 'varchar', isNullable: true },
                { name: 'idDocumentUrl', type: 'varchar', isNullable: true },
                { name: 'kycLevel', type: 'int', default: 0 },
                { name: 'kycApproved', type: 'boolean', default: false },
                { name: 'kycRejectionReason', type: 'varchar', isNullable: true },
                { name: 'isActive', type: 'boolean', default: true },
                { name: 'createdAt', type: 'timestamptz', default: 'now()' },
                { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
            ],
        }), true);
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
        await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_users_kycApproved" ON "users" ("kycApproved")`);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('users');
        await queryRunner.query(`DROP TYPE "user_role_enum"`);
    }
}
exports.CreateUsersTable1700000001000 = CreateUsersTable1700000001000;
//# sourceMappingURL=1700000001000-CreateUsersTable.js.map