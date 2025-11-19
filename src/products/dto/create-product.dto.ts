import {HttpException, HttpStatus } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ObjectId } from 'mongodb';

export class VariantDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsNumber()
  mrp!: number;

  @IsNotEmpty()
  @IsNumber()
  price!: number;

  @IsNotEmpty()
  @IsNumber()
  stockCount!: number;
}
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true }) //validate each element inside the array
  @Type(() => VariantDto) // transform each element into a VariantDto instance
  variants!: VariantDto[];

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNotEmpty({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      throw new Error('categories must be an array');
    }
    return value.map((v) => {
      if (ObjectId.isValid(v)) return new ObjectId(v);
      throw new HttpException(`Invalid ObjectId: ${v}`,HttpStatus.BAD_REQUEST);
    });
  })
  categories!: ObjectId[];

  @IsString({ each: true })
  @IsOptional()
  images: string[];
}
