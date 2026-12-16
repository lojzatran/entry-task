import type {StandardSchemaV1} from '@standard-schema/spec';
import type {Violation} from './problem-details.schema.js';

/** Thrown by the global validation pipe when a request does not match its schema. */
export class RequestValidationError extends Error {
  readonly violations: Violation[];

  constructor(issues: readonly StandardSchemaV1.Issue[]) {
    super('The request is invalid.');
    this.violations = issues.map(toViolation);
  }
}

function toViolation(issue: StandardSchemaV1.Issue): Violation {
  const field = (issue.path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.');
  return field ? {field, message: issue.message} : {message: issue.message};
}
