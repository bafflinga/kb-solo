// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createTestRoot, destroyTestRoot } from '../test/render'
import type { TestRoot } from '../test/render'
import { GenerationBadge } from './GenerationBadge'

describe('GenerationBadge', () => {
  let container: HTMLDivElement
  let root: TestRoot['root']

  beforeEach(() => {
    localStorage.setItem('kb-solo.settings', JSON.stringify({ locale: 'en' }))
    ;({ container, root } = createTestRoot())
  })

  afterEach(() => {
    destroyTestRoot({ container, root })
  })

  it('shows the resolved area and sentence source', async () => {
    await act(async () => {
      root.render(
        <GenerationBadge
          generation={{ areaId: 'commerce', sentenceSource: 'phrase' }}
        />,
      )
    })

    expect(container.querySelector('.generation-badge')?.textContent).toBe(
      'Generated · Commerce · Faker phrases',
    )
  })

  it('renders nothing without generation metadata', async () => {
    await act(async () => {
      root.render(<GenerationBadge />)
    })
    expect(container.querySelector('.generation-badge')).toBeNull()
  })
})
