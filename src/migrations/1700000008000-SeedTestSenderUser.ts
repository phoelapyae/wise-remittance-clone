import { MigrationInterface, QueryRunner } from 'typeorm';

// Default test sender credentials (development only — do NOT use in production):
//   Email:    sender@wise-remittance.com
//   Password: Sender@123456
// Password hash generated with bcrypt, salt rounds = 12
export class SeedTestSenderUser1700000008000 implements MigrationInterface {
  name = 'SeedTestSenderUser1700000008000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "users" (
        "id", "email", "passwordHash", "role",
        "firstName", "lastName", "dateOfBirth",
        "nationality", "address", "phoneNumber",
        "idDocumentType", "idDocumentNumber",
        "kycLevel", "kycApproved", "isActive"
      ) VALUES (
        uuid_generate_v4(),
        'sender@wise-remittance.com',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4oJzUDl/Iy',
        'sender',
        'Alice',
        'Smith',
        '1992-03-20',
        'US',
        '456 Sender Ave, New York, NY 10002',
        '+1-555-0199',
        'PASSPORT',
        'B98765432',
        1,
        true,
        true
      )
      ON CONFLICT (email) DO NOTHING
    `);

    await queryRunner.query(`
      INSERT INTO "beneficiaries" (
        "id", "userId", "fullName", "country",
        "bankName", "accountNumber", "swiftCode",
        "relationship", "isActive"
      )
      SELECT
        uuid_generate_v4(),
        u.id,
        'Bob Johnson',
        'VN',
        'Vietcombank',
        '0071001234567',
        'BFTVVNVX',
        'Friend',
        true
      FROM "users" u
      WHERE u.email = 'sender@wise-remittance.com'
      ON CONFLICT DO NOTHING
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "beneficiaries"
      WHERE "userId" = (
        SELECT id FROM "users" WHERE email = 'sender@wise-remittance.com'
      )
    `);
    await queryRunner.query(`
      DELETE FROM "users" WHERE "email" = 'sender@wise-remittance.com'
    `);
  }
}
