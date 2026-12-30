const { Builder } = require('selenium-webdriver');

async function run() {
  console.log("Building driver...");
  const driver = await new Builder().forBrowser('chrome').build();
  console.log("Driver built");
  await driver.get('https://www.google.com');
  await driver.sleep(5000);
  await driver.quit();
}

run();