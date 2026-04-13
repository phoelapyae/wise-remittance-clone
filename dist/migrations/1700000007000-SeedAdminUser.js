"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedAdminUser1700000007000 = void 0;
class SeedAdminUser1700000007000 {
    constructor() {
        this.name = 'SeedAdminUser1700000007000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      INSERT INTO "users" (
        "id", "email", "passwordHash", "role",
        "firstName", "lastName", "dateOfBirth",
        "nationality", "address", "phoneNumber",
        "kycLevel", "kycApproved", "isActive"
      ) VALUES (
        uuid_generate_v4(),
        'admin@wise-remittance.com',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4oJzUDl/Iy',
        'admin',
        'System',
        'Admin',
        '1990-01-01',
        'US',
        '123 Admin Street, San Francisco, CA',
        '+1-000-000-0000',
        3,
        true,
        true
      )
      ON CONFLICT (email) DO NOTHING
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DELETE FROM "users" WHERE "email" = 'admin@wise-remittance.com'`);
    }
}
exports.SeedAdminUser1700000007000 = SeedAdminUser1700000007000;
//# sourceMappingURL=1700000007000-SeedAdminUser.js.map