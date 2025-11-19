import { Transform } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';
import { ObjectId } from 'mongodb';

export class CreateWishItemDto {
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  productId!: ObjectId;

  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => new ObjectId(value))
  variantId!: ObjectId;
}
