import { test, expect } from '@playwright/test';

test('no hydration errors and correct text', async ({ page }) => {
  const consoleMessages: string[] = [];
  page.on('console', msg => {
    consoleMessages.push(msg.text());
    console.log('BROWSER CONSOLE:', msg.text());
  });

  await page.goto('http://localhost:3000');
  
  // Wait for the page to be stable
  await page.waitForLoadState('networkidle');

  // Check for the specific text
  const sectionTitle = page.locator('h2:has-text("3. Material You Palette")');
  await expect(sectionTitle).toBeVisible();

  // Check for hydration errors in console
  const hydrationError = consoleMessages.some(msg => 
    msg.toLowerCase().includes('hydration') || 
    msg.toLowerCase().includes('mismatch')
  );
  
  if (hydrationError) {
    throw new Error('Hydration error detected in browser console');
  }
});
