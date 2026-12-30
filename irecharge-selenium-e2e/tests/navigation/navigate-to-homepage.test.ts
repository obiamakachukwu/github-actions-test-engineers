// Verify that the application homepage loads.


//Testing framework and external dependencies
import { expect } from '@jest/globals';
import { WebDriver } from 'selenium-webdriver';

//Your project configuration and shared utilities
import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

//Page object(s)
import { HomePage } from '../../pages/HomePage';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

describe('iRecharge application', () => {
  let driver: WebDriver;

  beforeAll(async () => {
    driver = await createBrowser();
  }, 30000);

  afterAll(async () => {
    if (driver) {
      await driver.quit();
    }
  }, 30000);

  it(
    'should navigate to the development environment and display the welcome page',
    async () => {
      const homePage = new HomePage(driver);

      await homePage.open(BASE_URL);

      await homePage.verifyWelcomeHeading();
    },
    30000
  );
});