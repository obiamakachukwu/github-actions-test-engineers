/*
  Enable debug logging:

  PowerShell:
  $env:DEBUG = "true"
  npx jest tests/registered-user/airtime.test.ts --runInBand

  Disable debug logging:

  PowerShell:
  $env:DEBUG = "false"
  npx jest tests/registered-user/airtime.test.ts --runInBand
*/

export class Logger {
  static readonly DEBUG =
    process.env.DEBUG?.toLowerCase() === 'true';

  static log(message: string): void {
    if (Logger.DEBUG) {
      console.log(message);
    }
  }

  static error(message: string, error?: unknown): void {
    console.error(message, error ?? '');
  }
}