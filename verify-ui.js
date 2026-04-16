const puppeteer = require('puppeteer');
(async () => {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 1080 });
    await page.goto('http://localhost:3005', { waitUntil: 'networkidle2', timeout: 30000 });
    await page.screenshot({ path: '/Users/aliciamarder/Desktop/ui-verification-check-3005.png' });
    console.log('Screenshot saved to Desktop as ui-verification-check-3005.png');
    await browser.close();
  } catch (e) {
    console.error('Screenshot failed:', e.message);
    process.exit(1);
  }
})();
