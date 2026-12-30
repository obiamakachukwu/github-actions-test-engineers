/*

  Phase 4: Homepage → Create account → User Account → complete registration → phone verification → email verification → /auth/login

    - Verify that the user can start the user account registration journey from the homepage.
    - Verify that Create account -> User Account redirects to /auth/signup.
    - Verify that valid signup details can be submitted successfully.
    - Verify that the application redirects to phone number verification.
    - Verify that the phone OTP field is empty initially.
    - Verify that entering the development OTP triggers phone verification.
    - Verify that successful phone verification redirects to email verification.
    - Verify that the email OTP field is empty initially.
    - Verify that entering the development OTP triggers email verification.
    - Verify that successful email verification redirects to /auth/login.

  Note:

    - The development environment accepts 123456 as a valid OTP.
    - The staging and production environments send OTPs to the provided phone number and email address.
    - This test currently targets the development environment.
*/


import { expect } from '@jest/globals';
import {
  By,
  until,
  WebDriver,
  WebElement,
} from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';
import { Logger } from '../../utils/Logger';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

if (!BASE_URL) {
  throw new Error(
    'BASE_URL is not defined. Check your .env file.'
  );
}

describe('Sign up with email', () => {
  let driver: WebDriver;

  beforeEach(async () => {
    driver = await createBrowser();
  }, 30000);

  afterEach(async () => {
    if (driver) {
      await driver.quit();
    }
  }, 30000);

  async function acceptCookiesIfPresent(): Promise<void> {
    const acceptCookiesButtons = await driver.findElements(
      By.xpath(
        "//button[normalize-space()='Accept all cookies']"
      )
    );

    if (acceptCookiesButtons.length === 0) {
      return;
    }

    const acceptCookiesButton = acceptCookiesButtons[0];

    await driver.wait(
      until.elementIsVisible(acceptCookiesButton),
      5000
    );

    await acceptCookiesButton.click();

    await driver.wait(
      async () => {
        const overlays = await driver.findElements(
          By.css('div[data-state="open"].fixed.z-50')
        );

        return overlays.length === 0;
      },
      5000
    );
  }

  async function navigateToSignupPage(): Promise<void> {
    // Start from the homepage.
    await driver.get(`${BASE_URL}/`);

    await acceptCookiesIfPresent();

    // Locate the homepage Create account button.
    const createAccountButton = await driver.wait(
      until.elementLocated(
        By.xpath(
          "//button[normalize-space()='Create account']"
        )
      ),
      10000
    );

    await driver.wait(
      until.elementIsVisible(createAccountButton),
      5000
    );

    await createAccountButton.click();

    // Locate User Account in the Create account menu.
    const userAccountLink = await driver.wait(
      until.elementLocated(
        By.xpath(
          "//a[normalize-space()='User Account']"
        )
      ),
      15000
    );

    await driver.wait(
      until.elementIsVisible(userAccountLink),
      5000
    );

    await userAccountLink.click();

    // Verify that User Account opens the signup page.
    await verifyRedirect('/auth/signup');
  }

  async function getSignupFields(): Promise<{
    firstNameInput: WebElement;
    lastNameInput: WebElement;
    phoneNumberInput: WebElement;
    emailInput: WebElement;
    passwordInput: WebElement;
    confirmPasswordInput: WebElement;
    termsCheckbox: WebElement;
    createAccountButton: WebElement;
  }> {
    const firstNameInput = await driver.wait(
      until.elementLocated(
        By.css('input[name="first_name"]')
      ),
      10000
    );

    const lastNameInput = await driver.wait(
      until.elementLocated(
        By.css('input[name="last_name"]')
      ),
      10000
    );

    const phoneNumberInput = await driver.wait(
      until.elementLocated(
        By.css('input[name="phone_number"]')
      ),
      10000
    );

    const emailInput = await driver.wait(
      until.elementLocated(
        By.css('input[placeholder="Email address"]')
      ),
      10000
    );

    const passwordInput = await driver.wait(
      until.elementLocated(
        By.css('input[name="password"]')
      ),
      10000
    );

    const confirmPasswordInput = await driver.wait(
      until.elementLocated(
        By.css('input[name="confirm_password"]')
      ),
      10000
    );

    const termsCheckbox = await driver.wait(
      until.elementLocated(
        By.css('button[role="checkbox"]')
      ),
      10000
    );

    const createAccountButton = await driver.wait(
      until.elementLocated(
        By.xpath(
          "//button[@type='submit' and normalize-space()='Create an account']"
        )
      ),
      10000
    );

    return {
      firstNameInput,
      lastNameInput,
      phoneNumberInput,
      emailInput,
      passwordInput,
      confirmPasswordInput,
      termsCheckbox,
      createAccountButton,
    };
  }

  async function fillValidSignupDetails(): Promise<WebElement> {
    const fields = await getSignupFields();

    const uniqueId = Date.now();

    await fields.firstNameInput.sendKeys(
      'Test Account'
    );

    await fields.lastNameInput.sendKeys(
      'On Dev'
    );

    await fields.phoneNumberInput.sendKeys(
      `913${String(uniqueId).slice(-7)}`
    );

    await fields.emailInput.sendKeys(
      `devtestacc.${uniqueId}@example.com`
    );

    await fields.passwordInput.sendKeys(
      'Password1!'
    );

    await fields.confirmPasswordInput.sendKeys(
      'Password1!'
    );

    await fields.termsCheckbox.click();

    await driver.wait(
      until.elementIsEnabled(
        fields.createAccountButton
      ),
      5000
    );

    expect(
      await fields.createAccountButton.isEnabled()
    ).toBe(true);

    return fields.createAccountButton;
  }

  async function clickElement(
    element: WebElement
  ): Promise<void> {
    await driver.executeScript(
      `
        arguments[0].scrollIntoView({
          behavior: 'instant',
          block: 'center',
          inline: 'nearest'
        });
      `,
      element
    );

    await driver.wait(
      until.elementIsVisible(element),
      5000
    );

    await driver.wait(
      until.elementIsEnabled(element),
      5000
    );

    await driver.sleep(300);

    await element.click();
  }

  async function verifyRedirect(
    expectedPath: string
  ): Promise<void> {
    await driver.wait(
      async () =>
        new URL(
          await driver.getCurrentUrl()
        ).pathname === expectedPath,
      15000
    );

    expect(
      new URL(
        await driver.getCurrentUrl()
      ).pathname
    ).toBe(expectedPath);
  }

  async function verifySuccessToast(
    expectedMessage: string
  ): Promise<void> {
    const toastFound = await driver.wait(
      async () => {
        const toasts = await driver.findElements(
          By.css('li[data-sonner-toast]')
        );

        for (const toast of toasts) {
          try {
            const text = (await toast.getText()).trim();

            if (text.includes(expectedMessage)) {
              return true;
            }
          } catch {
            // Toast was re-rendered. Retry with fresh elements.
          }
        }

        return false;
      },
      10000
    );

    expect(toastFound).toBe(true);
  }

  async function getVerificationFields(): Promise<{
    otpInput: WebElement;
  }> {
    const otpInput = await driver.wait(
      until.elementLocated(
        By.css(
          'input[name="otp"][data-input-otp="true"]'
        )
      ),
      10000
    );

    return {
      otpInput,
    };
  }

  async function verifyOtpInitialState(): Promise<WebElement> {
    const { otpInput } = await getVerificationFields();

    await driver.wait(
      until.elementIsVisible(otpInput),
      5000
    );

    // OTP should be empty when the verification page loads.
    expect(
      await otpInput.getAttribute('value')
    ).toBe('');

    return otpInput;
  }

  async function enterDevelopmentOtp(
    otpInput: WebElement,
    expectedPath: string
  ): Promise<void> {
    await otpInput.sendKeys('123456');

    // Entering all six digits should trigger verification automatically.
    await verifyRedirect(expectedPath);
  }

  it(
    'should complete the user account registration happy path',
    async () => {
      Logger.log('CHECKPOINT 1: Starting signup navigation');

      await navigateToSignupPage();

      Logger.log('CHECKPOINT 2: Signup page opened');

      const createAccountButton =
        await fillValidSignupDetails();

      Logger.log('CHECKPOINT 3: Signup details filled');

      await clickElement(createAccountButton);

      Logger.log('CHECKPOINT 4: Signup form submitted');

      await verifySuccessToast(
        'Account created successfully'
      );

      Logger.log('CHECKPOINT 5: Registration success toast detected');

      await verifyRedirect(
        '/auth/signup/verify-phone-number'
      );

      Logger.log('CHECKPOINT 6: Phone verification page opened');

      const phoneOtpInput = await verifyOtpInitialState();

      Logger.log('CHECKPOINT 7: Phone OTP initial state verified');

      await enterDevelopmentOtp(
        phoneOtpInput,
        '/auth/signup/verify-email'
      );

      Logger.log('CHECKPOINT 8: Phone verification successful');

      const emailOtpInput = await verifyOtpInitialState();

      Logger.log('CHECKPOINT 9: Email OTP initial state verified');

      await enterDevelopmentOtp(
        emailOtpInput,
        '/auth/login'
      );

      Logger.log('CHECKPOINT 10: Email verification successful');

      await verifySuccessToast(
        'Email verified successfully'
      );

      Logger.log('CHECKPOINT 11: Registration completed successfully');
    },
    60000
  );
});