import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators';
import { CreateTaskDto, QueryTasksDto, UpdateStatusDto, UpdateTaskDto } from './tasks.dto';
import { TasksService } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing / invalid token (401)' })
@ApiForbiddenResponse({ description: 'No permission for this task (403)' })
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List with search, filter, sort and pagination' })
  list(@Query() q: QueryTasksDto, @CurrentUser() u: AuthUser) {
    return this.tasks.list(q, u);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Dashboard statistics (USER: own, ADMIN: all)' })
  stats(@CurrentUser() u: AuthUser) {
    return this.tasks.stats(u);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Task details' })
  @ApiNotFoundResponse({ description: 'Task not found (404)' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() u: AuthUser) {
    return this.tasks.findOne(id, u);
  }

  @Post()
  @ApiOperation({ summary: 'Create task (status starts as TODO, createdBy from JWT)' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() u: AuthUser) {
    return this.tasks.create(dto, u);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Change status (creator, assignee or ADMIN)' })
  setStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto, @CurrentUser() u: AuthUser) {
    return this.tasks.setStatus(id, dto.status, u);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit task (creator or ADMIN)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto, @CurrentUser() u: AuthUser) {
    return this.tasks.update(id, dto, u);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete task (creator or ADMIN)' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() u: AuthUser) {
    return this.tasks.remove(id, u);
  }
}
