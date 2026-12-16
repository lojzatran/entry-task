import {ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger} from '@nestjs/common';
import type {Response} from 'express';
import {STATUS_CODES} from 'node:http';
import {KeySpaceExhaustedError} from '../todos/todo-key.js';
import {RequestValidationError, type Violation} from './request-validation.error.js';

/** RFC 9457 (formerly 7807) problem details body. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  violations?: Violation[];
}

/** The single place where errors become HTTP responses, always as application/problem+json. */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const problem = this.toProblem(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(problem.status)
      .type('application/problem+json')
      .json(problem);
  }

  private toProblem(exception: unknown): ProblemDetails {
    if (exception instanceof RequestValidationError) {
      return problem(400, exception.message, {violations: exception.violations});
    }
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      return problem(exception.getStatus(), exception.message);
    }
    if (exception instanceof KeySpaceExhaustedError) {
      // Needs an operator (more digits in the config), so it is logged, but the client may know.
      this.logger.error(exception.message);
      return problem(500, exception.message);
    }

    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    return problem(500);
  }
}

function problem(
  status: number,
  detail?: string,
  extra?: Pick<ProblemDetails, 'violations'>
): ProblemDetails {
  const title = STATUS_CODES[status] ?? 'Error';
  return {
    type: 'about:blank',
    title,
    status,
    ...(detail && detail !== title ? {detail} : {}),
    ...extra,
  };
}
