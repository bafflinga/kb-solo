import { act } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'

const scope = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
scope.IS_REACT_ACT_ENVIRONMENT = true

export interface TestRoot {
  container: HTMLDivElement
  root: Root
}

/** Creates a detached container attached to the document and a React root. */
export function createTestRoot(): TestRoot {
  const container = document.createElement('div')
  document.body.appendChild(container)
  return { container, root: createRoot(container) }
}

/** Unmounts the React root and removes its container from the document. */
export function destroyTestRoot({ container, root }: TestRoot): void {
  act(() => {
    root.unmount()
  })
  container.remove()
}
