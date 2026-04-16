const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  const consoleMessages = [];
  page.on('console', msg => {
    consoleMessages.push(msg.text());
    console.log('BROWSER CONSOLE:', msg.text());
  });

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    
    // Wait for the specific element to appear
    console.log('Waiting for H2 element...');
    try {
      await page.waitForSelector('h2', { timeout: 5000 });
    } catch (e) {
      console.log('H2 not found via selector');
    }

    // Check for the specific text
    const headersData = await page.evaluate(() => {
      const headers = Array.from(document.querySelectorAll('h2'));
      return headers.map(h => h.innerText);
    });
    console.log('Detected H2 headers:', headersData);
    
    const textFound = headersData.some(text => text.toUpperCase().includes('2. MATERIAL YOU THEME'));
    
    console.log('Text "2. Material You Theme" found:', textFound);
    
    // Check for hydration errors
    const hydrationError = consoleMessages.some(msg => 
      msg.toLowerCase().includes('hydration') || 
      msg.toLowerCase().includes('mismatch')
    );
    console.log('Hydration error detected in console:', hydrationError);

    await page.screenshot({ path: '/Users/aliciamarder/Desktop/hydration-check.png', fullPage: true });
    console.log('Screenshot saved to Desktop as hydration-check.png');

    if (!textFound || hydrationError) {
      console.error('VERIFICATION FAILED');
      process.exit(1);
    } else {
      console.log('VERIFICATION SUCCESSFUL');
    }
  } catch (e) {
    console.error('Test failed:', e);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
