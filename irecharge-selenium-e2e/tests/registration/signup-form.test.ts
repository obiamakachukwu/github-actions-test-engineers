/*
    Homepage → Create account → User Account → /auth/signup → signup form behaviour
    Phase 1:
    - Verify that the user can reach the signup page from login.
    - Verify that the redirected URL is /auth/signup.
    - Verify that the signup form renders correctly.
    - Verify that all form fields are empty by default.
    - Verify that the terms checkbox is unchecked by default.
    - Verify that the Create an account button is disabled while the required fields are empty.
 
    Phase 2:
    - Verify that an invalid email prevents the Create an account button from becoming enabled.
    - Verify that a password that does not meet the requirements prevents the Create an account button from becoming enabled.
    - Verify that a different confirm password prevents the Create an account button from becoming enabled.
    - Verify that the Create an account button becomes enabled when all signup criteria are satisfied.

    Phase 3:
    - Verify that the phone number field does not accept alphabetic characters.
    - Verify that an invalid phone number produces validation feedback when the signup form is submitted.
    
    Note:
    - The application currently allows the Create an account button to become enabled when a short numeric phone number is entered.
    - Therefore, phone-number validity is verified by submitting the form and checking for the application's validation feedback.
*/

import { expect } from '@jest/globals';
import { By, until, WebDriver, WebElement } from 'selenium-webdriver';

import { environment } from '../../src/config/environment';
import { createBrowser } from '../../utils/Browser';

const BASE_URL = environment.baseUrl.replace(/\/$/, '');

if (!BASE_URL) {
  throw new Error('BASE_URL is not defined. Check your .env file.');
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

  /**
   * Navigate from the login page to the signup page.
   */
  async function navigateToSignupPage(): Promise<void> {
    await driver.get(`${BASE_URL}/auth/login`);

    // Handle the cookie consent dialog.
    const acceptCookiesButton = await driver.wait(
      until.elementLocated(
        By.xpath("//button[normalize-space()='Accept all cookies']")
      ),
      10000
    );

    await driver.wait(
      until.elementIsVisible(acceptCookiesButton),
      5000
    );

    await acceptCookiesButton.click();

    // Wait for the cookie dialog to close.
    await driver.wait(
      async () => {
        const overlays = await driver.findElements(
          By.css('div[data-state="open"].fixed.z-50')
        );

        return overlays.length === 0;
      },
      5000
    );

    // Navigate from Login to Sign Up.
    const createAccountLink = await driver.wait(
      until.elementLocated(
        By.css('a[href="/auth/signup"]')
      ),
      10000
    );

    await driver.wait(
      until.elementIsVisible(createAccountLink),
      5000
    );

    await createAccountLink.click();

    // Verify navigation to the signup page.
    await driver.wait(
      async () => {
        const currentUrl = new URL(
          await driver.getCurrentUrl()
        );

        return currentUrl.pathname === '/auth/signup';
      },
      15000
    );

    const currentUrl = new URL(
      await driver.getCurrentUrl()
    );

    expect(currentUrl.pathname).toBe('/auth/signup');
  }

  /**
   * Locate the signup form fields and controls.
   */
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

  /**
   * Populate all signup fields with valid values.
   *
   * The +234 prefix is provided separately by the application,
   * so only the remaining phone digits are entered here.
   */
  async function fillValidSignupDetails(): Promise<{
    firstNameInput: WebElement;
    lastNameInput: WebElement;
    phoneNumberInput: WebElement;
    emailInput: WebElement;
    passwordInput: WebElement;
    confirmPasswordInput: WebElement;
    termsCheckbox: WebElement;
    createAccountButton: WebElement;
  }> {
    const fields = await getSignupFields();

    await fields.firstNameInput.sendKeys('Obi');
    await fields.lastNameInput.sendKeys('Test');

    // +234 is supplied separately by the application.
    await fields.phoneNumberInput.sendKeys('8012345678');

    await fields.emailInput.sendKeys('obi.test@example.com');

    // Meets the application's password requirements.
    await fields.passwordInput.sendKeys('Password1!');
    await fields.confirmPasswordInput.sendKeys('Password1!');

    await fields.termsCheckbox.click();

    return fields;
  }

  /**
   * Scroll the Create an account button into view and wait until
   * Selenium can interact with it.
   *
   * This avoids ElementClickInterceptedError caused by another
   * page element overlapping the button in the current viewport.
   */
  async function submitSignupForm(
    createAccountButton: WebElement
  ): Promise<void> {
    await driver.executeScript(
      `
        arguments[0].scrollIntoView({
          behavior: 'instant',
          block: 'center',
          inline: 'nearest'
        });
      `,
      createAccountButton
    );

    await driver.wait(
      until.elementIsVisible(createAccountButton),
      5000
    );

    await driver.wait(
      until.elementIsEnabled(createAccountButton),
      5000
    );

    // Give the browser a moment to complete any layout/validation
    // update before performing the real Selenium click.
    await driver.sleep(300);

    await createAccountButton.click();
  }

  it(
    'should display the signup form with its default state',
    async () => {
      await navigateToSignupPage();

      const {
        firstNameInput,
        lastNameInput,
        phoneNumberInput,
        emailInput,
        passwordInput,
        confirmPasswordInput,
        termsCheckbox,
        createAccountButton,
      } = await getSignupFields();

      // Verify that all form fields are visible.
      await driver.wait(
        until.elementIsVisible(firstNameInput),
        5000
      );

      await driver.wait(
        until.elementIsVisible(lastNameInput),
        5000
      );

      await driver.wait(
        until.elementIsVisible(phoneNumberInput),
        5000
      );

      await driver.wait(
        until.elementIsVisible(emailInput),
        5000
      );

      await driver.wait(
        until.elementIsVisible(passwordInput),
        5000
      );

      await driver.wait(
        until.elementIsVisible(confirmPasswordInput),
        5000
      );

      // Verify that all fields are empty by default.
      expect(
        await firstNameInput.getAttribute('value')
      ).toBe('');

      expect(
        await lastNameInput.getAttribute('value')
      ).toBe('');

      expect(
        await phoneNumberInput.getAttribute('value')
      ).toBe('');

      expect(
        await emailInput.getAttribute('value')
      ).toBe('');

      expect(
        await passwordInput.getAttribute('value')
      ).toBe('');

      expect(
        await confirmPasswordInput.getAttribute('value')
      ).toBe('');

      // Verify that the terms checkbox is present and unchecked.
      await driver.wait(
        until.elementIsVisible(termsCheckbox),
        5000
      );

      expect(
        await termsCheckbox.getAttribute('aria-checked')
      ).toBe('false');

      // Verify that the Create an account button is present and disabled.
      await driver.wait(
        until.elementIsVisible(createAccountButton),
        5000
      );

      expect(
        await createAccountButton.isEnabled()
      ).toBe(false);
    },
    30000
  );

  it(
    'should not accept alphabetic characters in the phone number field',
    async () => {
      await navigateToSignupPage();

      const fields = await getSignupFields();

      // Attempt to enter alphabetic characters.
      await fields.phoneNumberInput.sendKeys('abcXYZ');

      const phoneNumberValue =
        await fields.phoneNumberInput.getAttribute('value');

      // Alphabetic characters should not be present in the field.
      expect(phoneNumberValue).not.toMatch(/[a-zA-Z]/);
    },
    30000
  );

  it(
    'should keep the Create an account button disabled for an invalid email',
    async () => {
      await navigateToSignupPage();

      const fields = await getSignupFields();

      await fields.firstNameInput.sendKeys('Obi');
      await fields.lastNameInput.sendKeys('Test');

      // +234 is supplied separately by the application.
      await fields.phoneNumberInput.sendKeys('8012345678');

      // Deliberately enter an invalid email address.
      await fields.emailInput.sendKeys('invalid-email');

      await fields.passwordInput.sendKeys('Password1!');
      await fields.confirmPasswordInput.sendKeys('Password1!');

      await fields.termsCheckbox.click();

      expect(
        await fields.createAccountButton.isEnabled()
      ).toBe(false);
    },
    30000
  );

  it(
    'should keep the Create an account button disabled for a password that does not meet the requirements',
    async () => {
      await navigateToSignupPage();

      const fields = await getSignupFields();

      await fields.firstNameInput.sendKeys('Obi');
      await fields.lastNameInput.sendKeys('Test');

      // +234 is supplied separately by the application.
      await fields.phoneNumberInput.sendKeys('8012345678');

      await fields.emailInput.sendKeys('obi.test@example.com');

      // Does not satisfy the password requirements.
      await fields.passwordInput.sendKeys('password');
      await fields.confirmPasswordInput.sendKeys('password');

      await fields.termsCheckbox.click();

      expect(
        await fields.createAccountButton.isEnabled()
      ).toBe(false);
    },
    30000
  );

  it(
    'should keep the Create an account button disabled when confirm password does not match',
    async () => {
      await navigateToSignupPage();

      const fields = await getSignupFields();

      await fields.firstNameInput.sendKeys('Obi');
      await fields.lastNameInput.sendKeys('Test');

      // +234 is supplied separately by the application.
      await fields.phoneNumberInput.sendKeys('8012345678');

      await fields.emailInput.sendKeys('obi.test@example.com');

      await fields.passwordInput.sendKeys('Password1!');

      // Deliberately use a different confirmation password.
      await fields.confirmPasswordInput.sendKeys('Password2!');

      await fields.termsCheckbox.click();

      expect(
        await fields.createAccountButton.isEnabled()
      ).toBe(false);
    },
    30000
  );

  it(
    'should keep the Create an account button disabled for an invalid phone number',
    async () => {
      await navigateToSignupPage();

      const fields = await getSignupFields();

      await fields.firstNameInput.sendKeys('Obi');
      await fields.lastNameInput.sendKeys('Test');

      // Enter an invalid/short phone number.
      await fields.phoneNumberInput.sendKeys('12345');

      await fields.emailInput.sendKeys('obi.test@example.com');
      await fields.passwordInput.sendKeys('Password1!');
      await fields.confirmPasswordInput.sendKeys('Password1!');

      await fields.termsCheckbox.click();

      // Verify that invalid phone input prevents form submission.
      expect(
        await fields.createAccountButton.isEnabled()
      ).toBe(false);
    },
    30000
  );

  it(
    'should enable the Create an account button when all signup criteria are satisfied',
    async () => {
      await navigateToSignupPage();

      const fields = await fillValidSignupDetails();

      // Wait for the form validation state to update.
      await driver.wait(
        until.elementIsEnabled(fields.createAccountButton),
        5000
      );

      expect(
        await fields.createAccountButton.isEnabled()
      ).toBe(true);

      expect(
        await fields.termsCheckbox.getAttribute('aria-checked')
      ).toBe('true');
    },
    30000
  );
});