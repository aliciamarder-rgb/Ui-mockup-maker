const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200 });
  
  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    
    const templates = [
      { id: 'android-rcs', name: 'Android RCS' },
      { id: 'gemini-home', name: 'Gemini Home' },
      { id: 'gemini-chat', name: 'Gemini Chat' },
      { id: 'gemini-live-full', name: 'Gemini Live' }
    ];

    for (const t of templates) {
      console.log(`Testing Template: ${t.name}`);
      
      // Find the button by text content
      await page.evaluate((text) => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const target = buttons.find(b => b.innerText.includes(text));
        if (target) target.click();
      }, t.name);
      
      // Wait for React/Remotion to render
      await new Promise(r => setTimeout(r, 2000));
      
      const screenshotPath = `/Users/aliciamarder/Desktop/template-check-${t.id}.png`;
      await page.screenshot({ path: screenshotPath });
      console.log(`Saved screenshot: ${screenshotPath}`);
    }

    console.log('VERIFICATION COMPLETE');
  } catch (e) {
    console.error('Test failed:', e);
  } finally {
    await browser.close();
  }
})();
