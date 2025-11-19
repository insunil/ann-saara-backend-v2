import { ObjectId } from 'mongodb';
import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';

export class AppliedCoupon {
  @Column()
  couponCode!: string;

  @Column()
  discount!: number;

  @Column()
  isProductSpecific!: boolean;
}

export class CartItem {
  @Column()
  id!: ObjectId;

  @Column()
  productId!: ObjectId;

  @Column()
  productName!: string;

  @Column()
  variantId!: ObjectId;

  @Column()
  variantName!: string;

  @Column()
  quantity!: number;

  @Column()
  price!: number;

  @Column()
  amountBeforeDiscount!: number;

  @Column()
  discount!: number;

  @Column()
  amountAfterDiscount?: number;

  @Column()
  appliedCoupons?: AppliedCoupon | null;
}

@Entity()
export class Cart {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  userId!: ObjectId;

  @Column()
  cartItems!: CartItem[];

  @Column()
  amountBeforeDiscount!: number;

  @Column()
  discount?: number;

  @Column()
  amountAfterDiscount?: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
