import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Task } from './entities/task.entity';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;
  const task = { id: 'id', title: 'Test', status: 'todo' };
  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useValue: repository },
      ],
    }).compile();
    service = module.get(TasksService);
  });
  it('creates and saves a task', async () => {
    repository.create.mockReturnValue(task);
    repository.save.mockResolvedValue(task);
    expect(await service.create({ title: 'Test' })).toEqual(task);
    expect(repository.create).toHaveBeenCalledWith({ title: 'Test' });
    expect(repository.save).toHaveBeenCalledWith(task);
  });
  it('lists tasks', async () => {
    repository.find.mockResolvedValue([task]);
    expect(await service.findAll()).toEqual([task]);
  });
  it('rejects missing tasks', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    await expect(service.update('missing', { title: 'New' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
    expect(repository.delete).not.toHaveBeenCalled();
  });
  it('updates status and returns the updated task', async () => {
    repository.findOne
      .mockResolvedValueOnce(task)
      .mockResolvedValueOnce({ ...task, status: 'done' });
    expect(await service.update('id', { status: 'done' })).toEqual({
      ...task,
      status: 'done',
    });
    expect(repository.update).toHaveBeenCalledWith('id', { status: 'done' });
  });
  it('rejects empty updates', async () => {
    await expect(service.update('id', {})).rejects.toThrow(BadRequestException);
    expect(repository.update).not.toHaveBeenCalled();
  });
  it('deletes existing tasks', async () => {
    repository.findOne.mockResolvedValue(task);
    await service.remove('id');
    expect(repository.delete).toHaveBeenCalledWith('id');
  });
});
