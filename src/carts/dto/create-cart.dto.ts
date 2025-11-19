import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString, Max, MAX, Min } from 'class-validator';
import { ObjectId } from 'mongodb';

export class CreateCartItemDto {
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  productId!: ObjectId;

  @IsString()
  @IsNotEmpty()
  productName!: string;

  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  variantId!: ObjectId;

  @IsString()
  @IsNotEmpty()
  variantName!: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  quantity!: number;
}
