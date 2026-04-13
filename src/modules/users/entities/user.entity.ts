import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { UserRole } from '../enums/user-role.enum';
import { KycLevel } from '../enums/kyc-level.enum';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.SENDER })
  role: UserRole;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ type: 'date' })
  dateOfBirth: string;

  @Column()
  nationality: string;

  @Column()
  address: string;

  @Column()
  phoneNumber: string;

  @Column({ nullable: true })
  idDocumentType: string;

  @Column({ nullable: true })
  idDocumentNumber: string;

  @Column({ nullable: true })
  idDocumentUrl: string;

  @Column({ type: 'int', default: KycLevel.UNVERIFIED })
  kycLevel: KycLevel;

  @Column({ default: false })
  kycApproved: boolean;

  @Column({ nullable: true })
  kycRejectionReason: string;

  @Column({ default: true })
  isActive: boolean;
}
