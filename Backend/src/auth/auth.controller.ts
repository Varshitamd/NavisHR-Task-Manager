import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';

import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

import { Public } from './decorators/public.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

@ApiTags('Auth') // ✅ Group in Swagger
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /* =====================================================
     ✅ PUBLIC — SIGNUP
  ===================================================== */
  @Public()
  @Post('signup')
  @ApiOperation({ summary: 'Create a new user account (Public)' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  signup(@Body() dto: CreateAuthDto) {
    return this.authService.create(dto);
  }

  /* =====================================================
     ✅ PUBLIC — LOGIN
  ===================================================== */
  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login and get JWT token (Public)' })
  @ApiResponse({ status: 200, description: 'User logged in successfully' })
  async login(@Body() dto: LoginAuthDto) {
    const result = await this.authService.login(dto);
    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  /* =====================================================
     ✅ PROTECTED — ADMIN ONLY ROUTES
     ✅ JWT REQUIRED
  ===================================================== */

  @ApiBearerAuth('JWT-auth') // ✅ Tell Swagger token required
  @Roles('admin')
  @Get('all')
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200 })
  findAll() {
    return this.authService.findAll();
  }

  @ApiBearerAuth('JWT-auth')
  @Roles('admin')
  @Get(':id')
  @ApiOperation({ summary: 'Get user details by ID (Admin only)' })
  @ApiResponse({ status: 200 })
  findOne(@Param('id') id: string) {
    return this.authService.findOne(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Roles('admin')
  @Put(':id')
  @ApiOperation({ summary: 'Update a user (Admin only)' })
  @ApiResponse({ status: 200 })
  update(@Param('id') id: string, @Body() dto: UpdateAuthDto) {
    return this.authService.update(id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user (Admin only)' })
  @ApiResponse({ status: 200 })
  remove(@Param('id') id: string) {
    return this.authService.remove(id);
  }
}
