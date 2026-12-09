import base from './jest.config.js';

/** @type {import('jest').Config} */
export default { ...base, roots: ['<rootDir>/test'], testRegex: '.*\\.e2e-spec\\.ts$' };
