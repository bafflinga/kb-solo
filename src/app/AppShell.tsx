import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { mapFocusCodes, resolveLessonLayout } from './lessonLayout'
import { usedCodesForLesson } from './lessonPreview'
import { MenuScreen } from './MenuScreen'
import { routeKey } from './navigation'
import {
  getLessonVisibilityState,
  lessonsFor,
  setLessonHidden,
  setLessonsEnabled,
  setLessonsInverted,
  subscribeLessonVisibility,
} from './lessonVisibility'
import { LessonScreen } from './LessonScreen'
import { loadSettings, updateSettings } from './settings'
import type { AppSettings, ClearScope } from './settings'
import { SettingsDrawer } from './SettingsDrawer'
import { useContentPreview } from './useContentPreview'
import { useFaker } from './useFaker'
import { navigate, useHashRoute } from './useHashRoute'
import { useSettingsDrawer } from './useSettingsDrawer'
import { setMuted } from '../audio/audio'
import { getLayout, layoutForProfile, profileOf } from '../domain/layout'
import {
  getContentStatus,
  loadLanguage,
  refreshStatus,
} from '../domain/lessons/contentStore'
import { getLessonMeta } from '../domain/lessons/registry'
import type { Code, ContentLanguage } from '../domain/types'
import { useI18n } from '../i18n'
import {
  allProgress,
  clearProgress,
  completedLessonIds,
  loadProgress,
  mergeProgress,
  saveProgress,
} from '../storage/progress'
import type { LessonResult } from '../storage/progress'
import { ContentToast } from '../components/ContentToast'
import type { ToastMessage } from '../components/ContentToast'
import { createKeyboardController } from '../components/Keyboard/keyboardController'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import PwaUpdatePrompt from '../components/PwaUpdatePrompt/PwaUpdatePrompt'

const ContentScreen = lazy(() =>
  import('../screens/ContentScreen/ContentScreen').then((module) => ({
    default: module.ContentScreen,
  })),
)
const StatsScreen = lazy(() =>
  import('../screens/StatsScreen/StatsScreen').then((module) => ({
    default: module.StatsScreen,
  })),
)

export default function AppShell() {
  const i18n = useI18n()
  const { t, locale, setLocale } = i18n
  const route = useHashRoute()

  const loadingPanel = (title: string) => (
    <section className="panel grid gap-4">
      <h2 className="m-0 text-[1.1rem]">{title}</h2>
      <p>{t('loadingContent')}</p>
    </section>
  )
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [, setProgressVersion] = useState(0)
  const [contentVersion, setContentVersion] = useState(0)
  const [hovered, setHovered] = useState<{ id: string; key: string } | null>(
    null,
  )
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const tRef = useRef(t)
  const currentKey = routeKey(route)
  const faker = useFaker(settings.generatedContent, settings.contentLanguage)
  const previewContent = useContentPreview(
    settings.contentLanguage,
    contentVersion,
  )
  const { open: settingsOpen, close: closeSettings, toggle: toggleSettings } =
    useSettingsDrawer(currentKey)

  useEffect(() => {
    tRef.current = t
  }, [t])

  const notify = useCallback((text: string): void => {
    setToast({ id: Date.now() + Math.random(), text })
  }, [])
  const dismissToast = useCallback((): void => setToast(null), [])
  const handleContentChange = useCallback((): void => {
    setContentVersion((version) => version + 1)
  }, [])

  useEffect(() => {
    setMuted(!settings.sound)
  }, [settings.sound])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await loadLanguage(settings.contentLanguage)
        await refreshStatus()
        if (!cancelled) {
          const status = getContentStatus()
          notify(
            tRef.current('contentCached', {
              cached: status.cached,
              total: status.total,
            }),
          )
        }
      } catch (error) {
        console.error(error)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [settings.contentLanguage, notify])

  function patch(next: Partial<AppSettings>): void {
    setSettings(updateSettings(next))
  }

  function changeLocale(next: typeof locale): void {
    setLocale(next)
    patch({ locale: next })
  }

  function changeContentLanguage(next: ContentLanguage): void {
    patch({
      contentLanguage: next,
      layoutId: layoutForProfile(profileOf(settings.layoutId), next),
    })
  }

  function clear(scope: ClearScope): void {
    clearProgress(scope === 'all' ? undefined : scope)
    setProgressVersion((version) => version + 1)
  }

  function handleFinish(result: LessonResult): void {
    saveProgress(
      mergeProgress(loadProgress(result.lessonId, result.paceLevel), result),
    )
    setProgressVersion((version) => version + 1)
  }

  const progress = allProgress(settings.paceLevel)
  const completedIds = completedLessonIds()
  const visibility = useSyncExternalStore(
    subscribeLessonVisibility,
    getLessonVisibilityState,
  )

  const shownLessons = useMemo(() => lessonsFor(visibility), [visibility])
  const shownIds = useMemo(
    () => new Set(shownLessons.map((meta) => meta.id)),
    [shownLessons],
  )
  const lessons = useMemo(
    () =>
      shownLessons.filter(
        (meta) => meta.language === settings.contentLanguage,
      ),
    [shownLessons, settings.contentLanguage],
  )

  const [menuKeyboard] = useState(createKeyboardController)

  const keyLabels = useMemo<Partial<Record<Code, string>>>(
    () => ({
      Tab: t('key.Tab'),
      CapsLock: t('key.CapsLock'),
      ShiftLeft: t('key.ShiftLeft'),
      ShiftRight: t('key.ShiftRight'),
      Enter: t('key.Enter'),
      Backspace: t('key.Backspace'),
      Space: t('key.Space'),
    }),
    [t],
  )

  const menuLayout = getLayout(settings.layoutId)
  const lessonMeta =
    route.screen === 'lesson' ? getLessonMeta(route.lessonId) : undefined
  const lessonLayout = lessonMeta
    ? resolveLessonLayout(
        lessonMeta.language,
        lessonMeta.layoutId,
        settings.layoutId,
      )
    : menuLayout
  const focusCodes = useMemo(
    () => (lessonMeta ? mapFocusCodes(lessonMeta, lessonLayout) : undefined),
    [lessonMeta, lessonLayout],
  )

  const hiddenLesson =
    route.screen === 'lesson' &&
    lessonMeta !== undefined &&
    !shownIds.has(lessonMeta.id)

  useEffect(() => {
    if (hiddenLesson) {
      navigate('#/')
    }
  }, [hiddenLesson])

  const hoveredMeta =
    route.screen === 'menu' && hovered?.key === currentKey
      ? lessons.find((meta) => meta.id === hovered.id)
      : undefined
  const previewLayout = hoveredMeta
    ? resolveLessonLayout(
        hoveredMeta.language,
        hoveredMeta.layoutId,
        settings.layoutId,
      )
    : menuLayout
  const previewCodes = useMemo(
    () =>
      hoveredMeta
        ? usedCodesForLesson(hoveredMeta, previewContent, previewLayout)
        : undefined,
    [hoveredMeta, previewContent, previewLayout],
  )

  return (
    <div className="app min-h-screen">
      <div className="app-shell inert:pointer-events-none" inert={settingsOpen}>
        <a
          className="skip-link absolute -left-[9999px] top-0 z-10 bg-fg px-3 py-2 text-base focus:left-0"
          href="#main"
        >
          {t('menu')}
        </a>
        <header className="app-header flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-[clamp(1rem,4vw,3rem)] py-4 max-[600px]:gap-2">
          <h1 className="m-0 text-[1.25rem]">{t('appName')}</h1>
          <LanguageSwitcher
            locale={locale}
            onChange={changeLocale}
            label={t('language')}
          />
          <nav
            aria-label={t('menu')}
            className="app-nav flex items-center gap-3 max-[600px]:w-full max-[600px]:justify-between"
          >
            <a
              href="#/"
              className={`nav-item ${route.screen === 'menu' ? 'active text-fg underline' : 'text-[#a9aebb]'}`}
              onClick={closeSettings}
            >
              {t('menu')}
            </a>
            <a
              href="#/stats"
              className={`nav-item ${route.screen === 'stats' ? 'active text-fg underline' : 'text-[#a9aebb]'}`}
              onClick={closeSettings}
            >
              {t('stats')}
            </a>
            {settings.showContentEditor && (
              <a
                href="#/content"
                className={`nav-item ${route.screen === 'content' ? 'active text-fg underline' : 'text-[#a9aebb]'}`}
                onClick={closeSettings}
              >
                {t('contentEditor')}
              </a>
            )}
            <button
              type="button"
              className={`nav-item ${settingsOpen ? 'active text-fg underline' : 'text-[#a9aebb]'}`}
              aria-expanded={settingsOpen}
              aria-controls="settings-drawer"
              onClick={toggleSettings}
            >
              {t('settings')}
            </button>
          </nav>
        </header>

        <main
          id="main"
          className="app-main mx-auto max-w-[900px] px-[clamp(1rem,4vw,3rem)] py-6 [&>*+*]:mt-6"
        >
          {route.screen === 'content' && (
            <Suspense fallback={loadingPanel(t('contentEditor'))}>
              <ContentScreen
                key={settings.contentLanguage}
                language={settings.contentLanguage}
                layoutId={settings.layoutId}
                onLayoutChange={(next) => patch({ layoutId: next })}
                version={contentVersion}
                onChange={handleContentChange}
                notify={notify}
                enabled={visibility.enabled}
                hiddenIds={visibility.hidden}
                onToggleHidden={(id, hidden) => setLessonHidden(id, hidden)}
              />
            </Suspense>
          )}

          {route.screen === 'stats' && (
            <Suspense fallback={loadingPanel(t('stats'))}>
              <StatsScreen
                progress={progress}
                lessons={shownLessons}
                paceLevel={settings.paceLevel}
              />
            </Suspense>
          )}

          {route.screen === 'lesson' && (
            <LessonScreen
              lessonMeta={lessonMeta}
              hidden={hiddenLesson}
              lessonLayout={lessonLayout}
              focusCodes={focusCodes}
              keyLabels={keyLabels}
              settings={settings}
              faker={faker}
              contentVersion={contentVersion}
              suspended={settingsOpen}
              lessons={lessons}
              best={progress.find((item) => item.lessonId === lessonMeta?.id)}
              onFinish={handleFinish}
            />
          )}

          {route.screen === 'menu' && (
            <MenuScreen
              contentLanguage={settings.contentLanguage}
              onContentLanguageChange={changeContentLanguage}
              previewLayout={previewLayout}
              menuKeyboard={menuKeyboard}
              previewCodes={previewCodes}
              keyLabels={keyLabels}
              lessons={lessons}
              progress={progress}
              completedIds={completedIds}
              shownIds={shownIds}
              unlockAll={settings.unlockAllLessons}
              onHover={(id) => setHovered(id ? { id, key: currentKey } : null)}
            />
          )}
        </main>
      </div>

      <SettingsDrawer
        open={settingsOpen}
        onClose={closeSettings}
        settings={settings}
        onPatch={patch}
        onClearProgress={clear}
        i18n={i18n}
        lessonsEnabled={visibility.enabled}
        lessonsInverted={visibility.inverted}
        onSetLessonsEnabled={setLessonsEnabled}
        onSetLessonsInverted={setLessonsInverted}
      />
      <PwaUpdatePrompt />
      <ContentToast message={toast} onDismiss={dismissToast} />
    </div>
  )
}
