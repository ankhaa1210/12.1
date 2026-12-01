import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/decorators';
import { Role, User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  assignees() {
    return this.repo.find({ select: { id: true, name: true }, order: { name: 'ASC' } });
  }

  async findOne(id: number, actor: AuthUser) {
    if (actor.role !== Role.ADMIN && actor.id !== id) throw new ForbiddenException();
    const u = await this.repo.findOne({ where: { id } });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async setRole(id: number, role: Role, actor: AuthUser) {
    if (id === actor.id) throw new BadRequestException('You cannot change your own role');
    const u = await this.repo.findOne({ where: { id } });
    if (!u) throw new NotFoundException('User not found');
    u.role = role;
    return this.repo.save(u);
  }
}
