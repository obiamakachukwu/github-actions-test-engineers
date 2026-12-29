/*
  Handles homepage interactions
    - Login
    - Create Account
    - Cookie consent
*/

import { expect } from '@jest/globals';
import { By } from 'selenium-webdriver';

import { BasePage } from './BasePage';
import { Logger } from '../utils/Logger';

export class HomePage extends BasePage {
  private readonly welcomeHeadingLocator = By.xpath(
    "//h1[normalize-space()='Welcome, what service would you like to access today?']"
  );

  private readonly loginLocator = By.xpath("//span[normalize-space()='Login']");

  private readonly userAccountLoginLocator = By.css('a[href="/auth/login"]');

  private readonly createAccountLocator = By.xpath(
    "//*[normalize-space()='Create account' and not(ancestor-or-self::*[@aria-hidden='true'])]"
  );

  private readonly userAccountSignupLocator = By.xpath(
    "//a[normalize-space()='User Account']"
  );

  async open(baseUrl: string): Promise<void> {
    Logger.log('[HomePage] Opening homepage...');

    try {
      await this.navigateTo(baseUrl);
      Logger.log('[HomePage] Homepage navigation completed.');
    } catch (error) {
      Logger.error('[HomePage] Navigation error:', error);
    }

    Logger.log('[HomePage] Waiting for welcome heading...');
    await this.verifyWelcomeHeading();
  }

  async verifyWelcomeHeading(): Promise<void> {
    const welcomeHeading = await this.waitForElementVisible(
      this.welcomeHeadingLocator,
      30000
    );

    expect(await welcomeHeading.getText()).toBe(
      'Welcome, what service would you like to access today?'
    );
    Logger.log('[HomePage] Welcome heading verified.');
  }

  async openLoginMenu(): Promise<void> {
    await this.verifyWelcomeHeading();
    await this.acceptCookiesIfPresent();
    await this.waitForOverlayToDisappear();

    await this.closeBlockingPopupIfPresent();
    await this.closeBlockingDismissOverlayIfPresent();

    await this.clickElementWithRetry(this.loginLocator, 5);
    Logger.log('[HomePage] Login menu opened.');
  }

  /*
  async goToUserAccountLogin(): Promise<void> {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.openLoginMenu();
      try {
        await this.waitForElementVisible(this.userAccountLoginLocator, 5000);
        break;
      } catch (err) {
        Logger.log(`[HomePage] Login menu did not open (attempt ${attempt}).`);
        if (attempt === 3) throw err;
      }
    }

    await this.clickElementWithRetry(this.userAccountLoginLocator, 3);
    await this.verifyUrlContains('/auth/login', 20000);
    Logger.log('[HomePage] Navigated to /auth/login.');
  }
*/

private async findVisible(locator: By) {
  for (const element of await this.driver.findElements(locator)) {
    if (await element.isDisplayed()) return element;
  }
  return null;
}

async goToUserAccountLogin(): Promise<void> {
  await this.verifyWelcomeHeading();
  await this.acceptCookiesIfPresent();
  await this.waitForOverlayToDisappear();
  await this.closeBlockingPopupIfPresent();
  await this.closeBlockingDismissOverlayIfPresent();

  await this.driver.wait(async () => {
    try {
      let link = await this.findVisible(this.userAccountLoginLocator);
      if (!link) {
        const loginToggle = await this.findVisible(this.loginLocator);
        if (!loginToggle) return false;
        await loginToggle.click();
        await this.driver.sleep(1000);
        link = await this.findVisible(this.userAccountLoginLocator);
      }
      if (!link) return false;
      await link.click();
      return true;
    } catch (err) {
      Logger.log(`[HomePage] Retrying Login menu: ${err}`);
      return false;
    }
  }, 30000, 'Could not click User Account in the Login menu');

  await this.verifyUrlContains('/auth/login', 20000);
  Logger.log('[HomePage] Navigated to /auth/login.');
}

  async openCreateAccountMenu(): Promise<void> {
    await this.verifyWelcomeHeading();
    await this.acceptCookiesIfPresent();
    await this.waitForOverlayToDisappear();
    await this.closeBlockingPopupIfPresent();
    await this.closeBlockingDismissOverlayIfPresent();

    await this.clickElementWithRetry(this.createAccountLocator, 5);
    await this.waitForElementVisible(this.userAccountSignupLocator, 120000);
    Logger.log('[HomePage] Create Account menu opened.');
  }

  async goToUserAccountSignup(): Promise<void> {
    await this.openCreateAccountMenu();
    await this.clickElementWithRetry(this.userAccountSignupLocator, 5);
    await this.verifyUrlContains('/auth/signup', 120000);
    Logger.log('[HomePage] Navigated to /auth/signup.');
  }
}