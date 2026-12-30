//initial test to confirm selenium can create and close chrome browser

import { Builder } from 'selenium-webdriver';

describe('Selenium setup', () => {
  it(
    'should launch and close a Chrome browser successfully',
    async () => {
      const driver = await new Builder()
        .forBrowser('chrome')
        .build();

      try {
        expect(driver).toBeDefined();
      } finally {
        await driver.quit();
      }
    },
    30_000,
  );
});