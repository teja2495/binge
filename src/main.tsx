import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { syncLibraryAcrossTabs } from '@/features/library/model/store'
import '@/styles/global.css'

syncLibraryAcrossTabs()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
