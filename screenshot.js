const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1000 });
  await page.goto('file:///Users/benjaminsander/Honourscalculator/index.html');
  
  // Wait for the dropzone
  await page.waitForSelector('#file-input');
  
  // Upload the file
  const inputUploadHandle = await page.$('#file-input');
  await inputUploadHandle.uploadFile('/Users/benjaminsander/Honourscalculator/S4747800_UNOFFICIAL_TRANSCRIPT_011210641.pdf');
  
  // Wait for the results to appear
  await page.waitForSelector('#results-view', { visible: true });
  // Add a small delay for animations to finish
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await page.screenshot({ path: '/Users/benjaminsander/Honourscalculator/assets/screenshot.png' });
  await browser.close();
})();
