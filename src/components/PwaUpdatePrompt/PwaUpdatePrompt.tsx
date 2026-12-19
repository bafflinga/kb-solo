import { useSyncExternalStore } from 'react'
import {
  dismissNeedRefresh,
  dismissOfflineReady,
  getPwaStatus,
  reloadForUpdate,
  subscribePwa,
} from '../../pwa/registration'
import PwaUpdatePromptView from './PwaUpdatePromptView'

export default function PwaUpdatePrompt() {
  const { needRefresh, offlineReady } = useSyncExternalStore(
    subscribePwa,
    getPwaStatus,
  )

  return (
    <PwaUpdatePromptView
      needRefresh={needRefresh}
      offlineReady={offlineReady}
      onReload={reloadForUpdate}
      onDismissUpdate={dismissNeedRefresh}
      onDismissOffline={dismissOfflineReady}
    />
  )
}
