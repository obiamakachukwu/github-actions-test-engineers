import 'dotenv/config';

const ENV = process.env.TEST_ENV || 'dev';

const baseUrl =
  ENV === 'dev' ? process.env.DEV_BASE_URL :
  ENV === 'staging' ? process.env.STAGING_BASE_URL :
  ENV === 'stagingFeatures' ? process.env.STAGING_FEATURES_BASE_URL :
  ENV === 'prod' ? process.env.PROD_BASE_URL :
  undefined;

if (!baseUrl) {
  throw new Error(`No base URL defined for environment: ${ENV}`);
}

export const environment = { baseUrl };