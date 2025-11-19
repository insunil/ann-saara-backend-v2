import { ObjectId } from 'mongodb';
import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';

export class WishItem {
  @Column()
  id!: ObjectId;
  
  @Column()
  productId!: ObjectId;
  @Column()
  variantId!: ObjectId;
}

@Entity()
export class Wishlist {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  userId!: ObjectId;

  @Column()
  wishItems!: WishItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
