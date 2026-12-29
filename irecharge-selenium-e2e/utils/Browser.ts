import {
  Builder,
  WebDriver,
} from 'selenium-webdriver';

import * as chrome from 'selenium-webdriver/chrome';

export async function createBrowser(): Promise<WebDriver> {
  const options = new chrome.Options(); // Creates Chrome's configuration

  if (process.env.CI === 'true') {
    options.addArguments('--headless=new'); // Runs chrome without a visible browser window
    options.addArguments('--no-sandbox'); // Accommodates containerised Linux environments
    options.addArguments('--disable-dev-shm-usage'); // Accommodates containerised Linux environments
    options.addArguments('--window-size=1920,1080'); // Sets the headless browser viewport
  }

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options) // Passes appropriate settings to Selenium
    .build();

  if (process.env.CI !== 'true') {
    await driver.manage().window().setRect({
      width: 1920,
      height: 1080,
      x: 0,
      y: 0,
    });
  }

  await driver.manage().setTimeouts({
    pageLoad: 20000,
    implicit: 0,
  });

  return driver;
}