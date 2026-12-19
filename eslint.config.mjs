import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist/**', 'coverage/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  {
    files: ['src/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'axios',
              message: 'The /contracts entrypoint must not depend on axios.',
            },
          ],
          patterns: [
            {
              group: ['**/client', '**/client/**', '@client', '@client/**'],
              message: 'The /contracts entrypoint must not import from /client.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/client/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'window',
          message: 'Inject callbacks via configuration instead of accessing window directly.',
        },
        {
          name: 'document',
          message: 'Inject callbacks via configuration instead of accessing document directly.',
        },
        {
          name: 'localStorage',
          message: 'Inject getAccessToken via configuration instead of accessing localStorage.',
        },
        {
          name: 'sessionStorage',
          message: 'Inject getAccessToken via configuration instead of accessing sessionStorage.',
        },
      ],
    },
  },
  prettierConfig,
);
