import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Request,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { FilesInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import * as path from 'path';
import * as multer from 'multer';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

/* ---------------------------------------------------------
   ✅ File Upload Configuration
--------------------------------------------------------- */
const rootPath = path.resolve(__dirname, '..', '..');
const uploadDir = path.join(rootPath, 'uploads', 'tasks');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

/* ---------------------------------------------------------
   ✅ Controller Definition
--------------------------------------------------------- */
@ApiTags('Tasks')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  /* ---------------------------------------------------------
     ✅ CREATE TASK WITH FILES (Admin only)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Create a task with file uploads (Admin only)' })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  @Roles('admin')
  @Post('create-with-files')
  @UseInterceptors(FilesInterceptor('attachments', 10, { storage }))
  async createWithFiles(
    @Request() req,
    @Body() dto: CreateTaskDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const filenames = files?.map((f) => f.filename) ?? [];
    return this.taskService.createWithFiles(dto, req.user, filenames);
  }

  /* ---------------------------------------------------------
     ✅ CREATE TASK (JSON only)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Create a new task (JSON only, Admin only)' })
  @Roles('admin')
  @Post('create')
  create(@Request() req, @Body() dto: CreateTaskDto) {
    return this.taskService.create(dto, req.user);
  }

  /* ---------------------------------------------------------
     ✅ GET ALL TASKS (Admin only)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Get all tasks (Admin only)' })
  @Roles('admin')
  @Get('all')
  findAll() {
    return this.taskService.findAll();
  }

  /* ---------------------------------------------------------
     ✅ MY TASKS (Alias for "assigned-to-me")
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Get tasks assigned to the logged-in user' })
  @Roles('admin', 'user')
  @Get('my-tasks')
  findMyTasks(@Request() req) {
    return this.taskService.findAssignedTo(req.user.email);
  }

  /* ---------------------------------------------------------
     ✅ ASSIGNED TO ME (For current user)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Get tasks assigned to the logged-in user' })
  @Roles('admin', 'user')
  @Get('assigned-to-me')
  findAssignedToMe(@Request() req) {
    return this.taskService.findAssignedTo(req.user.email);
  }

  /* ---------------------------------------------------------
     ✅ ASSIGNED BY ME (Created by current user)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Get tasks assigned by the logged-in user' })
  @Roles('admin', 'user')
  @Get('assigned-by-me')
  findAssignedByMe(@Request() req) {
    return this.taskService.findAssignedBy(req.user.email);
  }

  /* ---------------------------------------------------------
     ✅ UPDATE TASK (Admin only)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Update a task (Admin only)' })
  @Roles('admin')
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Request() req) {
    console.log(";;;------------------------ ", dto, "----------------id is ", id)
    return this.taskService.update(id, dto, req.user);
  }

  /* ---------------------------------------------------------
     ✅ DELETE TASK (Admin only)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Delete a task (Admin only)' })
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.taskService.remove(id, req.user);
  }

  /* ---------------------------------------------------------
     ✅ GET TASK HISTORY
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Get the full history of a task' })
  @ApiResponse({ status: 200, description: 'Returns the complete task history' })
  @Roles('admin', 'user')
  @Get(':id/history')
  async getHistory(@Param('id') id: string) {
    return this.taskService.getHistory(id);
  }

  /* ---------------------------------------------------------
     ✅ TRANSFER TASK (Placeholder for future)
  --------------------------------------------------------- */
  @ApiOperation({ summary: 'Transfer task to another teammate (Coming soon)' })
  @Roles('admin', 'user')
  @Put(':id/transfer')
  async transferTask() {
    return { message: 'Transfer endpoint not implemented yet.' };
  }
}
