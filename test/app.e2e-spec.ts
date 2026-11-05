import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types';
import { TasksModule } from '../src/tasks/tasks.module';
import { Task } from '../src/tasks/entities/task.entity';

describe('Tasks HTTP (repository mocked; no database writes)', () => {
  let app: INestApplication<App>;
  const id = '550e8400-e29b-41d4-a716-446655440000';
  const rows = new Map<string, object>();
  beforeAll(async () => {
    const repository = {
      create: (dto: object) => ({ id, status: 'todo', ...dto }),
      save: (task: Task) => {
        rows.set(task.id, task);
        return Promise.resolve(task);
      },
      find: () => Promise.resolve([...rows.values()]),
      findOne: ({ where }: { where: { id: string } }) =>
        Promise.resolve(rows.get(where.id) ?? null),
      update: (key: string, dto: object) => {
        rows.set(key, { ...rows.get(key), ...dto });
        return Promise.resolve({});
      },
      delete: (key: string) => {
        rows.delete(key);
        return Promise.resolve({});
      },
    };
    const module = await Test.createTestingModule({ imports: [TasksModule] })
      .overrideProvider(getRepositoryToken(Task))
      .useValue(repository)
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
  });
  it('creates, lists, reads, moves, edits and deletes a task', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: '  Test  ' })
      .expect(201);
    expect(created.body).toMatchObject({ id, title: 'Test', status: 'todo' });
    const listed = await request(app.getHttpServer()).get('/tasks').expect(200);
    expect(listed.body).toHaveLength(1);
    await request(app.getHttpServer())
      .get('/tasks/' + id)
      .expect(200);
    const moved = await request(app.getHttpServer())
      .patch('/tasks/' + id)
      .send({ status: 'done' })
      .expect(200);
    expect(moved.body).toMatchObject({ status: 'done' });
    const edited = await request(app.getHttpServer())
      .patch('/tasks/' + id)
      .send({ title: 'Edited', description: 'Details' })
      .expect(200);
    expect(edited.body).toMatchObject({ title: 'Edited' });
    await request(app.getHttpServer())
      .delete('/tasks/' + id)
      .expect(200);
    await request(app.getHttpServer())
      .get('/tasks/' + id)
      .expect(404);
    await request(app.getHttpServer())
      .patch('/tasks/' + id)
      .send({ status: 'done' })
      .expect(404);
    await request(app.getHttpServer())
      .delete('/tasks/' + id)
      .expect(404);
  });
  it.each([
    {},
    { title: '' },
    { title: '   ' },
    { title: 1 },
    { title: null },
    { title: 'a'.repeat(256) },
    { title: 'Test', status: 'invalid' },
    { title: 'Test', id: 'injected' },
  ])('rejects invalid creation %j', async (body) => {
    await request(app.getHttpServer()).post('/tasks').send(body).expect(400);
  });
  it.each([
    { status: 'invalid' },
    { status: null },
    { title: null },
    { title: '   ' },
    {},
    { id: 'injected' },
  ])('rejects invalid update %j', async (body) => {
    await request(app.getHttpServer())
      .patch('/tasks/' + id)
      .send(body)
      .expect(400);
  });
  it('rejects malformed IDs before accessing the database', async () => {
    await request(app.getHttpServer()).get('/tasks/invalid').expect(400);
    await request(app.getHttpServer())
      .patch('/tasks/invalid')
      .send({ status: 'done' })
      .expect(400);
    await request(app.getHttpServer()).delete('/tasks/invalid').expect(400);
  });
});
