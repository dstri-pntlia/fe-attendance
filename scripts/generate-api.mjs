// Generates src/core/types/generated/schema.ts from the backend OpenAPI document.
// OPENAPI_URL comes from the environment (.env.local / .env are loaded by the npm script).
// The generated file is committed so the app builds and type-checks without a running backend.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import openapiTS, { astToString } from 'openapi-typescript'

const url = process.env.OPENAPI_URL
if (!url) {
  console.error('OPENAPI_URL is not set. Copy .env.example to .env.local and fill it in.')
  process.exit(1)
}

const output = 'src/core/types/generated/schema.ts'
const banner = `/**
 * GENERATED FILE: do not edit by hand.
 * Source: ${url}
 * Regenerate with \`npm run generate:api\` after a backend contract change.
 */
`

try {
  const ast = await openapiTS(new URL(url))
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, banner + astToString(ast))
  console.log(`Wrote ${output} from ${url}`)
} catch (error) {
  console.error(`Could not generate API types from ${url}. Is the backend running?`)
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
