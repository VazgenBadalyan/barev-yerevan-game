import { loadEnv } from 'vite'
// Visit counting for the released site. Set YEREVAN_POSTHOG to the public
// project key and YEREVAN_POSTHOG_REGION to eu or us when building. Without a
// key the game counts nothing and asks no other site for anything.
export const countingSettings = () => countingPlace({ ...loadEnv('production', process.cwd(), 'YEREVAN_'), ...process.env })
export function countingPlace(env = process.env) {
  const key = (env.YEREVAN_POSTHOG || '').trim()
  if (!key) return null
  if (!/^phc_[A-Za-z0-9_-]{10,100}$/.test(key)) throw new Error('YEREVAN_POSTHOG must be the public project key, which starts with phc_')
  const region = (env.YEREVAN_POSTHOG_REGION || '').trim().toLowerCase()
  if (!['eu', 'us'].includes(region)) throw new Error('YEREVAN_POSTHOG_REGION must be eu or us')
  return { key, host: `https://${region}.i.posthog.com` }
}
