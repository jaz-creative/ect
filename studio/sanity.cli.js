import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: 'production',
  },
  // TODO: set studioHost (e.g. 'ect') and deployment.appId after the first
  // `sanity deploy`, so redeploys land on the same studio.
  // Lets `sanity dev --host 0.0.0.0` be opened from the Tailscale hostname;
  // Vite answers 403 to any host it doesn't recognise.
  vite: (config) => ({
    ...config,
    server: {...config.server, allowedHosts: ['mac-mini.tailc0f2a6.ts.net']},
  }),
  deployment: {
    autoUpdates: true,
  },
})
