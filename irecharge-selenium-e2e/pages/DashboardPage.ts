// Verifies dashboard and navigation to related pages.

import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';
import { Logger } from '../utils/Logger';

export class DashboardPage extends BasePage {
  private readonly airtimeLinkLocator = By.css('a[href="/dashboard/airtime"]');

  async verifyPageLoaded(): Promise<void> {
    await this.verifyUrlContains('/dashboard', 120000);
    Logger.log('[DashboardPage] Dashboard page loaded.');
  }

  async goToAirtimePage(): Promise<void> {
    await this.clickElementWithRetry(this.airtimeLinkLocator, 5);
    await this.verifyUrlContains('/dashboard/airtime', 120000);
    Logger.log('[DashboardPage] Navigated to Airtime page.');
  }
}