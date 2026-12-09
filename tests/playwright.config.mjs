import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir: '.', testMatch: '**/*.spec.mjs', retries: 0, workers: 2, timeout: 60000,
 use: {baseURL:'http://127.0.0.1:8745', timezoneId:'Europe/London', trace:'retain-on-failure'},
 projects: ['chromium','firefox','webkit'].map(browserName=>({name:browserName,use:{browserName}})),
 webServer:{command:'python3 -m http.server 8745 --bind 127.0.0.1 --directory ..',url:'http://127.0.0.1:8745/',reuseExistingServer:false}
});
