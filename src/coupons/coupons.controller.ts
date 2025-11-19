import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { ApplyCouponDto, CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import type { Request } from 'express';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/users/entities/user.entity';
import { Public } from 'src/decorators/public.decorator';
import { ObjectId } from 'typeorm';

@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Roles(Role.ADMIN)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createCouponDto: CreateCouponDto) {
    console.log('coupon');
    const data = await this.couponsService.create(createCouponDto);
    return {
      message: 'coupon created successfully',
      data,
    };
  }

  @Roles(Role.CUSTOMER)
  @Post('/apply-coupon')
  @HttpCode(HttpStatus.OK)
  async applyCoupon(
    @Req() req: Request,
    @Body() appliedCouponDto: ApplyCouponDto,
  ) {
    const userId = req?.['user'].id as ObjectId;
    const data = await this.couponsService.applyCoupon(
      userId,
      appliedCouponDto,
    );
    return {
      message: 'Coupon applied successfuly',
      data,
    };
  }

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    const data = await this.couponsService.findAll();
    return {
      message: 'coupons fetched sucessfully',
      data,
    };
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: ObjectId) {
    const data = await this.couponsService.findOne(id);
    return {
      message: 'coupons fetched sucessfully',
      data,
    };
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: ObjectId,
    @Body() updateCouponDto: UpdateCouponDto,
  ) {
    const data = await this.couponsService.update(id, updateCouponDto);
    return {
      message: 'coupons updated sucessfully',
      data,
    };
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: ObjectId) {
    const data = await this.couponsService.remove(id);
    return {
      message: 'coupons deleted sucessfully',
      data,
    };
  }
}
