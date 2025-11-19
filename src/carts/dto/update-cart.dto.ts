import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, Max, Min } from 'class-validator';
import { ObjectId } from 'mongodb';

export class UpdateCartItemDto {
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  productId!: ObjectId;

  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  variantId!: ObjectId;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  quantity!: number;
}

export class RemoveCartItemDto {
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  productId!: ObjectId;

  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  variantId!: ObjectId;
}
