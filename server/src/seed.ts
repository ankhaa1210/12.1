import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { dbOptions, ensureDatabase } from './common/database';
import { Priority, Task, TaskStatus } from './entities/task.entity';
import { Role, User } from './entities/user.entity';

async function main() {
  await ensureDatabase();
  const ds = await new DataSource(dbOptions()).initialize(); // runs migrations
  const users = ds.getRepository(User);
  const tasks = ds.getRepository(Task);

  if ((await users.count()) > 0) {
    console.log('Database already has data – seed skipped.');
    await ds.destroy();
    return;
  }

  const hash = (p: string) => bcrypt.hash(p, 10);
  const [admin, u1, u2] = await users.save([
    users.create({ name: 'Admin', email: 'admin@example.com', passwordHash: await hash('AdminPass123!'), role: Role.ADMIN }),
    users.create({ name: 'User 1', email: 'user1@example.com', passwordHash: await hash('UserPass123!'), role: Role.USER }),
    users.create({ name: 'User 2', email: 'user2@example.com', passwordHash: await hash('UserPass123!'), role: Role.USER }),
  ]);

  const day = 86_400_000;
  const due = (d: number) => new Date(Date.now() + d * day);
  const rows: Partial<Task>[] = [
    { title: 'Login page хөгжүүлэх', status: TaskStatus.TODO, priority: Priority.HIGH, assignedToId: u1.id, createdById: admin.id, dueDate: due(5) },
    { title: 'REST API холбох', status: TaskStatus.IN_PROGRESS, priority: Priority.MEDIUM, assignedToId: u2.id, createdById: admin.id, dueDate: due(7) },
    { title: 'Database schema', status: TaskStatus.DONE, priority: Priority.LOW, assignedToId: u1.id, createdById: admin.id, dueDate: due(-3) },
    { title: 'Dashboard статистик', status: TaskStatus.TODO, priority: Priority.MEDIUM, assignedToId: u2.id, createdById: u1.id, dueDate: due(10) },
    { title: 'Swagger документ бичих', status: TaskStatus.IN_PROGRESS, priority: Priority.LOW, assignedToId: u1.id, createdById: u1.id, dueDate: due(3) },
    { title: 'Хугацаа хэтэрсэн даалгавар', status: TaskStatus.TODO, priority: Priority.HIGH, assignedToId: u2.id, createdById: u2.id, dueDate: due(-2) },
    { title: 'README бичих', status: TaskStatus.DONE, priority: Priority.LOW, assignedToId: u2.id, createdById: u2.id, dueDate: due(-5) },
    { title: 'Unit тест бичих', status: TaskStatus.TODO, priority: Priority.MEDIUM, assignedToId: u1.id, createdById: admin.id, dueDate: due(14) },
    { title: 'UI засвар', status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, assignedToId: u2.id, createdById: admin.id, dueDate: due(2) },
    { title: 'Demo бэлтгэх', status: TaskStatus.TODO, priority: Priority.MEDIUM, assignedToId: null, createdById: admin.id, dueDate: due(20) },
  ];
  await tasks.save(rows.map((r) => tasks.create(r)));

  console.log('Seeded: 1 ADMIN, 2 USER, 10 tasks');
  console.log('  admin@example.com / AdminPass123!');
  console.log('  user1@example.com / UserPass123!');
  console.log('  user2@example.com / UserPass123!');
  await ds.destroy();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
