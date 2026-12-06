// ────────────────────────────────────────────────────────────────────────────
// DOCS ROUTER
// Serves the API documentation (task #33).
//
//   GET /openapi.yaml → the OpenAPI 3.1 specification (docs/openapi.yaml)
//   GET /docs         → Scalar API Reference, rendered from /openapi.yaml
//
// Both routes are public and read-only: they expose the contract of the API,
// never data, so they intentionally skip checkApiKey / authAppVerifyToken.
// The interactive client in /docs still sends the apikey and Bearer token
// that the reader types in, exactly like any other client.
//
// Mounted at the server root (see src/api.js), outside /api/v1.
// ────────────────────────────────────────────────────────────────────────────

// Import the Router class from Express to create an isolated routing instance
import { Router } from 'express';
// Node helpers to build an absolute path to the specification file
import path from 'path';
import { fileURLToPath } from 'url';
// Express middleware that renders the Scalar API Reference page
import { apiReference } from '@scalar/express-api-reference';

// Absolute path to docs/openapi.yaml, independent of the working directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OPENAPI_FILE = path.resolve(__dirname, '..', '..', 'docs', 'openapi.yaml');

// Create a new Router instance dedicated to the documentation
const docsRouter = Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /openapi.yaml  →  Raw OpenAPI 3.1 specification
// ─────────────────────────────────────────────────────────────────────────────
docsRouter.get('/openapi.yaml', (req, res, next) => {
  // Set the YAML media type explicitly so every client parses it the same way
  res.type('application/yaml; charset=utf-8');
  res.sendFile(OPENAPI_FILE, (error) => {
    if (error) next(error);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /docs  →  Interactive documentation (Scalar API Reference)
// ─────────────────────────────────────────────────────────────────────────────
docsRouter.get(
  '/docs',
  apiReference({
    // Relative URL: the page loads the spec from the same server that serves it
    url: '/openapi.yaml',
    // Browser tab title
    pageTitle: 'Certificate Application API — Documentación',
  })
);

// Export the configured router for registration in src/api.js
export default docsRouter;
