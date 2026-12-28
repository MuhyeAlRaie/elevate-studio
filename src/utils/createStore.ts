import { useSyncExternalStore } from 'react'

export interface Store<T> {
  get: () => T
  set: (patch: Partial<T> | ((state: T) => Partial<T>)) => void
  subscribe: (fn: () => void) => () => void
  /** Selectors must return a stable reference (a slice of state, not a new object). */
  use: <R>(selector: (state: T) => R) => R
}

/** A very small external store, so the 3D scene and the interface can share state without a library. */
export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial
  const listeners = new Set<() => void>()
  const store: Store<T> = {
    get: () => state,
    set: (patch) => {
      state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
      listeners.forEach((l) => l())
    },
    subscribe: (fn) => { listeners.add(fn); return () => { listeners.delete(fn) } },
    use: (selector) => useSyncExternalStore(store.subscribe, () => selector(state)),
  }
  return store
}
