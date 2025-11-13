import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers.authorization;

    if (!authorization) throw new UnauthorizedException();

    let token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;
    
    console.log('---------------------------Authenticated user:', token);
    try {
      const payload = await this.jwtService.verifyAsync(token);

      request.user = {
        userId: payload.sub,
        email: payload.email,
        name: payload.name,
        role: payload.role, // ✅ single role
      };
      return true;
    } catch (e) {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
