import { createStore } from '../utils/createStore'

/** Simulated car position, shared by the button panel and the displays. */
export const FLOORS = ['G', '1', '2', '3', '4', '5', '6', '7', '8', '9']
export const travel = createStore({ floor: 0, target: 0 })

let timer = 0
export function callFloor(target: number) {
  travel.set({ target })
  clearInterval(timer)
  timer = window.setInterval(() => {
    const { floor, target: t } = travel.get()
    if (floor === t) { clearInterval(timer); return }
    travel.set({ floor: floor + Math.sign(t - floor) })
  }, 650)
}
