import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { DiscountType } from '../entities/coupon.entity';

import { RequiredIf } from 'src/services/customValidator/requiredIf.validator';
import { ObjectId } from 'mongodb';
import {HttpException, HttpStatus } from '@nestjs/common';
import { ExcludedIf } from 'src/services/customValidator/excludedIf.validator';

export class CreateCouponDto {
  @Transform(({ value }) => value?.toUpperCase())
  @IsNotEmpty()
  @IsString()
  couponCode!: string;

  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  description!: string;

  @IsNotEmpty()
  @IsEnum(DiscountType)
  discountType!: DiscountType;

  @RequiredIf('discountType', DiscountType.PERCENTAGE, DiscountType.FLAT)
  @ExcludedIf('discountType', DiscountType.BUYXGETX)
  discountValue?: number;

  @ExcludedIf('discountType', DiscountType.FLAT, DiscountType.BUYXGETX)
  maxPercentageDiscount?: number;

  @RequiredIf('discountType', DiscountType.PERCENTAGE, DiscountType.FLAT)
  @ExcludedIf('discountType', DiscountType.BUYXGETX)
  minPurchaseAmount?: number;

  @RequiredIf('discountType', DiscountType.BUYXGETX)
  @ExcludedIf('discountType', DiscountType.FLAT, DiscountType.PERCENTAGE)
  requiredQuantity?: number;

  @RequiredIf('discountType', DiscountType.BUYXGETX)
  @ExcludedIf('discountType', DiscountType.FLAT, DiscountType.PERCENTAGE)
  freeQuantity?: number;

  @IsNotEmpty()
  @IsBoolean()
  isPublic!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  isMultipleTimeUse!: boolean;

  @IsOptional({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value) || value.length <= 0) {
      throw new HttpException(
        'productIds must  be an array and length >0 ',
        HttpStatus.BAD_REQUEST
      );
    }
    return value.map((v) => {
      if (typeof v !== 'string') {
        throw new HttpException(
          'objectdId must be in string form before transform',
          HttpStatus.BAD_REQUEST
        );
      }
      if (ObjectId.isValid(v)) return new ObjectId(v);
      throw new HttpException(`Invalid ObjectId: ${v}`,HttpStatus.BAD_REQUEST);
    });
  })
  productIds!: ObjectId[];

  @IsOptional({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      throw new Error('usedByUserIds must  be an array');
    }
    return value.map((v) => {
      if (ObjectId.isValid(v)) return new ObjectId(v);
      throw new HttpException(`Invalid ObjectId: ${v}`,HttpStatus.BAD_REQUEST);
    });
  })
  usedByUserIds?: ObjectId[];

  @IsNotEmpty()
  @IsBoolean()
  isActive!: boolean;
}

export class ApplyCouponDto {
  @Transform(({ value }) => value?.toUpperCase())
  @IsNotEmpty()
  @IsString()
  couponCode!: string;
}
