import { ObjectId } from 'mongodb';
import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FLAT = 'flat',
  BUYXGETX = 'buyXGetX',
}

@Entity()
export class Coupon {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column({ unique: true })
  couponCode!: string;

  @Column()
  name!: string;

  @Column()
  description!: string;

  @Column()
  discountType!: DiscountType;

  @Column()
  discountValue?: number;

  @Column()
  maxPercentageDiscount?: number;

  @Column()
  minPurchaseAmount?: number;

  @Column()
  freeQuantity?: number;

  @Column()
  requiredQuantity?: number;

  @Column()
  isPublic: boolean;

  @Column()
  isMultipleTimeUse: boolean;

  @Column()
  usedByUserIds?: ObjectId[];

  @Column()
  productIds?: ObjectId[];

  @Column()
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
