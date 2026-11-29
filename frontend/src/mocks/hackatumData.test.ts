import { describe, expect, it } from 'vitest'
import { BATHTUB_LITRES, CUP_HEIGHT_M, CUP_LITRES, EVENT_START, LANDMARKS, MINUTES_PER_CUP, cupStack } from './hackatumData'

describe('fixed facts', () => {
  it('keeps the assumptions the event screen shows', () => {
    expect(CUP_LITRES).toBe(0.2)
    expect(CUP_HEIGHT_M).toBe(0.095)
    expect(BATHTUB_LITRES).toBe(150)
    expect(MINUTES_PER_CUP).toBe(10)
    expect(EVENT_START.toISOString()).toBe('2026-11-27T17:00:00.000Z')
  })

  it('lists the landmarks from low to high', () => {
    expect(LANDMARKS).toEqual([
      { id: 'frauenkirche', name: 'Frauenkirche', heightM: 99, what: 'the Frauenkirche towers' },
      { id: 'olympiaturm', name: 'Olympiaturm', heightM: 291, what: 'the Olympiaturm' },
      { id: 'zugspitze', name: 'Zugspitze', heightM: 2962, what: 'the Zugspitze summit' },
    ])
  })
})

describe('cupStack', () => {
  it('starts at the foot of the Frauenkirche', () => {
    expect(cupStack(0)).toEqual({ stackM: 0, landmark: LANDMARKS[0], share: 0 })
  })

  it('stacks 9.5 cm per cup against the next landmark not reached yet', () => {
    const stack = cupStack(1000)
    expect(stack.stackM).toBeCloseTo(95, 10)
    expect(stack.landmark.id).toBe('frauenkirche')
    expect(stack.share).toBeCloseTo(95 / 99, 10)
  })

  it('moves on to the Olympiaturm once the Frauenkirche is passed', () => {
    expect(cupStack(1042).landmark.id).toBe('frauenkirche')
    const stack = cupStack(1043)
    expect(stack.landmark.id).toBe('olympiaturm')
    expect(stack.share).toBeCloseTo(99.085 / 291, 10)
  })

  it('moves on to the Zugspitze once the Olympiaturm is passed', () => {
    expect(cupStack(3063).landmark.id).toBe('olympiaturm')
    const stack = cupStack(3064)
    expect(stack.landmark.id).toBe('zugspitze')
    expect(stack.share).toBeCloseTo(291.08 / 2962, 10)
  })

  it('stays at the Zugspitze summit with a full share when the stack is higher than everything', () => {
    expect(cupStack(31178).share).toBeLessThan(1)
    expect(cupStack(31179)).toMatchObject({ landmark: LANDMARKS[2], share: 1 })
    const stack = cupStack(100000)
    expect(stack.stackM).toBeCloseTo(9500, 6)
    expect(stack).toMatchObject({ landmark: LANDMARKS[2], share: 1 })
  })
})
