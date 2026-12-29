/*
  Handles the Airtime purchase flow
  - Transaction verification
  - Payment method selection
  - Transaction PIN entry and confirmation
*/

import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { expect } from '@jest/globals';
import { Logger } from '../utils/Logger';

export class AirtimeVendPage extends BasePage {
  private readonly transactionDetailsLocator = By.xpath(
    "//div[contains(., 'Network provider') and contains(., 'Recipient phone number')]"
  );

  private readonly paymentMethodLocator = (method: string) => By.xpath(
    `//div[contains(@class, 'has-[:checked]:ring-primary') or .//text()[normalize-space()='${method}']]`
  );

  private readonly payNowButtonLocator = By.xpath(
    "//button[normalize-space()='Pay Now']"
  );

  private readonly confirmPaymentModalLocator = By.xpath(
    "//span[contains(text(), 'Enter your 6-digit transaction PIN')]"
  );

  private readonly transactionPinInputLocator = By.css(
    'input[name="otp"]'
  );

  private readonly confirmButtonLocator = By.xpath(
    "//button[normalize-space()='Confirm']"
  );

  private readonly receiptLocator = By.xpath(
    "//h1[normalize-space()='Transaction Receipt']"
  );

  async verifyTransactionDetails(recipient: string, amount: string, provider: string): Promise<void> {
    const details = await this.waitForElementVisible(this.transactionDetailsLocator, 10000);
    const text = await details.getText();

    const normalizedRecipient = recipient.startsWith('+234') ? recipient : `+234${recipient}`;
    const normalizedAmount = amount.startsWith('₦') ? amount : `₦${amount}.00`;

    Logger.log(`[VendPage] Transaction details text: ${text}`);

    expect(text).toContain(normalizedRecipient);
    expect(text).toContain(normalizedAmount);
    expect(text).toContain(provider);
  }

  async selectPaymentMethod(method: string): Promise<void> {
    Logger.log(`[VendPage] Selecting payment method: ${method}`);

    const option = await this.waitForElementVisible(this.paymentMethodLocator(method), 30000);
    await option.click();

    Logger.log(`[VendPage] Payment method clicked: ${method}`);

    await this.driver.wait(
      async () => {
        const classAttr = await option.getAttribute('class');
        return !!classAttr && classAttr.includes('ring-primary');
      },
      10000,
      `Payment method '${method}' not selected in time`
    );

    Logger.log(`[VendPage] Payment method selected: ${method}`);
  }

  async verifyPayNowEnabled(): Promise<void> {
    const payNowButton = await this.waitForElementEnabled(this.payNowButtonLocator, 10000);
    expect(await payNowButton.isEnabled()).toBe(true);
  }

  async clickPayNow(): Promise<void> {
    Logger.log("[VendPage] Clicking Pay Now...");
    await this.safeClick(this.payNowButtonLocator, 10000);
  }

  async verifyConfirmPaymentModal(timeout = 30000): Promise<void> {
    const modal = await this.waitForElementVisible(this.confirmPaymentModalLocator, timeout);
    const text = await modal.getText();
    expect(text).toContain("Enter your 6-digit transaction PIN");
    Logger.log("[VendPage] Confirm payment modal verified.");
  }

  async enterTransactionPin(pin: string): Promise<void> {
    if (!pin || pin.trim().length !== 6) {
      throw new Error("Transaction PIN is missing or invalid. Check TEST_USER_PIN in your .env file.");
    }

    const pinInput = await this.waitForElementVisible(this.transactionPinInputLocator, 10000);
    await pinInput.clear();
    await pinInput.sendKeys(pin);
    Logger.log("[VendPage] Transaction PIN entered.");
  }

  async submitPayment(): Promise<void> {
    await this.safeClick(this.confirmButtonLocator, 10000);
    Logger.log("[VendPage] Payment confirmation submitted.");
  }

  async verifyReceiptPage(): Promise<void> {
    await this.waitForElementVisible(
      By.xpath("//*[contains(text(),'Receipt')]"),
      60000
    );
    await this.verifyUrlContains('/vend/receipt', 30000);
    Logger.log("[VendPage] Navigated to transaction receipt page.");
  }
}