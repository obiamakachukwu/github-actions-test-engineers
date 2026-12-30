import { Builder, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';

describe('Smoke test', () => {
  let driver: WebDriver;

  beforeAll(async () => {
    console.log("Building driver...");

    const options = new chrome.Options();
    options.setChromeBinaryPath("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"); 
    options.addArguments('--headless'); // remove this line if you want to see the GUI

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    console.log("Driver built successfully");
  });

  afterAll(async () => {
    if (driver) {
      console.log("Quitting driver...");
      await driver.quit();
      console.log("Driver quit");
    }
  });

  it('opens Google', async () => {
    console.log("Navigating to Google...");
    await driver.get('https://www.google.com');
    console.log("Page opened, sleeping...");
    await driver.sleep(5000);
    console.log("Test finished");
  });
});