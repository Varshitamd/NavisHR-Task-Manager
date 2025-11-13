import { ApiProperty } from '@nestjs/swagger';

export class LoginAuthDto {
  @ApiProperty({ default: 'admin@example.com' })
  email: string;

  @ApiProperty({ default: '1234' })
  password: string;
}
