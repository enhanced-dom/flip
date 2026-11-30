import webpackConfigFactory from '@enhanced-dom/webpack'
import { globSync } from 'fs'
import path from 'path'

const styleGroups = [
  { raw: true, filePaths: globSync('./src/**/*.pcss') },
]

export default (_, argv) => {
  const willExport = argv.mode !== 'none'
  return styleGroups
    .filter(({ filePaths }) => filePaths.length)
    .map(({ raw, filePaths }) =>
      webpackConfigFactory.configs.typedStylesConfigFactory({
        raw,
        filePaths: filePaths.map((filePath) => `./${filePath}`),
        outputPath: willExport ? path.resolve('./dist') : undefined,
      }),
    )
}
