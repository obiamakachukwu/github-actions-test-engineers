// Verify Homepage → Create account → User Account → /auth/signup.

import { expect } from '@jest/globals';
import { WebDriver } from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

import { HomePage } from '../../pages/HomePage';
import { SignupPage } from '../../pages/SignupPage';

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
    'should navigate to the user account signup page through the homepage',
    async () => {
      const homePage = new HomePage(driver);
      const signupPage = new SignupPage(driver);

      await homePage.open(BASE_URL);

      await homePage.goToUserAccountSignup();

      await signupPage.verifyPageLoaded();

      const currentUrl = new URL(
        await signupPage.getCurrentUrl()
      );

      expect(currentUrl.pathname).toBe(
        '/auth/signup'
      );
    },
    30000
  );
});