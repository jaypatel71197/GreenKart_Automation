import { projectLogger } from '../logger.js';

export const extendTestWithLogger = baseTest => baseTest.extend({
  log: async ({}, use, testInfo) => {
    const log = projectLogger.child({
      test: testInfo.title,
      testId: testInfo.testId
    });
    await use(log);
  }
});
