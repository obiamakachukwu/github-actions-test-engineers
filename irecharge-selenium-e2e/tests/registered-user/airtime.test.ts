/*
  Airtime purchase test for registered users
    - Happy path: 
      -> login 
      -> verify device 
      -> select airtime 
      -> verify transaction details 
      -> select payment method 
      -> attempt to pay (boundary test, not completing payment)
*/

import { Builder, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';

import { environment } from '../../src/config/environment';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { VerifyDevicePage } from '../../pages/VerifyDevicePage';
import { DashboardPage } from '../../pages/DashboardPage';
import { AirtimePage } from '../../pages/AirtimePage';
import { AirtimeVendPage } from '../../pages/AirtimeVendPage';
import { Logger } from '../../utils/Logger';

jest.setTimeout(300000);

const BASE_URL = environment.baseUrl;
const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL!;
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD!;
const TEST_RECIPIENT = process.env.AIRTEL_TEST_DATA!;
const TEST_AMOUNT = process.env.TEST_AMOUNT!;
const TEST_USER_PIN = process.env.TEST_USER_PIN!;

describe('Registered-user airtime purchase happy path', () => {
  let driver: WebDriver;

  beforeAll(async () => {
    Logger.log('Building driver...');

    const chromeOptions = new chrome.Options();
    chromeOptions.setChromeBinaryPath('C:/Program Files/Google/Chrome/Application/chrome.exe');
    chromeOptions.setPageLoadStrategy('eager');
    chromeOptions.addArguments('--disable-blink-features=AutomationControlled');
    chromeOptions.addArguments('--ignore-certificate-errors');
    chromeOptions.addArguments('--disable-gpu');
    chromeOptions.addArguments('--no-sandbox');
    chromeOptions.addArguments('--disable-dev-shm-usage');

    const service = new chrome.ServiceBuilder('C:/Tools/chromedriver/chromedriver.exe');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(chromeOptions)
      .setChromeService(service)
      .build();

    Logger.log('Driver built successfully');

    await driver.manage().window().maximize();
    await driver.manage().setTimeouts({ pageLoad: 60000 });
  });

  afterAll(async () => {
    if (driver) {
      Logger.log("Quitting driver...");
      await driver.quit();
      Logger.log("Driver quit");
    }
  });

  it('should complete airtime purchase flow up to payment boundary', async () => {
    Logger.log("Opening home page...");
    const home = new HomePage(driver);
    await home.open(BASE_URL);
    await home.goToUserAccountLogin();

    Logger.log("Logging in...");
    const login = new LoginPage(driver);
    await login.verifyPageLoaded();
    await login.signIn(TEST_USER_EMAIL, TEST_USER_PASSWORD);
    await login.verifySuccessfulLogin();

    Logger.log("Verifying device...");
    const verifyDevice = new VerifyDevicePage(driver);
    await verifyDevice.chooseDeliveryMethod('email');

    if (BASE_URL.includes('develop')) {
      await verifyDevice.enterOtp('123456');
      await verifyDevice.submit();
    } else {
      await verifyDevice.waitForManualOtpEntry(60000);
      await verifyDevice.submit();
    }

    await verifyDevice.verifySuccessfulVerification();

    Logger.log("Navigating to dashboard...");
    const dashboard = new DashboardPage(driver);
    await dashboard.verifyPageLoaded();
    await dashboard.goToAirtimePage();

    Logger.log("Selecting airtime...");
    const airtime = new AirtimePage(driver);
    await airtime.verifyPageLoaded();
    await airtime.selectNetwork('AIRTEL');
    await airtime.enterRecipient(TEST_RECIPIENT);
    await airtime.selectAmount(TEST_AMOUNT);
    await airtime.continueToVend();

    Logger.log("Verifying vend page...");
    const vend = new AirtimeVendPage(driver);
    await vend.verifyTransactionDetails(TEST_RECIPIENT, TEST_AMOUNT, 'AIRTEL');
    await vend.selectPaymentMethod('Wallet');
    await vend.verifyPayNowEnabled();

    await vend.clickPayNow();

    Logger.log("Waiting for confirm payment modal...");
    await vend.verifyConfirmPaymentModal();

    Logger.log("Entering transaction PIN...");
    await vend.enterTransactionPin(TEST_USER_PIN);

    Logger.log("Submitting payment...");
    await vend.submitPayment();

    Logger.log("Verifying receipt page...");
    await vend.verifyReceiptPage();

    Logger.log("Airtime purchase flow completed successfully.");
    //first successful vend on prod: 20260911124062281959
  });
});