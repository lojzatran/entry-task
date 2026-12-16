import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {TodoKeyGenerator} from './todo-key.generator.js';
import {Todo} from './todo.entity.js';
import {TodosController} from './todos.controller.js';
import {TodosService} from './todos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Todo])],
  controllers: [TodosController],
  providers: [TodosService, TodoKeyGenerator],
})
export class TodosModule {}
