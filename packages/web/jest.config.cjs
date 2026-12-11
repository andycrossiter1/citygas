module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  moduleNameMapper: {
    '^@second-portal-stage-1/common$': '<rootDir>/../common/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
};
