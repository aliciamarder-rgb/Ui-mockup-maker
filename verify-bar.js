const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1080 });
  
  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    
    // Switch to Gemini mode to see the bar
    console.log('Switching to Gemini RCS...');
    await page.click('button:has-text("Gemini")');
    await new Promise(r => setTimeout(r, 2000)); // Wait for render

    await page.screenshot({ path: '/Users/aliciamarder/Desktop/final-check-bottom-bar.png' });
    console.log('Final screenshot saved to Desktop as final-check-bottom-bar.png');

  } catch (e) {
    console.error('Test failed:', e);
  } finally {
    await browser.close();
  }
})();
