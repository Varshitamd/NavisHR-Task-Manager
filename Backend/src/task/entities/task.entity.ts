// src/task/entities/task.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @Column()
  taskName: string;

  @Column()
  taskDesc: string;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column()
  assignTo: string; // user id (email)

  @Column()
  assignedBy: string; // admin id (email)

  @Column({ default: 'todo' })
  status: string;

  @Column({ default: 'medium' })
  priority: string;

  // ✅ Remarks/Notes field
  @Column({ nullable: true })
  remarks?: string;

  // ✅ Attachments stored as array of filenames
  @Column('simple-array', { nullable: true })
  attachments?: string[];

  // ✅ NEW — JSON History Log
  @Column({ type: 'jsonb', default: () => "'[]'" })
  logs: {
    action: string;        // Created, Updated, Status Changed, etc.
    changes?: any;         // List of changed fields
    actor: string;         // email of user performing the action
    timestamp: string;     // iso date
  }[];

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
