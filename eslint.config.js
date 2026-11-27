import js from '@eslint/js';
import configPrettier from 'eslint-config-prettier';
import pluginCheckFile from 'eslint-plugin-check-file';
import pluginImport from 'eslint-plugin-import';
import pluginPromise from 'eslint-plugin-promise';
import pluginReact from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  pluginReact.configs.flat.recommended,
  pluginReact.configs.flat['jsx-runtime'],
  pluginImport.flatConfigs.recommended,
  pluginImport.flatConfigs.typescript,
  reactHooks.configs.flat['recommended-latest'],
  pluginPromise.configs['flat/recommended'],
  configPrettier,
  globalIgnores(['build/**']),
  {
    plugins: {
      'check-file': pluginCheckFile
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    settings: {
      react: {
        version: 'detect'
      }
    },
    files: ['**/*.{js,jsx,ts,tsx}'],
    rules: {
      // ── Core ESLint ─────────────────────────────────────────
      'arrow-body-style': ['warn', 'as-needed'],
      curly: ['warn', 'all'],
      eqeqeq: ['warn', 'smart'],
      'no-console': ['warn', { allow: ['warn', 'error', 'time', 'timeEnd'] }],
      'no-else-return': 'warn',
      'no-nested-ternary': 'warn',
      'no-restricted-syntax': [
        'warn',
        {
          selector:
            'JSXExpressionContainer > ConditionalExpression[consequent.type=/JSX/][alternate.raw="null"]',
          message:
            'Use `condition && <Element />` instead of ternary-null (`condition ? <Element /> : null`) for conditional JSX rendering.'
        },
        {
          selector: 'ReturnStatement > ConditionalExpression:has(JSXElement)',
          message: 'Use an early return instead of a conditional return with JSX.'
        }
      ],
      'no-useless-return': 'warn',
      'object-shorthand': 'warn',
      'prefer-template': 'warn',

      // ── TypeScript (replacing core rules) ───────────────────
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          ignoreRestSiblings: true, // allow destructuring without using every variable
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_'
        }
      ],

      // ── TypeScript ──────────────────────────────────────────
      '@typescript-eslint/consistent-type-definitions': ['warn', 'type'],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' }
      ],
      '@typescript-eslint/naming-convention': namingConventions(),
      '@typescript-eslint/no-explicit-any': 'off', // mostly used for Record<string, any>
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }],
      '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
      '@typescript-eslint/prefer-includes': 'warn',
      '@typescript-eslint/prefer-optional-chain': 'warn',
      '@typescript-eslint/prefer-string-starts-ends-with': 'warn',
      '@typescript-eslint/switch-exhaustiveness-check': 'warn',

      // ── TypeScript: `any` is allowed, so skip the unsafe-* checks ──
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',

      // ── React ───────────────────────────────────────────────
      'react/jsx-boolean-value': ['warn', 'never'],
      'react/jsx-curly-brace-presence': ['warn', 'never'], // removes unneeded {} in props
      'react/jsx-fragments': ['warn', 'syntax'],
      'react/jsx-no-useless-fragment': 'warn',
      'react/prop-types': 'off', // pluginReact.configs.flat.recommended enables it, but TypeScript already cover type props
      'react/self-closing-comp': 'warn',

      // ── React Hooks ─────────────────────────────────────────
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/set-state-in-effect': 'off',

      // ── Import ──────────────────────────────────────────────
      'import/no-default-export': 'warn',
      'import/no-unresolved': 'off', // TypeScript resolves imports
      'import/named': 'off', // TypeScript already covers this
      'import/namespace': 'off', // TypeScript already covers this
      'import/default': 'off', // TypeScript already covers this
      'import/no-named-as-default-member': 'off', // TypeScript already covers this

      // ── File naming ─────────────────────────────────────────
      'check-file/filename-naming-convention': [
        'error',
        { 'src/{core,app,ui}/**/*.{jsx,tsx}': 'PASCAL_CASE' }
      ],
      'check-file/folder-naming-convention': [
        'warn',
        { 'src/app/**/': '@(_parts|+([A-Z])*([a-zA-Z0-9]))' }
      ]
    }
  },
  {
    files: ['*.config.{js,ts}'],
    extends: [tseslint.configs.disableTypeChecked],
    rules: { 'import/no-default-export': 'off' }
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off'
    }
  }
);

function namingConventions() {
  return [
    'error',
    {
      selector: 'default',
      format: ['camelCase'],
      filter: {
        regex: '[-\\.]|(Context$)',
        match: false
      }
    },
    {
      selector: 'import',
      format: ['camelCase', 'PascalCase'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'variable',
      modifiers: ['destructured'],
      format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'variable',
      types: ['function'],
      format: ['camelCase', 'PascalCase'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'variable',
      format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'typeLike',
      format: ['PascalCase'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'typeProperty',
      modifiers: ['readonly'],
      format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'enumMember',
      format: ['UPPER_CASE'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: 'parameter',
      modifiers: ['unused'],
      format: null
    },
    {
      selector: ['classProperty'],
      format: ['camelCase', 'UPPER_CASE'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    },
    {
      selector: ['property', 'method'],
      format: ['camelCase'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid',
      filter: {
        regex: '[-\\.]',
        match: false
      }
    },
    {
      selector: 'objectLiteralProperty',
      format: null
    },
    {
      selector: 'function',
      format: ['camelCase', 'PascalCase'],
      leadingUnderscore: 'forbid',
      trailingUnderscore: 'forbid'
    }
  ];
}
