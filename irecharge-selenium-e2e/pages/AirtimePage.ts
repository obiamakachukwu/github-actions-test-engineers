// Handles Airtime purchase flow.

import { By, error, until } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { Logger } from '../utils/Logger';

export class AirtimePage extends BasePage {
  private readonly networkDropdownTrigger = By.css("button[name='provider']");
  private readonly recipientInputLocator = By.css("input[name='receiver']");
  private readonly continueButtonLocator = By.xpath("//button[normalize-space()='Continue']");

  private readonly amountOptionLocator = (amount: string) =>
    By.xpath(`//button[normalize-space(text())='₦${amount}']`);

  async verifyPageLoaded(): Promise<void> {
    await this.verifyUrlContains('/dashboard/airtime', 120000);
    await this.waitForElementVisible(this.networkDropdownTrigger, 120000);
    Logger.log('[AirtimePage] Airtime page loaded.');
  }

  async selectNetwork(network: string): Promise<void> {
    Logger.log(`[AirtimePage] Selecting network: ${network}`);

    const optionLocator = By.css(`[role='option'][data-value='${network}']`);
    let lastError: unknown;

    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        Logger.log(`[AirtimePage] Network selection attempt ${attempt}/5`);

        const trigger = await this.waitForElementVisible(this.networkDropdownTrigger, 30000);
        await this.driver.wait(until.elementIsEnabled(trigger), 10000);
        await trigger.click();

        await this.driver.wait(
          async () => (await trigger.getAttribute('aria-expanded')) === 'true',
          10000
        );

        Logger.log('[AirtimePage] Network dropdown opened.');

        const option = await this.waitForElementVisible(optionLocator, 10000);
        Logger.log(`[AirtimePage] ${network} option located.`);

        await option.click();

        const selectedTrigger = await this.waitForElementVisible(this.networkDropdownTrigger, 10000);
        await this.driver.wait(
          async () => {
            const selectedText = await selectedTrigger.getText();
            return selectedText.trim().toUpperCase() === network.toUpperCase();
          },
          10000
        );

        Logger.log(`[AirtimePage] Network provider confirmed: ${await selectedTrigger.getText()}`);
        return;
      } catch (err) {
        lastError = err;

        if (
          err instanceof error.StaleElementReferenceError ||
          err instanceof error.ElementClickInterceptedError
        ) {
          Logger.log(
            `[AirtimePage] Network selection attempt ${attempt} failed due to element state. Retrying...`
          );

          if (attempt < 5) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            continue;
          }
        }

        Logger.error('[AirtimePage] Network selection failed:', err);
        throw err;
      }
    }

    throw lastError;
  }

  async enterRecipient(recipient: string): Promise<void> {
    Logger.log(`[AirtimePage] Entering recipient: ${recipient}`);

    const input = await this.waitForElementVisible(this.recipientInputLocator, 30000);
    await this.driver.wait(until.elementIsEnabled(input), 10000);

    await input.clear();
    await input.sendKeys(recipient);

    await this.driver.wait(
      async () => (await input.getAttribute('value')) === recipient,
      10000
    );

    Logger.log('[AirtimePage] Recipient entered successfully.');
  }

  async selectAmount(amount: string): Promise<void> {
    Logger.log(`[AirtimePage] Selecting amount: ${amount}`);

    const button = await this.waitForElementVisible(this.amountOptionLocator(amount), 30000);
    await button.click();

    await this.driver.wait(
      async () => (await button.getAttribute('aria-pressed')) === 'true',
      10000
    );

    Logger.log(`[AirtimePage] Amount ${amount} selected.`);
  }

  async continueToVend(): Promise<void> {
    Logger.log('[AirtimePage] Waiting for Continue button...');
    await this.safeClick(this.continueButtonLocator, 10000);
    Logger.log('[AirtimePage] Continue clicked.');
  }
}