import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Task } from './task.entity';

@Entity()
export class TaskLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** 
   * ✅ IMPORTANT FIX:
   * We REMOVE recursion by disabling eager loading.
   * Now TaskLog will NOT load Task inside it.
   */
  @ManyToOne(() => Task, (task) => task.uuid, {
    onDelete: 'CASCADE',
    eager: false,       // ✅ CRITICAL FIX — prevents infinite loop
    nullable: false,
  })
  @JoinColumn({ name: 'taskId' })
  task: Task;

  @Column()
  taskId: string;

  @Column()
  action: string;

  @Column()
  actor: string;

  @Column({ type: 'jsonb', nullable: true })
  details?: any;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
