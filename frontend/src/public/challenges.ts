import type { ChallengeSlug } from '../api/client'

export const CHALLENGES: Record<ChallengeSlug, { path: string; label: string; title: [string, string]; intro: string }> = {
  meme: {
    path: '/c/meme',
    label: 'Meme challenge',
    title: ['Finish the ', 'meme'],
    intro: 'One line is enough. Make a stranger laugh.',
  },
  coffee: {
    path: '/c/coffee',
    label: 'Coffee challenge',
    title: ['How much ', 'coffee?'],
    intro: 'Just got a coffee? Tap it in. One tap, that’s it.',
  },
  compliments: {
    path: '/c/compliments',
    label: 'Compliment board',
    title: ['Say something ', 'nice'],
    intro: 'Leave a compliment for whoever reads it next.',
  },
}

export const MEME_PROMPT = 'When it’s 3 a.m. and the demo suddenly works:'

export const COMPLIMENT_IDEAS = [
  'You make this place friendlier.',
  'Whatever you’re building: keep going, it looks good on you.',
  'Your laugh is contagious in the best way.',
]
