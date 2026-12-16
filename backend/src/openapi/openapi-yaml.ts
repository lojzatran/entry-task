import type {OpenAPIObject} from '@nestjs/swagger';
import {fileURLToPath} from 'node:url';
import {format, resolveConfig} from 'prettier';
import {stringify} from 'yaml';

/** backend/openapi.yaml, the same path from src/ in tests and from dist/ after a build. */
export const OPENAPI_FILE = fileURLToPath(new URL('../../openapi.yaml', import.meta.url));

/** The document as committed: YAML formatted with the repository's Prettier config. */
export async function renderOpenApiYaml(document: OpenAPIObject): Promise<string> {
  const options = await resolveConfig(OPENAPI_FILE);
  return format(stringify(document, {lineWidth: 0}), {...options, parser: 'yaml'});
}
