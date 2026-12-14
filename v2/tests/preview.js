import { cpSync } from 'node:fs'
import { preview } from 'vite'

// Le scénario de mise à jour ne modifie que cette copie temporaire.
cpSync('dist', '.test-site', { recursive: true })
await preview({ build: { outDir: '.test-site' } })
