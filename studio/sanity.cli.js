import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: 'production',
  },
  // TODO: set studioHost (e.g. 'ect') and deployment.appId after the first
  // `sanity deploy`, so redeploys land on the same studio.
  deployment: {
    autoUpdates: true,
  },
})
