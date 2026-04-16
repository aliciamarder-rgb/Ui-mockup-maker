import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  const url = "https://docs.google.com/presentation/d/1zWXd1bJiC0KtUTh6wGIHozNbtTmv6EzhAawWk1EndCo/preview?resourcekey=0-dq3qUuX9vSXmWPSzOBUb1w&slide=id.g3cb71448096_0_1132";
  
  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  
  await new Promise(r => setTimeout(r, 10000)); // wait 10 seconds
  
  console.log('Taking screenshot...');
  await page.screenshot({ path: 'slide_preview.png' });
  
  // Extract all images
  const images = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('image')).map(img => img.getAttribute('href') || img.getAttribute('xlink:href')).filter(Boolean);
  });
  console.log('Found SVG images:', images.length);
  if (images.length > 0) {
      import('fs').then(fs => fs.writeFileSync('extracted_images.json', JSON.stringify(images, null, 2)));
  }

  await browser.close();
})();