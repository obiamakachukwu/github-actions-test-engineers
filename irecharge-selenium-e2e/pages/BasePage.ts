/* 
  Handles shared Selenium functionality
    - URL navigation
    - Overlay handling
    - Waiting
    - Stale-element retry behavior
*/

import { expect } from '@jest/globals';
import { By, error, until, WebDriver } from 'selenium-webdriver';
import { Logger } from '../utils/Logger';

export class BasePage {
  protected readonly driver: WebDriver;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  async navigateTo(url: string): Promise<void> {
    await this.driver.get(url);
  }

  async waitForElement(locator: By, timeout = 10000) {
    return await this.driver.wait(until.elementLocated(locator), timeout);
  }

  /*async waitForElementVisible(locator: By, timeout = 10000) {
    const endTime = Date.now() + timeout;
    while (Date.now() < endTime) {
      try {
        const element = await this.driver.findElement(locator);
        if (await element.isDisplayed()) {
          return element;
        }
      } catch (err) {
        if (
          err instanceof error.NoSuchElementError ||
          err instanceof error.StaleElementReferenceError
        ) {
          // element not ready yet, keep polling
        } else {
          Logger.error('[BasePage] Error while waiting for element visible:', err);
          throw err;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(
      `Timed out after ${timeout}ms waiting for element to be visible: ${locator}`
    );
  }
*/

async waitForElementVisible(locator: By, timeout = 10000) {
  const endTime = Date.now() + timeout;
  while (Date.now() < endTime) {
    const elements = await this.driver.findElements(locator);
    for (const element of elements) {
      try {
        if (await element.isDisplayed()) return element;
      } catch (err) {
        if (!(err instanceof error.StaleElementReferenceError)) throw err;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out after ${timeout}ms waiting for element to be visible: ${locator}`);
}

  async waitForElementEnabled(locator: By, timeout = 10000) {
    const endTime = Date.now() + timeout;
    while (Date.now() < endTime) {
      try {
        const element = await this.driver.findElement(locator);
        if ((await element.isDisplayed()) && (await element.isEnabled())) {
          return element;
        }
      } catch (err) {
        if (
          err instanceof error.NoSuchElementError ||
          err instanceof error.StaleElementReferenceError
        ) {
          // keep polling
        } else {
          Logger.error('[BasePage] Error while waiting for element enabled:', err);
          throw err;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(
      `Timed out after ${timeout}ms waiting for element to be enabled: ${locator}`
    );
  }

  async clickElementWithRetry(locator: By, attempts = 3): Promise<void> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        await this.waitForOverlayToDisappear();
        const element = await this.waitForElementVisible(locator, 20000);
        if (!(await element.isEnabled())) {
          throw new Error(`Element is not enabled: ${locator}`);
        }
        await element.click();
        return;
      } catch (err) {
        lastError = err;
        if (
          err instanceof error.StaleElementReferenceError ||
          err instanceof error.ElementClickInterceptedError
        ) {
          if (attempt < attempts) {
            await this.waitForOverlayToDisappear();
            continue;
          }
        } else {
          Logger.error('[BasePage] Click element failed:', err);
          throw err;
        }
      }
    }
    throw lastError;
  }

  async clearAndSendKeysWithRetry(locator: By, value: string, attempts = 3): Promise<void> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const element = await this.waitForElementVisible(locator, 120000);
        await element.clear();
        await element.sendKeys(value);
        return;
      } catch (err) {
        lastError = err;
        if (!(err instanceof error.StaleElementReferenceError)) {
          Logger.error('[BasePage] Send keys failed:', err);
          throw err;
        }
      }
    }
    throw lastError;
  }

async waitForOverlayToDisappear(timeout = 10000): Promise<void> {
  let blocker = '';
  try {
    await this.driver.wait(async () => {
      const overlays = await this.driver.findElements(
        By.css('div[data-state="open"].fixed.z-50')
      );
      for (const overlay of overlays) {
        try {
          if (!(await overlay.isDisplayed())) continue;
          if ((await overlay.getCssValue('pointer-events')) === 'none') continue;
          const html = await overlay.getAttribute('outerHTML');
          blocker = (html ?? 'unknown element').slice(0, 500);
          return false;
        } catch (err) {
          if (!(err instanceof error.StaleElementReferenceError)) throw err;
        }
      }
      return true;
    }, timeout);
  } catch (err) {
    if (!blocker) throw err;
    throw new Error(`Overlay still open after ${timeout}ms: ${blocker}`);
  }
}

  async acceptCookiesIfPresent(timeout = 10000): Promise<void> {
    const locator = By.xpath("//button[normalize-space()='Accept all cookies']");

    let button;
    try {
      button = await this.waitForElementVisible(locator, timeout);
    } catch {
      Logger.log('[BasePage] No cookie banner appeared.');
      return;
    }

    await button.click();
    await this.driver.wait(async () => {
      const buttons = await this.driver.findElements(locator);
      const visible = await Promise.all(
        buttons.map((b) => b.isDisplayed().catch(() => false))
      );
      return !visible.includes(true);
    }, 10000, 'Cookie banner did not close');
    await this.waitForOverlayToDisappear();
  }

  async verifyUrlContains(expectedPath: string, timeout = 120000): Promise<void> {
    await this.driver.wait(until.urlContains(expectedPath), timeout);
    const currentUrl = new URL(await this.driver.getCurrentUrl());
    expect(currentUrl.pathname).toBe(expectedPath);
  }

  async getCurrentUrl(): Promise<string> {
    return await this.driver.getCurrentUrl();
  }

  async closeBlockingPopupIfPresent(): Promise<void> {
    const popups = await this.driver.findElements(
      By.css('p.text-black-100.dark\\:text-dark-900')
    );
    for (const popup of popups) {
      try {
        if (await popup.isDisplayed()) {
          await this.driver.actions().sendKeys('\uE00C').perform(); // ESC key
          await this.waitForOverlayToDisappear();
        }
      } catch (err) {
        if (!(err instanceof error.StaleElementReferenceError)) {
          Logger.error('[BasePage] Close popup failed:', err);
          throw err;
        }
      }
    }
  }

  async closeBlockingDismissOverlayIfPresent(): Promise<void> {
    const dismissButtons = await this.driver.findElements(
      By.css('button[aria-label="Dismiss"].fixed.inset-0')
    );
    for (const btn of dismissButtons) {
      try {
        if (await btn.isDisplayed()) {
          await btn.click();
          await this.waitForOverlayToDisappear();
        }
      } catch (err) {
        if (!(err instanceof error.StaleElementReferenceError)) {
          Logger.error('[BasePage] Close dismiss overlay failed:', err);
          throw err;
        }
      }
    }
  }

  async safeClick(locator: By, timeout = 10000): Promise<void> {
    const element = await this.waitForElementVisible(locator, timeout);
    await this.driver.wait(until.elementIsEnabled(element), timeout);
    await this.driver.executeScript('arguments[0].scrollIntoView(true);', element);

    await this.driver.wait(
      async () => (await element.isDisplayed()) && (await element.isEnabled()),
      timeout
    );

    await element.click();
  }
}