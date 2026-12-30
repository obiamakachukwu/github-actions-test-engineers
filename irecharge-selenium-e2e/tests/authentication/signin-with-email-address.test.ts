// Verify that an existing user can sign in successfully through iRecharge's homepage using a valid email address and password.

import { expect } from '@jest/globals';
import { WebDriver } from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';

import { mkdirSync, writeFileSync } from 'fs';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

const TEST_USER_EMAIL =
  process.env.TEST_USER_EMAIL;

const TEST_USER_PASSWORD =
  process.env.TEST_USER_PASSWORD;

if (!BASE_URL) {
  throw new Error(
    'BASE_URL is not defined. Check your .env file.'
  );
}

if (
  !TEST_USER_EMAIL ||
  !TEST_USER_PASSWORD
) {
  throw new Error(
    'TEST_USER_EMAIL and TEST_USER_PASSWORD must be defined in .env.'
  );
}

describe('iRecharge user account sign-in', () => {
  let driver: WebDriver;

  beforeEach(async () => {
    driver = await createBrowser();
  }, 30000);

  afterEach(async () => {
    if (driver) {
      try {
        mkdirSync('screenshots', { recursive: true });
        const name = (expect.getState().currentTestName ?? 'test').replace(/\W+/g, '-');
        console.log(`URL at end: ${await driver.getCurrentUrl()}`);
        writeFileSync(`screenshots/${name}.png`, await driver.takeScreenshot(), 'base64');
      } finally {
        await driver.quit();
      }
    }
  }, 30000);  

  it(
    'should successfully sign in with an existing email account',
    async () => {
      const homePage = new HomePage(driver);
      const loginPage = new LoginPage(driver);

      // Navigate from the homepage to the sign-in page.
      await homePage.open(BASE_URL);

      await homePage.goToUserAccountLogin();

      // Verify that the sign-in page has loaded.
      await loginPage.verifyPageLoaded();

      // Sign in with the existing test email account.
      await loginPage.signIn(
        TEST_USER_EMAIL,
        TEST_USER_PASSWORD
      );

      // Verify that authentication completed successfully.
      await loginPage.verifySuccessfulLogin();

      const currentUrl = new URL(
        await loginPage.getCurrentUrl()
      );

      expect(
        currentUrl.pathname
      ).not.toBe('/auth/login');
    },
    90000
  );
});