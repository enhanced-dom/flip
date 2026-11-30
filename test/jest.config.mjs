import { jestConfigFactory } from '@enhanced-dom/jest'

const baseConfig = jestConfigFactory({
  ts: true,
  testEnvironment: 'jest-environment-linkedom',
  processorConfigPath: new URL('./tsconfig.json', import.meta.url).pathname,
  moduleNameMapper: { '\\.(css|pcss|sass)$': new URL('./style.mock.cjs', import.meta.url).pathname },
})

export default {
  ...baseConfig,
  transformIgnorePatterns: ['node_modules/(?!@enhanced-dom/|lodash-es)'],
}
