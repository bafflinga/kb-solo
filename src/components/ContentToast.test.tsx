// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTestRoot, destroyTestRoot } from '../test/render'
import type { TestRoot } from '../test/render'
import { ContentToast } from './ContentToast'

describe('ContentToast', () => {
  let container: HTMLDivElement
  let root: TestRoot['root']

  beforeEach(() => {
    ;({ container, root } = createTestRoot())
  })

  afterEach(() => {
    destroyTestRoot({ container, root })
    vi.useRealTimers()
  })

  it('dismisses itself after three seconds', async () => {
    vi.useFakeTimers()
    const onDismiss = vi.fn()

    await act(async () => {
      root.render(
        <ContentToast
          message={{ id: 1, text: 'Content saved' }}
          onDismiss={onDismiss}
        />,
      )
    })

    expect(container.textContent).toContain('Content saved')
    expect(container.querySelector('[role="status"]')).not.toBeNull()

    await act(async () => {
      vi.advanceTimersByTime(3000)
    })

    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('renders nothing without a message', async () => {
    await act(async () => {
      root.render(<ContentToast message={null} onDismiss={vi.fn()} />)
    })

    expect(container.textContent).toBe('')
  })
})
