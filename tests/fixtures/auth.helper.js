const { expect } = require('@playwright/test');

class AuthHelper {
  constructor(page) {
    this.page = page;
  }

  async loginAsAdmin() {
    const baseURL = process.env.BASE_URL || 'https://devlbc.juvomos.com';
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL y ADMIN_PASSWORD deben estar definidos en .env');
    }

    await this.page.goto(baseURL + '/login');
    await expect(this.page.locator('#email')).toBeVisible({ timeout: 15000 });
    await this.page.locator('#email').fill(email);
    await this.page.locator('#password').fill(password);
    await this.page.getByRole('button', { name: /sign in/i }).click();
    await this.page.waitForURL(/.*\/admin/, { timeout: 15000 });
  }
}

module.exports = { AuthHelper };
