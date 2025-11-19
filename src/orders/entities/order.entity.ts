import { ObjectId } from 'mongodb';
import { AppliedCoupon } from 'src/carts/entities/cart.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';

export class OrderItem {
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

export class Address {
  @Column()
  pinCode!: string;

  @Column()
  city!: string;

  @Column()
  state!: string;

  @Column()
  fullName!: string;

  @Column()
  house!: string;

  @Column()
  area!: string;
}
@Entity()
export class Order {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  userId!: ObjectId;

  @Column()
  razorPayOrderId!: string;

  @Column()
  orderItems!: OrderItem[];

  @Column()
  amountBeforeDiscount!: number;

  @Column()
  discount!: number;

  @Column()
  amountAfterDiscount!: number;

  @Column()
  orderStatus!: string;

  @Column()
  paymentMethod!: string;

  @Column()
  paymentStatus!: string;

  @Column()
  paymentId!: string;

  @Column()
  shippingAddress!: Address;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
