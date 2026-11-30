// The shared @enhanced-dom/jest mock is a default export, which `import * as styles` can't read under ts-jest's CJS interop.
module.exports = new Proxy({}, { get: (_, prop) => (prop === '__esModule' ? true : typeof prop === 'string' ? prop : undefined) })
