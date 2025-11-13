// src/task/task.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from './entities/task.entity';
import { TaskLog } from './entities/task-log.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,

    @InjectRepository(TaskLog)
    private readonly logRepo: Repository<TaskLog>,
  ) {}

  /* ---------------------------------------------------------
     ✅ LOGGING: Record a history entry
  --------------------------------------------------------- */
  private async recordLog(
    taskId: string,
    action: string,
    actor: string,
    details?: any,
  ) {
    const log = this.logRepo.create({
      taskId,
      action,
      actor,
      details: details || {},
    });
    await this.logRepo.save(log);
  }

  /* ---------------------------------------------------------
     ✅ DIFF FUNCTION: Track field-level changes
  --------------------------------------------------------- */
  private diff(oldObj: any, newObj: any) {
    const changes = {};
    Object.keys(newObj).forEach((key) => {
      if (newObj[key] !== undefined && oldObj[key] !== newObj[key]) {
        changes[key] = {
          from: oldObj[key] ?? null,
          to: newObj[key],
        };
      }
    });
    return changes;
  }

  /* ---------------------------------------------------------
     ✅ CREATE WITH FILES
  --------------------------------------------------------- */
  async createWithFiles(dto: CreateTaskDto, user: any, attachments: string[]) {
    const task = this.taskRepo.create({
      ...dto,
      assignedBy: user.email,
      attachments,
    });

    const saved = await this.taskRepo.save(task);

    await this.recordLog(saved.uuid, 'CREATED', user.email, {
      taskName: { from: null, to: saved.taskName },
      taskDesc: { from: null, to: saved.taskDesc },
      assignTo: { from: null, to: saved.assignTo },
      startDate: { from: null, to: saved.startDate },
      endDate: { from: null, to: saved.endDate },
      status: { from: null, to: saved.status },
      priority: { from: null, to: saved.priority },
      remarks: { from: null, to: saved.remarks },
      attachments: { from: null, to: attachments },
    });

    return saved;
  }

  /* ---------------------------------------------------------
     ✅ CREATE (JSON ONLY)
  --------------------------------------------------------- */
  async create(dto: CreateTaskDto, user: any) {
    const task = this.taskRepo.create({
      ...dto,
      assignedBy: user.email,
    });

    const saved = await this.taskRepo.save(task);

    await this.recordLog(saved.uuid, 'CREATED', user.email, {
      taskName: { from: null, to: saved.taskName },
      taskDesc: { from: null, to: saved.taskDesc },
      assignTo: { from: null, to: saved.assignTo },
      startDate: { from: null, to: saved.startDate },
      endDate: { from: null, to: saved.endDate },
      status: { from: null, to: saved.status },
      priority: { from: null, to: saved.priority },
      remarks: { from: null, to: saved.remarks },
    });

    return saved;
  }

  /* ---------------------------------------------------------
     ✅ GET ALL TASKS
     Admin → all tasks
     Normal user → only their assigned ones
  --------------------------------------------------------- */
  async findAll(user?: any) {
    if (user?.role === 'admin') {
      return this.taskRepo.find({ order: { createdAt: 'DESC' } });
    }
    return this.taskRepo.find({
      where: [{ assignTo: user?.email }, { assignedBy: user?.email }],
      order: { createdAt: 'DESC' },
    });
  }

  /* ---------------------------------------------------------
     ✅ FIND TASKS BY USER ID (Legacy)
  --------------------------------------------------------- */
  async findByUserId(email: string) {
    return this.taskRepo.find({
      where: { assignTo: email },
      order: { createdAt: 'DESC' },
    });
  }

  /* ---------------------------------------------------------
     ✅ FIND TASKS ASSIGNED *BY* THIS USER
  --------------------------------------------------------- */
  async findAssignedBy(email: string) {
    return this.taskRepo.find({
      where: { assignedBy: email },
      order: { createdAt: 'DESC' },
    });
  }

  /* ---------------------------------------------------------
     ✅ FIND TASKS ASSIGNED *TO* THIS USER
  --------------------------------------------------------- */
  async findAssignedTo(email: string) {
    return this.taskRepo.find({
      where: { assignTo: email },
      order: { createdAt: 'DESC' },
    });
  }

  /* ---------------------------------------------------------
     ✅ FIND ONE TASK
  --------------------------------------------------------- */
  async findOne(id: string) {
    return this.taskRepo.findOneBy({ uuid: id });
  }

  /* ---------------------------------------------------------
     ✅ UPDATE TASK (with field diff tracking)
  --------------------------------------------------------- */
  // async update(id: string, dto: UpdateTaskDto, user: any) {
  //   const task = await this.taskRepo.findOneBy({ uuid: id });

  //   if (!task) return { success: false, message: 'Task not found' };

  //   if (user.role !== 'admin' && task.assignedBy !== user.email) {
  //     return { success: false, message: 'You cannot edit this task' };
  //   }

  //   const changes = this.diff(task, dto);
  //   await this.taskRepo.update(id, dto);

  //   if (Object.keys(changes).length > 0) {
  //     await this.recordLog(id, 'UPDATED', user.email, changes);
  //   }

  //   return { success: true };
  // }

  async update(id: string, dto: UpdateTaskDto, user: any) {
  const task = await this.taskRepo.findOneBy({ uuid: id });

  if (!task) {
    return { success: false, message: 'Task not found' };
  }

  // ✅ Allow admin or the user who created / was assigned the task
  const canEdit =
    user.role === 'admin' ||
    task.assignedBy?.toLowerCase() === user.email.toLowerCase() ||
    task.assignTo?.toLowerCase() === user.email.toLowerCase();

  if (!canEdit) {
    return { success: false, message: 'You cannot edit this task' };
  }
  // ✅ Only update real task fields (assignedBy should never change)
  const cleanDto: Partial<Task> = {
    taskName: dto.taskName,
    taskDesc: dto.taskDesc,
    assignTo: dto.assignTo,
    startDate: dto.startDate,
    endDate: dto.endDate,
    status: dto.status,
    priority: dto.priority,
    remarks: dto.remarks,
  };

  const changes = this.diff(task, cleanDto);

  await this.taskRepo.update({ uuid: id }, cleanDto);

  if (Object.keys(changes).length > 0) {
    await this.recordLog(id, 'UPDATED', user.email, changes);
  }

  return { success: true, message: 'Task updated successfully' };
}

  
  /* ---------------------------------------------------------
     ✅ UPDATE STATUS
  --------------------------------------------------------- */
  async updateStatus(id: string, status: string, user: any) {
    const task = await this.taskRepo.findOneBy({ uuid: id });
    if (!task) return { success: false, message: 'Task not found' };

    if (task.status === status) return { success: true };

    const changes = { status: { from: task.status, to: status } };
    task.status = status;

    await this.taskRepo.save(task);
    await this.recordLog(id, 'STATUS_CHANGED', user.email, changes);

    return { success: true };
  }

  /* ---------------------------------------------------------
     ✅ DELETE TASK
  --------------------------------------------------------- */
  async remove(id: string, user: any) {
    const task = await this.taskRepo.findOneBy({ uuid: id });
    if (!task) return { success: false, message: 'Task not found' };

    // ✅ Allow admin or the task creator to delete
    const canDelete = 
      user.role === 'admin' ||
      task.assignedBy?.toLowerCase() === user.email.toLowerCase();

    if (!canDelete) {
      return { success: false, message: 'You cannot delete this task' };
    }

    // ✅ FIXED: Record the deletion log BEFORE deleting the task
    await this.recordLog(id, 'DELETED', user.email);
    await this.taskRepo.delete({ uuid: id });

    return { success: true, message: 'Task deleted successfully' };
  }

  /* ---------------------------------------------------------
     ✅ TRANSFER TASK TO ANOTHER USER
  --------------------------------------------------------- */
  async transferTask(id: string, newAssignee: string, user: any) {
    const task = await this.taskRepo.findOneBy({ uuid: id });

    if (!task) {
      return { success: false, message: 'Task not found' };
    }

    // ✅ Only admin or task creator can transfer
    const canTransfer =
      user.role === 'admin' ||
      task.assignedBy?.toLowerCase() === user.email.toLowerCase();

    if (!canTransfer) {
      return { success: false, message: 'Only admin or task creator can transfer this task' };
    }

    const oldAssignee = task.assignTo;
    task.assignTo = newAssignee;

    await this.taskRepo.save(task);

    // ✅ Log the transfer
    await this.recordLog(id, 'TRANSFERRED', user.email, {
      assignTo: { from: oldAssignee, to: newAssignee },
    });

    return { success: true, message: `Task transferred from ${oldAssignee} to ${newAssignee}` };
  }

  /* ---------------------------------------------------------
     ✅ GET FULL HISTORY
  --------------------------------------------------------- */
  async getHistory(taskId: string) {
    return this.logRepo.find({
      where: { taskId },
      order: { createdAt: 'DESC' },
    });
  }
}
