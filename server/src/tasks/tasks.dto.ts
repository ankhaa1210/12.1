import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString, IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min,
} from 'class-validator';
import { Priority, TaskStatus } from '../entities/task.entity';

export class CreateTaskDto {
  @ApiProperty({ example: 'Login page хөгжүүлэх' })
  @IsString() @IsNotEmpty() @MaxLength(255)
  title: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({ enum: Priority, default: Priority.MEDIUM })
  @IsOptional() @IsEnum(Priority)
  priority?: Priority;

  @ApiPropertyOptional({ example: '2026-12-31T00:00:00.000Z' })
  @IsOptional() @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ example: 2, description: 'User id of the assignee' })
  @IsOptional() @Type(() => Number) @IsInt()
  assignedTo?: number;
}

export class UpdateTaskDto {
  @ApiPropertyOptional()
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional() @IsString() @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ enum: Priority })
  @IsOptional() @IsEnum(Priority)
  priority?: Priority;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional() @IsDateString()
  dueDate?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional() @Type(() => Number) @IsInt()
  assignedTo?: number | null;
}

export class UpdateStatusDto {
  @ApiProperty({ enum: TaskStatus })
  @IsEnum(TaskStatus)
  status: TaskStatus;
}

export class QueryTasksDto {
  @ApiPropertyOptional({ description: 'Search in title' })
  @IsOptional() @IsString() @MaxLength(255)
  search?: string;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: Priority })
  @IsOptional() @IsEnum(Priority)
  priority?: Priority;

  @ApiPropertyOptional({ description: 'Assignee user id' })
  @IsOptional() @Type(() => Number) @IsInt()
  assignedTo?: number;

  @ApiPropertyOptional({ description: 'Only overdue (not DONE and past due date)' })
  @IsOptional() @Transform(({ value }) => value === true || value === 'true')
  overdue?: boolean;

  @ApiPropertyOptional({ enum: ['dueDate', 'createdAt'], default: 'createdAt' })
  @IsOptional() @IsIn(['dueDate', 'createdAt'])
  sortBy?: 'dueDate' | 'createdAt';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC' })
  @IsOptional() @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10, maximum: 50 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50)
  limit?: number;
}
