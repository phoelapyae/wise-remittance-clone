import { MigrationInterface, QueryRunner } from 'typeorm';

// Default admin credentials (change immediately after first login):
//   Email:    admin@wise-remittance.com
//   Password: Admin@123456
// Password hash generated with bcrypt, salt rounds = 12
export class SeedAdminUser1700000007000 implements MigrationInterface {
  name = 'SeedAdminUser1700000007000';

  async up(queryRunner: QueryRunner): Promise<void> {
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

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "users" WHERE "email" = 'admin@wise-remittance.com'`);
  }
}
