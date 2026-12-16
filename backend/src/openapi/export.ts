// Development tool behind `npm run openapi:export`; prettier and yaml are dev dependencies.
import {NestFactory} from '@nestjs/core';
import {writeFile} from 'node:fs/promises';
import {AppModule} from '../app.module.js';
import {configureApp} from '../app.setup.js';
import {buildOpenApiDocument} from './openapi.js';
import {OPENAPI_FILE, renderOpenApiYaml} from './openapi-yaml.js';

// Preview mode only reads the module graph and routes, so no database or env is needed.
const app = await NestFactory.create(AppModule, {preview: true, logger: ['error']});
configureApp(app);
await writeFile(OPENAPI_FILE, await renderOpenApiYaml(buildOpenApiDocument(app)));
await app.close();
console.log(`Wrote ${OPENAPI_FILE}`);
