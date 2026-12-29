/*
  Handles the login form
    - Username/password fields
    - Submitting credentials
    - Signin page verification
*/

import { expect } from '@jest/globals';
import { By, until } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { Logger } from '../utils/Logger';

export class LoginPage extends BasePage {
  private readonly usernameInputLocator = By.name("username");
  private readonly passwordInputLocator = By.name("password");
  private readonly loginButtonLocator = By.xpath("//button[normalize-space()='Login']");

  private readonly SHORT_TIMEOUT = 30000;
  private readonly LONG_TIMEOUT = 120000;

  async verifyPageLoaded(): Promise<void> {
    Logger.log('[LoginPage] Verifying login page...');

    await this.driver.wait(until.urlContains('/auth/login'), this.SHORT_TIMEOUT);
    Logger.log('[LoginPage] URL verified.');

    const usernameInput = await this.waitForElementVisible(this.usernameInputLocator, this.SHORT_TIMEOUT);
    await this.driver.wait(until.elementIsEnabled(usernameInput), this.SHORT_TIMEOUT);
    Logger.log('[LoginPage] Username input ready.');

    const passwordInput = await this.waitForElementVisible(this.passwordInputLocator, this.SHORT_TIMEOUT);
    await this.driver.wait(until.elementIsEnabled(passwordInput), this.SHORT_TIMEOUT);
    Logger.log('[LoginPage] Password input ready.');

    const loginButton = await this.waitForElementVisible(this.loginButtonLocator, this.SHORT_TIMEOUT);
    Logger.log('[LoginPage] Login button is present.');

    Logger.log('[LoginPage] Login page verification completed.');
  }

  async enterUsername(username: string): Promise<void> {
    const input = await this.waitForElementVisible(this.usernameInputLocator, this.SHORT_TIMEOUT);
    await this.driver.wait(until.elementIsEnabled(input), this.SHORT_TIMEOUT);
    await input.clear();
    await input.sendKeys(username);
    Logger.log('[LoginPage] Username entered.');
  }

  async enterPassword(password: string): Promise<void> {
    const input = await this.waitForElementVisible(this.passwordInputLocator, this.SHORT_TIMEOUT);
    await this.driver.wait(until.elementIsEnabled(input), this.SHORT_TIMEOUT);
    await input.clear();
    await input.sendKeys(password);
    Logger.log('[LoginPage] Password entered.');
  }

  async verifyLoginButtonIsEnabled(): Promise<void> {
    const loginButton = await this.waitForElementEnabled(this.loginButtonLocator, this.SHORT_TIMEOUT);
    expect(await loginButton.isEnabled()).toBe(true);
  }

  async submit(): Promise<void> {
    await this.clickElementWithRetry(this.loginButtonLocator, 5);
  }

  async signIn(username: string, password: string): Promise<void> {
    if (!username || !password) {
      throw new Error("Missing login credentials: TEST_USER_EMAIL or TEST_USER_PASSWORD not set");
    }

    Logger.log(`[LoginPage] signIn called with username=${username}, password=${password ? '***' : '(empty)'}`);

    await this.enterUsername(username);
    await this.enterPassword(password);

    const loginButton = await this.waitForElementVisible(this.loginButtonLocator, this.SHORT_TIMEOUT);
    await this.driver.wait(until.elementIsEnabled(loginButton), this.SHORT_TIMEOUT);
    Logger.log('[LoginPage] Login button is now enabled.');

    await loginButton.click();
    Logger.log('[LoginPage] Login submitted.');
  }

  async verifySuccessfulLogin(): Promise<void> {
    await this.driver.wait(async () => {
      const currentUrl = new URL(await this.driver.getCurrentUrl());
      return currentUrl.pathname !== '/auth/login';
    }, this.LONG_TIMEOUT);

    const currentUrl = new URL(await this.driver.getCurrentUrl());
    expect(currentUrl.pathname).not.toBe('/auth/login');
  }

  async loginWithCredentials(username: string, password: string): Promise<void> {
    await this.verifyPageLoaded();
    await this.signIn(username, password);
    await this.verifySuccessfulLogin();
  }
}