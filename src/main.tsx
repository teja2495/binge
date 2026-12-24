import { monitorSession } from '@/shared/lib/account'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { setUpInstall } from '@/features/install/installStore'
import { syncLibraryAcrossTabs } from '@/features/library/model/store'
import '@/styles/global.css'

monitorSession()
setUpInstall()
syncLibraryAcrossTabs()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
