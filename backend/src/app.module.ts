import {Module} from '@nestjs/common';
import {AuthModule} from './auth/auth.module.js';
import {ConfigModule} from './config/config.module.js';
import {DatabaseModule} from './database/database.module.js';
import {TodosModule} from './todos/todos.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, AuthModule, TodosModule],
})
export class AppModule {}
