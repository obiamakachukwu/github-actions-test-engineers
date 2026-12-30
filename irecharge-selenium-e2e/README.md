Running Tests Against Different Environments

# PowerShell
$env:TEST_ENV="dev"; npx jest tests/registered-user/airtime.test.ts --runInBand
$env:TEST_ENV="staging"; npx jest tests/registered-user/airtime.test.ts --runInBand
$env:TEST_ENV="stagingFeatures"; npx jest tests/registered-user/airtime.test.ts --runInBand
$env:TEST_ENV="prod"; npx jest tests/registered-user/airtime.test.ts --runInBand

# Git bash
TEST_ENV=dev npx jest tests/registered-user/airtime.test.ts --runInBand
TEST_ENV=staging npx jest tests/registered-user/airtime.test.ts --runInBand
TEST_ENV=stagingFeatures npx jest tests/registered-user/airtime.test.ts --runInBand
TEST_ENV=prod npx jest tests/registered-user/airtime.test.ts --runInBand

# Command prompt
set TEST_ENV=dev && npx jest tests/registered-user/airtime.test.ts --runInBand
set TEST_ENV=staging && npx jest tests/registered-user/airtime.test.ts --runInBand
set TEST_ENV=stagingFeatures && npx jest tests/registered-user/airtime.test.ts --runInBand
set TEST_ENV=prod && npx jest tests/registered-user/airtime.test.ts --runInBand