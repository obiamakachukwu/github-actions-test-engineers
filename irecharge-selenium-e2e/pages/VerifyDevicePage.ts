// Handles OTP entry and verification.

import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { Logger } from '../utils/Logger';

export class VerifyDevicePage extends BasePage {
  private readonly phoneOptionLocator = By.xpath("//*[contains(text(),'Phone Number')]");
  private readonly emailOptionLocator = By.xpath("//*[contains(text(),'Email Address')]");
  private readonly verifyButtonLocator = By.xpath("//button[normalize-space()='Verify code']");
  private readonly otpInputLocator = By.css('input[name="otp"]');

  async chooseDeliveryMethod(method: 'phone' | 'email'): Promise<void> {
    if (method === 'phone') {
      await this.clickElementWithRetry(this.phoneOptionLocator, 3);
    } else {
      await this.clickElementWithRetry(this.emailOptionLocator, 3);
    }
    await this.clickElementWithRetry(this.verifyButtonLocator, 3);
  }

  async enterOtp(code: string): Promise<void> {
    await this.clearAndSendKeysWithRetry(this.otpInputLocator, code, 3);
    Logger.log('[VerifyDevicePage] OTP entered.');
  }

  async waitForManualOtpEntry(timeoutMs = 60000): Promise<void> {
    Logger.log(`[VerifyDevicePage] Waiting ${timeoutMs / 1000} seconds for manual OTP entry...`);
    await this.driver.sleep(timeoutMs);
  }

  async submit(): Promise<void> {
    await this.clickElementWithRetry(this.verifyButtonLocator, 3);
    Logger.log('[VerifyDevicePage] Verify button clicked.');
  }

  async verifySuccessfulVerification(): Promise<void> {
    await this.verifyUrlContains('/dashboard', 120000);
    Logger.log('[VerifyDevicePage] Verification successful, navigated to dashboard.');
  }
}