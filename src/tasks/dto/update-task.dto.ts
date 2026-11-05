// utilitário que permite reutilizar DTOs
import { PartialType } from '@nestjs/mapped-types';

// importa o DTO de criação
import { CreateTaskDto } from './create-task.dto';
import { IsIn, ValidateIf } from 'class-validator';

// cria DTO de atualização com campos opcionais
export class UpdateTaskDto extends PartialType(CreateTaskDto, {
  skipNullProperties: false,
}) {
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(['todo', 'doing', 'done'])
  status?: 'todo' | 'doing' | 'done';
}
