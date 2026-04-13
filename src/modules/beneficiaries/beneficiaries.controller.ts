import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BeneficiariesService } from './beneficiaries.service';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';
import { UpdateBeneficiaryDto } from './dto/update-beneficiary.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { KycGuard } from '../../common/guards/kyc.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequiredKycLevel } from '../../common/decorators/kyc-level.decorator';
import { User } from '../users/entities/user.entity';
import { KycLevel } from '../users/enums/kyc-level.enum';

@Controller('beneficiaries')
@UseGuards(JwtAuthGuard, KycGuard)
@RequiredKycLevel(KycLevel.LEVEL_1)
export class BeneficiariesController {
  constructor(private readonly beneficiariesService: BeneficiariesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@CurrentUser() user: User, @Body() dto: CreateBeneficiaryDto) {
    return this.beneficiariesService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.beneficiariesService.findAllByUser(user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.beneficiariesService.findOne(id, user.id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateBeneficiaryDto,
  ) {
    return this.beneficiariesService.update(id, user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.beneficiariesService.remove(id, user.id);
  }
}
