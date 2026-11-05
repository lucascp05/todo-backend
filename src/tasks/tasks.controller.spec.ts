import { Test } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

describe('TasksController', () => {
  it('delegates task creation to the service', async () => {
    const create = jest.fn().mockResolvedValue({ id: 'id', title: 'Test' });
    const module = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: { create } }],
    }).compile();
    const controller = module.get(TasksController);
    expect(await controller.create({ title: 'Test' })).toEqual({
      id: 'id',
      title: 'Test',
    });
    expect(create).toHaveBeenCalledWith({ title: 'Test' });
  });
});
