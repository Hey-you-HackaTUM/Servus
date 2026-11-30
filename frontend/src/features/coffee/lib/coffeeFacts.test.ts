import { describe, expect, it } from 'vitest'
import { BATHTUB_LITRES, CUP_HEIGHT_M, CUP_LITRES, EVENT_START, LANDMARKS, MINUTES_PER_CUP, coffeeFacts, cupStack } from './coffeeFacts'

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

describe('coffeeFacts', () => {
  it('is all zero before the first coffee', () => {
    expect(coffeeFacts(0)).toEqual({ litres: 0, bathtubs: 0, days: 0 })
  })

  it('counts 0.2 l per cup, 150 l per bathtub and ten minutes per cup', () => {
    const facts = coffeeFacts(750)
    expect(facts.litres).toBe(150)
    expect(facts.bathtubs).toBe(1)
    expect(facts.days).toBeCloseTo(7500 / 60 / 24, 10)
  })

  it('gives the numbers the screens round for display', () => {
    const few = coffeeFacts(49)
    expect(few.litres.toFixed(1)).toBe('9.8')
    expect(few.bathtubs.toFixed(2)).toBe('0.07')
    expect(few.days.toFixed(1)).toBe('0.3')

    const many = coffeeFacts(12345)
    expect(Math.round(many.litres)).toBe(2469)
    expect(many.bathtubs.toFixed(1)).toBe('16.5')
    expect(many.days.toFixed(1)).toBe('85.7')
  })

  it('stays below one bathtub until the 750th cup', () => {
    expect(coffeeFacts(749).bathtubs).toBeLessThan(1)
    expect(coffeeFacts(750).bathtubs).toBeGreaterThanOrEqual(1)
  })
})
