import { ObjectId } from 'mongodb';
import {
  Column,
  CreateDateColumn,
  Entity,
  ObjectIdColumn,
  UpdateDateColumn,
} from 'typeorm';
export class Variant {
  @Column()
  id!: ObjectId;

  @Column()
  name!: string;

  @Column()
  mrp!: number;

  @Column()
  price!: number;

  @Column()
  stockCount!: number;
}

@Entity()
export class Product {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  name!: string;

  @Column()
  description!: string;

  @Column({ unique: true })
  productCode!: string;

  @Column({ unique: true })
  slug!: string;

  @Column()
  categories!: ObjectId[];

  @Column()
  variants!: Variant[];

  @Column()
  images?: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
  @Column()
  isActive!: boolean;
}
