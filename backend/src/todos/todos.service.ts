import {Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {DataSource, Repository} from 'typeorm';
import {TodoKeyGenerator} from './todo-key.generator.js';
import {Todo} from './todo.entity.js';
import type {CreateTodo, UpdateTodo} from './todos.schemas.js';

/** Every query is scoped to the user, so another user's todo is simply not found (404). */
@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo) private readonly todos: Repository<Todo>,
    private readonly dataSource: DataSource,
    private readonly keys: TodoKeyGenerator
  ) {}

  list(userId: string): Promise<Todo[]> {
    return this.todos.find({where: {userId}, order: {key: 'ASC'}});
  }

  create(userId: string, {title, description}: CreateTodo): Promise<Todo> {
    // Counter and todo in one transaction: if the insert fails, the counter goes back too.
    return this.dataSource.transaction(async (manager) => {
      const todo = manager.create(Todo, {
        userId,
        key: await this.keys.next(manager, userId),
        title,
        description: description || null,
        completed: false,
      });
      await manager.insert(Todo, todo);
      return todo;
    });
  }

  async findOneByUserAndKey(userId: string, key: string): Promise<Todo> {
    const todo = await this.todos.findOneBy({userId, key});
    if (!todo) {
      throw new NotFoundException('Todo not found.');
    }
    return todo;
  }

  async update(userId: string, key: string, changes: UpdateTodo): Promise<Todo> {
    const todo = await this.findOneByUserAndKey(userId, key);
    this.todos.merge(todo, {
      ...changes,
      ...('description' in changes && {description: changes.description || null}),
    });
    return this.todos.save(todo);
  }

  async remove(userId: string, key: string): Promise<void> {
    await this.todos.delete({userId, key});
  }
}
