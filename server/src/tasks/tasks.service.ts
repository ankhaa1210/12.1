import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthUser } from '../common/decorators';
import { Task, TaskStatus } from '../entities/task.entity';
import { Role, User } from '../entities/user.entity';
import { CreateTaskDto, QueryTasksDto, UpdateTaskDto } from './tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private tasks: Repository<Task>,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  // ---------- helpers ----------
  private isAdmin(u: AuthUser) {
    return u.role === Role.ADMIN;
  }
  private isOwner(t: Task, u: AuthUser) {
    return t.createdById === u.id;
  }
  private canView(t: Task, u: AuthUser) {
    return this.isAdmin(u) || t.createdById === u.id || t.assignedToId === u.id;
  }
  private canEdit(t: Task, u: AuthUser) {
    return this.isAdmin(u) || this.isOwner(t, u);
  }

  private shape(t: Task, u: AuthUser) {
    const overdue = !!t.dueDate && t.status !== TaskStatus.DONE && t.dueDate.getTime() < Date.now();
    return {
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      overdue,
      assignedTo: t.assignedTo ? { id: t.assignedTo.id, name: t.assignedTo.name } : null,
      createdBy: t.createdBy ? { id: t.createdBy.id, name: t.createdBy.name } : null,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      permissions: {
        canEdit: this.canEdit(t, u),
        canDelete: this.canEdit(t, u),
        canChangeStatus: this.canEdit(t, u) || t.assignedToId === u.id,
      },
    };
  }

  private scoped(qb: SelectQueryBuilder<Task>, u: AuthUser) {
    if (!this.isAdmin(u)) qb.andWhere('(t.createdById = :uid OR t.assignedToId = :uid)', { uid: u.id });
    return qb;
  }

  private async assertAssignee(id: number | null | undefined) {
    if (id === null || id === undefined) return;
    if (!(await this.users.exist({ where: { id } }))) throw new BadRequestException('Assignee not found');
  }

  private async load(id: number) {
    const t = await this.tasks.findOne({ where: { id }, relations: { assignedTo: true, createdBy: true } });
    if (!t) throw new NotFoundException('Task not found');
    return t;
  }

  // ---------- queries ----------
  async list(q: QueryTasksDto, u: AuthUser) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 10;
    const qb = this.tasks
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.assignedTo', 'a')
      .leftJoinAndSelect('t.createdBy', 'c');
    this.scoped(qb, u);

    if (q.search?.trim()) qb.andWhere('t.title LIKE :s', { s: `%${q.search.trim()}%` });
    if (q.status) qb.andWhere('t.status = :status', { status: q.status });
    if (q.priority) qb.andWhere('t.priority = :priority', { priority: q.priority });
    if (q.assignedTo) qb.andWhere('t.assignedToId = :assignee', { assignee: q.assignedTo });
    if (q.overdue) {
      qb.andWhere('t.dueDate < :now AND t.status <> :done', { now: new Date(), done: TaskStatus.DONE });
    }

    const sortCol = q.sortBy === 'dueDate' ? 't.dueDate' : 't.createdAt';
    qb.orderBy(sortCol, q.order ?? 'DESC').addOrderBy('t.id', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [rows, total] = await qb.getManyAndCount();
    return {
      items: rows.map((t) => this.shape(t, u)),
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async stats(u: AuthUser) {
    const qb = this.tasks
      .createQueryBuilder('t')
      .select('COUNT(*)', 'total')
      .addSelect(`SUM(CASE WHEN t.status = 'TODO' THEN 1 ELSE 0 END)`, 'todo')
      .addSelect(`SUM(CASE WHEN t.status = 'IN_PROGRESS' THEN 1 ELSE 0 END)`, 'inProgress')
      .addSelect(`SUM(CASE WHEN t.status = 'DONE' THEN 1 ELSE 0 END)`, 'done')
      .addSelect(`SUM(CASE WHEN t.status <> 'DONE' AND t.dueDate < :now THEN 1 ELSE 0 END)`, 'overdue')
      .setParameter('now', new Date());
    this.scoped(qb, u);
    const r = await qb.getRawOne();
    const n = (v: unknown) => Number(v ?? 0);
    return {
      total: n(r.total),
      todo: n(r.todo),
      inProgress: n(r.inProgress),
      done: n(r.done),
      overdue: n(r.overdue),
      scope: this.isAdmin(u) ? 'all' : 'mine',
    };
  }

  async findOne(id: number, u: AuthUser) {
    const t = await this.load(id);
    if (!this.canView(t, u)) throw new ForbiddenException('You do not have access to this task');
    return this.shape(t, u);
  }

  // ---------- commands ----------
  async create(dto: CreateTaskDto, u: AuthUser) {
    await this.assertAssignee(dto.assignedTo);
    const saved = await this.tasks.save(
      this.tasks.create({
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        priority: dto.priority,
        status: TaskStatus.TODO,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedToId: dto.assignedTo ?? null,
        createdById: u.id, // taken from the JWT, never from the body
      }),
    );
    return this.shape(await this.load(saved.id), u);
  }

  async update(id: number, dto: UpdateTaskDto, u: AuthUser) {
    const t = await this.load(id);
    if (!this.canView(t, u)) throw new ForbiddenException('You do not have access to this task');
    if (!this.canEdit(t, u)) throw new ForbiddenException('Only the creator or an ADMIN can edit this task');
    if (dto.assignedTo !== undefined) await this.assertAssignee(dto.assignedTo);

    if (dto.title !== undefined) t.title = dto.title.trim();
    if (dto.description !== undefined) t.description = dto.description?.trim() || null;
    if (dto.priority !== undefined) t.priority = dto.priority;
    if (dto.status !== undefined) t.status = dto.status;
    if (dto.dueDate !== undefined) t.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assignedTo !== undefined) {
      t.assignedToId = dto.assignedTo;
      t.assignedTo = null; // let the FK column win over the loaded relation
    }
    await this.tasks.save(t);
    return this.shape(await this.load(id), u);
  }

  async setStatus(id: number, status: TaskStatus, u: AuthUser) {
    const t = await this.load(id);
    const allowed = this.canEdit(t, u) || t.assignedToId === u.id;
    if (!allowed) throw new ForbiddenException('You cannot change the status of this task');
    await this.tasks.update(id, { status });
    return this.shape(await this.load(id), u);
  }

  async remove(id: number, u: AuthUser) {
    const t = await this.load(id);
    if (!this.canEdit(t, u)) throw new ForbiddenException('Only the creator or an ADMIN can delete this task');
    await this.tasks.delete(id);
    return { deleted: true, id };
  }
}
