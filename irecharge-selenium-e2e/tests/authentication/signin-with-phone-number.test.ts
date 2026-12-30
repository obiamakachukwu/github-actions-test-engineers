// Verify that an existing user can sign in successfully through iRecharge's homepage using a valid phone number and password

import { expect } from '@jest/globals';
import { WebDriver } from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

const TEST_USER_PHONE =
  process.env.TEST_USER_PHONE;

const TEST_USER_PASSWORD =
  process.env.TEST_USER_PASSWORD;

if (!BASE_URL) {
  throw new Error(
    'BASE_URL is not defined. Check your .env file.'
  );
}

if (
  !TEST_USER_PHONE ||
  !TEST_USER_PASSWORD
) {
  throw new Error(
    'TEST_USER_PHONE and TEST_USER_PASSWORD must be defined in .env.'
  );
}

describe(
  'iRecharge user account sign-in with phone number',
  () => {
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
      'should successfully sign in with an existing phone number account',
      async () => {
        const homePage = new HomePage(driver);
        const loginPage = new LoginPage(driver);

        // Navigate from the homepage to the sign-in page.
        await homePage.open(BASE_URL);

        await homePage.goToUserAccountLogin();

        // Verify that the sign-in page has loaded.
        await loginPage.verifyPageLoaded();

        // Sign in with the existing test phone account.
        await loginPage.signIn(
          TEST_USER_PHONE,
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
  }
);