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
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiParam,
} from '@nestjs/swagger';
import {ApiProblemResponse} from '../openapi/openapi.js';
import type {User} from '../users/user.entity.js';
import {toTodoResponse, type TodoResponse, todoResponseSchema} from './todo.response.js';
import {
  type CreateTodo,
  createTodoSchema,
  type UpdateTodo,
  updateTodoSchema,
} from './todos.schemas.js';
import {TodosService} from './todos.service.js';

const ApiTodoKey = () => ApiParam({name: 'key', example: 'ZEN00001'});

@Controller('todos')
@ApiCookieAuth()
@ApiProblemResponse(401, 'Not signed in.')
export class TodosController {
  constructor(private readonly todos: TodosService) {}

  @Get()
  @ApiOkResponse({
    description: 'Todos of the signed-in user, ordered by key.',
    standardSchema: todoResponseSchema,
    isArray: true,
  })
  async list(@CurrentUser() user: User): Promise<TodoResponse[]> {
    return (await this.todos.list(user.id)).map(toTodoResponse);
  }

  @Post()
  @ApiCreatedResponse({
    description: 'The new todo with its key.',
    standardSchema: todoResponseSchema,
  })
  @ApiProblemResponse(400, 'Invalid title or description.')
  async create(
    @CurrentUser() user: User,
    @Body({schema: createTodoSchema}) body: CreateTodo
  ): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.create(user.id, body));
  }

  @Get(':key')
  @ApiTodoKey()
  @ApiOkResponse({description: 'The todo.', standardSchema: todoResponseSchema})
  @ApiProblemResponse(404, 'No todo of the signed-in user has this key.')
  async findOne(@CurrentUser() user: User, @Param('key') key: string): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.findOneByUserAndKey(user.id, key));
  }

  @Patch(':key')
  @ApiTodoKey()
  @ApiOkResponse({description: 'The changed todo.', standardSchema: todoResponseSchema})
  @ApiProblemResponse(400, 'Invalid changes, or none.')
  @ApiProblemResponse(404, 'No todo of the signed-in user has this key.')
  async update(
    @CurrentUser() user: User,
    @Param('key') key: string,
    @Body({schema: updateTodoSchema}) changes: UpdateTodo
  ): Promise<TodoResponse> {
    return toTodoResponse(await this.todos.update(user.id, key, changes));
  }

  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiTodoKey()
  @ApiNoContentResponse({description: 'Deleted, or there was no such todo.'})
  async remove(@CurrentUser() user: User, @Param('key') key: string): Promise<void> {
    await this.todos.remove(user.id, key);
  }
}
