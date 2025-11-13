import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';

import { Auth } from './entities/auth.entity';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth)
    private authRepo: Repository<Auth>,

    private jwtService: JwtService,
  ) {}

  // ✅ SIGNUP
  async create(dto: CreateAuthDto): Promise<Auth> {
    try {
      console.log("🔍 Signup attempt with dto:", dto);

      // Check if user already exists
      const existingUser = await this.authRepo.findOneBy({ email: dto.email });
      if (existingUser) {
        throw new InternalServerErrorException('Email already registered');
      }

      const user = { ...dto, role: "user" };
      console.log("📝 Creating user:", user);
      
      const savedUser = await this.authRepo.save(user);
      console.log("✅ User created successfully:", savedUser);
      
      return savedUser;
    } catch (error) {
      console.error("❌ Signup error:", error.message, error);
      throw new InternalServerErrorException(error.message || 'Signup failed');
    }
  }

  // ✅ LOGIN
  async login(dto: LoginAuthDto): Promise<{ user: Auth; accessToken: string }> {
    const user = await this.authRepo.findOneBy({ email: dto.email });
    if (!user) throw new NotFoundException('User not found');
    if (user.password !== dto.password)
      throw new UnauthorizedException('Wrong password');

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return { user, accessToken };
  }

  // ✅ Get all users
  findAll() {
    return this.authRepo.find();
  }

  // ✅ Get one user
  findOne(id: string) {
    return this.authRepo.findOneBy({ id });
  }

  // ✅ Update
  async update(id: string, dto: Partial<Auth>) {
    await this.authRepo.update(id, dto);
    return this.authRepo.findOneBy({ id });
  }

  // ✅ Delete
  async remove(id: string) {
    await this.authRepo.delete(id);
  }
}
