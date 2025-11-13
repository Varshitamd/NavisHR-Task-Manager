import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray } from 'class-validator';

export class CreateTaskDto {
  @ApiProperty({ example: 'Prepare report' })
  @IsString()
  taskName: string;

  @ApiProperty({ example: 'Complete the month-end financial report' })
  @IsString()
  taskDesc: string;

  @ApiProperty({ example: '2025-11-10' })
  @IsString()
  startDate: string;

  @ApiProperty({ example: '2025-11-12' })
  @IsString()
  endDate: string;

  @ApiProperty({ example: 'user@gmail.com' })
  @IsString()
  assignTo: string;

  @ApiProperty({ example: 'todo', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ example: 'medium', required: false })
  @IsOptional()
  @IsString()
  priority?: string;

  /* ✅ Attachments added */
  @ApiProperty({
    type: [String],
    required: false,
    description: 'Uploaded attachment file names',
  })
  @IsOptional()
  @IsArray()
  attachments?: string[];
}
