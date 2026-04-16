import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  const url = "https://docs.google.com/presentation/d/1zWXd1bJiC0KtUTh6wGIHozNbtTmv6EzhAawWk1EndCo/edit?resourcekey=0-dq3qUuX9vSXmWPSzOBUb1w&slide=id.g3cb71448096_0_1132#slide=id.g3cb71448096_0_1132";
  
  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  
  // Wait for the slide canvas to be visible
  await page.waitForSelector('.punch-viewer-svgpage-svgcontainer', { timeout: 30000 }).catch(() => console.log('SVG container not found, waiting a bit more...'));
  await new Promise(r => setTimeout(r, 5000)); // wait for full render
  
  console.log('Taking screenshot...');
  await page.screenshot({ path: 'slide.png' });
  
  console.log('Screenshot saved to slide.png');
  await browser.close();
})();
