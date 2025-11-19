import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';
import { CartsService } from 'src/carts/carts.service';
import { Cart, CartItem } from 'src/carts/entities/cart.entity';
import { Product } from 'src/products/entities/product.entity';
import { ProductsService } from 'src/products/products.service';

@Injectable()
export class CommonService {
  constructor()
  {}

  generateOtp(): number {
    return randomInt(1000, 9999);
  }

  generateProductCode(): string {
    const number = randomInt(1000, 9999);
    const productCode = `PC${number}`;
    return productCode;
  }

  generateSlug(name: string): string {
    let slug = name.toLowerCase();
    slug = slug.replace(/[^a-z0-9]+/g, '-');
    slug = slug.replace(/^-+|-+$/g, '');
    return slug;
  }
}
