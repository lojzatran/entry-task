import {CurrentUser} from '@nestjs/authentication';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import type {User} from '../users/user.entity.js';
import {toTodoResponse, type TodoResponse} from './todo.response.js';
import {
  type CreateTodo,
  createTodoSchema,
  type UpdateTodo,
  updateTodoSchema,
} from './todos.schemas.js';
import {TodosService} from './todos.service.js';

@Controller('todos')
export class TodosController {
  constructor(private readonly todos: TodosService) {}

  @Get()
  async list(@CurrentUser() user: User): Promise<TodoResponse[]> {
    return (await this.todos.list(user.id)).map(toTodoResponse);
  }

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body({schema: createTodoSchema}) body: CreateTodo
  ): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.create(user.id, body));
  }

  @Get(':key')
  async findOne(@CurrentUser() user: User, @Param('key') key: string): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.findOneByUserAndKey(user.id, key));
  }

  @Patch(':key')
  async update(
    @CurrentUser() user: User,
    @Param('key') key: string,
    @Body({schema: updateTodoSchema}) changes: UpdateTodo
  ): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.update(user.id, key, changes));
  }

  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: User, @Param('key') key: string): Promise<void> {
    await this.todos.remove(user.id, key);
  }
}
