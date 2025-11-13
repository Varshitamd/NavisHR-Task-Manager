import { ApiProperty } from '@nestjs/swagger';

export class CreateAuthDto {
  @ApiProperty({default: 'John Doe'})
  name: string;

  @ApiProperty({ default: 'jhon@gmail.com'})
  email: string;

  @ApiProperty({ default: '1234'})
  password: string;

  // @ApiProperty({ default: true})
  // isActive: boolean;

  // @ApiProperty({ default: 'user'}) 
  // role: string;

}
