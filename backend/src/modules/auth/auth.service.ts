import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Session } from '../../entities/session.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Session) private sessions: Repository<Session>,
    private jwtService: JwtService,
    private configService: ConfigService
  ) {}

  private async signTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m')
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', this.configService.get<string>('JWT_SECRET', 'secret'))
    });

    const session = this.sessions.create({
      refreshToken,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      user
    });
    await this.sessions.save(session);

    return { accessToken, refreshToken };
  }

  async register(payload: RegisterDto) {
    const existing = await this.users.findOne({ where: { email: payload.email } });
    if (existing) throw new ConflictException('E-posta zaten kayıtlı');

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = this.users.create({
      email: payload.email,
      passwordHash,
      name: payload.name
    });
    await this.users.save(user);
    const tokens = await this.signTokens(user);
    return { ...tokens, user };
  }

  async validateUser(email: string, password: string) {
    const user = await this.users.findOne({ where: { email } });
    if (!user) throw new UnauthorizedException('Geçersiz bilgiler');
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) throw new UnauthorizedException('Geçersiz bilgiler');
    return user;
  }

  async login(payload: LoginDto) {
    const user = await this.validateUser(payload.email, payload.password);
    const tokens = await this.signTokens(user);
    return { ...tokens, user };
  }

  async profile(userId: string) {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException('Token yok');
    try {
      await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', this.configService.get<string>('JWT_SECRET', 'secret'))
      });
    } catch (err) {
      throw new UnauthorizedException('Geçersiz refresh token');
    }
    const session = await this.sessions.findOne({ where: { refreshToken }, relations: ['user'] });
    if (!session || session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Oturum süresi doldu');
    }
    return {
      ...(await this.signTokens(session.user)),
      user: session.user
    };
  }
}
