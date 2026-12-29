//Handles the registration form and its interactions.

import { By } from 'selenium-webdriver';

import { BasePage } from './BasePage';

export class SignupPage extends BasePage {
  private readonly signupFormLocator = By.css(
    'form'
  );

  //Verify that the user account sign-up page has loaded.
  async verifyPageLoaded(): Promise<void> {
    await this.verifyUrlContains(
      '/auth/signup',
      120000
    );

    await this.waitForElementVisible(
      this.signupFormLocator,
      90000
    );
  }
}