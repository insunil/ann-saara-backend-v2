import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuthAndRolesGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    // return true;
    if (isPublic) return true;

    //Extract token

    const authHeader = request.headers['authorization'];
    if (!authHeader) throw new HttpException('No token provided',HttpStatus.BAD_REQUEST);

    const token = authHeader.split(' ')[1];
    if (!token) throw new HttpException('Invalid token format',HttpStatus.UNAUTHORIZED);

    try {
      // Verify JWT
      console.log(token);
      const payload = this.jwtService.verify(token);
      console.log('here');
      request.user = payload;

      // Get roles metadata (multiple roles supported)
      const requiredRoles = this.reflector.getAllAndOverride<string[]>(
        'roles',
        [context.getHandler(), context.getClass()],
      );
      console.log(requiredRoles, payload.role);

      // No roles defined → just JWT auth is enough
      if (!requiredRoles || requiredRoles.length === 0) return true;

      // Role validation
      if (!requiredRoles.includes(payload.role)) {
        throw new HttpException('Access denied: insufficient role',HttpStatus.FORBIDDEN);
      }
      return true;
    } catch (err) {
      throw new HttpException(`Invalid or expired token ${err}`,HttpStatus.UNAUTHORIZED);
    }
  }
}
