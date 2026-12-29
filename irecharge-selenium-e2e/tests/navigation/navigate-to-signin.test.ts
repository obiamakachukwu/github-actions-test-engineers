// Verify Homepage → Login → User Account → /auth/login.

import { expect } from '@jest/globals';
import { WebDriver } from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

if (!BASE_URL) {
  throw new Error(
    'BASE_URL is not defined. Check your .env file.'
  );
}

describe('iRecharge user account navigation', () => {
  let driver: WebDriver;

  beforeEach(async () => {
    driver = await createBrowser();
  }, 30000);

  afterEach(async () => {
    if (driver) {
      await driver.quit();
    }
  }, 30000);

  it(
    'should navigate to the user account sign-in page through the homepage',
    async () => {
      const homePage = new HomePage(driver);
      const loginPage = new LoginPage(driver);

      await homePage.open(BASE_URL);

      await homePage.goToUserAccountLogin();

      await loginPage.verifyPageLoaded();

      const currentUrl = new URL(
        await loginPage.getCurrentUrl()
      );

      expect(currentUrl.pathname).toBe(
        '/auth/login'
      );
    },
    30000
  );
});