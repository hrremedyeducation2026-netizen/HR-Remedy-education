import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // Bundle workspace packages (TypeScript sources); keep npm dependencies external.
  noExternal: [/^@hrri\//],
  external: ['argon2', 'sharp', '@aws-sdk/client-s3', 'mongoose', 'exceljs'],
});
