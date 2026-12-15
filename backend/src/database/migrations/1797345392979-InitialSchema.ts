import {MigrationInterface, QueryRunner} from 'typeorm';

export class InitialSchema1797345392979 implements MigrationInterface {
  name = 'InitialSchema1797345392979';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL, "username" character varying(64) NOT NULL, "password_hash" character varying(255) NOT NULL, "todo_sequence" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_users_username" UNIQUE ("username"), CONSTRAINT "pk_users" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "todos" ("id" uuid NOT NULL, "user_id" uuid NOT NULL, "key" character varying(32) NOT NULL, "title" character varying(255) NOT NULL, "description" text, "completed" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_todos_user_key" UNIQUE ("user_id", "key"), CONSTRAINT "pk_todos" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `ALTER TABLE "todos" ADD CONSTRAINT "fk_todos_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "todos" DROP CONSTRAINT "fk_todos_user"`);
    await queryRunner.query(`DROP TABLE "todos"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
