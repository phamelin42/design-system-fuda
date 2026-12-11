import { defineConfig } from '@playwright/test';

// Un port réglable : la machine héberge d'autres serveurs, et le serveur d'un e2e ne doit pas être confondu avec eux.
const port = Number(process.env['E2E_PORT'] ?? 6006);

export default defineConfig({
  testDir: 'e2e',
  snapshotPathTemplate: 'e2e/__screenshots__/{arg}{ext}',
  fullyParallel: true,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 960, height: 640 },
    // Pour utiliser un Chromium déjà installé : PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/chemin/vers/chrome
    launchOptions: {
      executablePath: process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH'],
      // Text hinting follows the fontconfig of the machine; without hinting the captures do not depend on it.
      args: ['--font-render-hinting=none'],
    },
  },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: 'disabled' } },
  webServer: {
    command: `npx http-server storybook-static -p ${port} -s`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
