import type { CodegenConfig } from '@graphql-codegen/cli'
import { GRAPHQL_ENDPOINT } from './src/config/api'

const config: CodegenConfig = {
  overwrite: true,
  schema: GRAPHQL_ENDPOINT,
  documents: 'src/graphql/**/*.gql',
  generates: {
    'src/generated/graphql.tsx': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-apollo',
        'fragment-matcher',
      ]
    }
  },
  hooks: {
    afterAllFileWrite: ['npx biome format --write src/generated/graphql.tsx']
  }
}

export default config