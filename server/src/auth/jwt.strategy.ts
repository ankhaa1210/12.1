import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/decorators';
import { User } from '../entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, @InjectRepository(User) private users: Repository<User>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // NFR-01: expiration is verified
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Re-read the user so role changes / deleted users take effect immediately
  async validate(payload: { sub: number }): Promise<AuthUser | null> {
    const u = await this.users.findOne({ where: { id: payload.sub } });
    return u ? { id: u.id, email: u.email, role: u.role } : null;
  }
}
