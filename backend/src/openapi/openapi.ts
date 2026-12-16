import type {INestApplication} from '@nestjs/common';
import {
  ApiResponse,
  DocumentBuilder,
  getSchemaPath,
  type OpenAPIObject,
  type SchemaObject,
  SwaggerModule,
} from '@nestjs/swagger';
import {z} from 'zod';
import {problemDetailsSchema} from '../errors/problem-details.schema.js';

/** The default cookie name of @nestjs/authentication sessions. */
const SESSION_COOKIE = '__Host-sid';

const PROBLEM_DETAILS = 'ProblemDetails';

/**
 * An error response as ProblemDetailsFilter sends it. Given as `content` rather than as a schema,
 * because Swagger would label a schema with the method's `application/json`.
 */
export function ApiProblemResponse(status: number, description: string) {
  return ApiResponse({
    status,
    description,
    content: {'application/problem+json': {schema: {$ref: getSchemaPath(PROBLEM_DETAILS)}}},
  });
}

/**
 * The OpenAPI document of the app as configureApp() set it up, so paths carry the /api prefix.
 * Served by Swagger UI and written to openapi.yaml by the export, which makes the two identical.
 */
export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Zentask API')
    .setDescription(
      'Todos of the signed-in user. Sign in with /api/auth/login or /api/auth/register; ' +
        'the session lives in an HttpOnly cookie. Errors are RFC 9457 problem details.'
    )
    .setVersion('1.0.0')
    .addCookieAuth(SESSION_COOKIE)
    .build();
  // Not used by any handler, so it is not collected from the decorators; registered here once.
  const problemDetails = z.toJSONSchema(problemDetailsSchema, {target: 'openapi-3.0'});
  return SwaggerModule.createDocument(app, {
    ...config,
    components: {
      ...config.components,
      schemas: {[PROBLEM_DETAILS]: problemDetails as SchemaObject},
    },
  });
}
