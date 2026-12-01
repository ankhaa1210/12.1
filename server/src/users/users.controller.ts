import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser, Roles } from '../common/decorators';
import { Role } from '../entities/user.entity';
import { UpdateRoleDto } from './users.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all users (ADMIN)' })
  @ApiForbiddenResponse({ description: 'Not an ADMIN (403)' })
  findAll() {
    return this.users.findAll();
  }

  @Get('assignees')
  @ApiOperation({ summary: 'Limited list (id, name) for choosing an assignee' })
  assignees() {
    return this.users.assignees();
  }

  @Get(':id')
  @ApiOperation({ summary: 'User details (ADMIN or self)' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser) {
    return this.users.findOne(id, actor);
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Change role (ADMIN)' })
  setRole(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto, @CurrentUser() actor: AuthUser) {
    return this.users.setRole(id, dto.role, actor);
  }
}
