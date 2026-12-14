export default async function run(page) {
  await page.goto('http://localhost:8766/');
  await page.waitForSelector('#itemGrid .item-card');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: 'C:\\Users\\daniy\\Downloads\\FindIt-Smart-Lost-and-Found\\FindIt\\cyber-mint-dashboard.png', fullPage: true });
  await page.locator('[data-view="matches"]').click();
  await page.screenshot({ path: 'C:\\Users\\daniy\\Downloads\\FindIt-Smart-Lost-and-Found\\FindIt\\cyber-mint-matches.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'C:\\Users\\daniy\\Downloads\\FindIt-Smart-Lost-and-Found\\FindIt\\cyber-mint-mobile.png', fullPage: true });
  return { dashboard: await page.locator('#pageTitle').textContent(), matchCards: await page.locator('.match-card').count(), mobileWidth: await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth })) };
}
