import type { Company } from '../types'

/** Single place to change the factory's display name and spelling. */
export const FACTORY = {
  name: { en: 'Al Abjal Elevators', ar: 'الأبجل للمصاعد' },
  full: { en: 'Al Abjal Elevators Factory', ar: 'مصنع الأبجل للمصاعد' },
  city: { en: 'Riyadh, Saudi Arabia', ar: 'الرياض، المملكة العربية السعودية' },
}

const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString()

/** Fictional subscribers. They do not represent real customers of the factory. */
export const createCompanies = (): Company[] => [
  {
    id: 'riyadh', slug: 'riyadh-elevators', name: { en: 'Riyadh Elevators', ar: 'مصاعد الرياض' }, city: { en: 'Riyadh', ar: 'الرياض' },
    logoShape: 'shaft', logoImage: null, primary: '#14284b', secondary: '#c39a4e',
    subscription: { plan: 'professional', status: 'active', seatsUsed: 6, seats: 10, designQuota: 60, renewsAt: inDays(142) },
  },
  {
    id: 'modern-lift', slug: 'modern-lift-solutions', name: { en: 'Modern Lift Solutions', ar: 'حلول المصاعد الحديثة' }, city: { en: 'Jeddah', ar: 'جدة' },
    logoShape: 'arrow', logoImage: null, primary: '#17564f', secondary: '#d08a4f',
    subscription: { plan: 'enterprise', status: 'active', seatsUsed: 14, seats: 25, designQuota: 200, renewsAt: inDays(233) },
  },
  {
    id: 'gulf', slug: 'gulf-elevators', name: { en: 'Gulf Elevators Co.', ar: 'شركة مصاعد الخليج' }, city: { en: 'Dammam', ar: 'الدمام' },
    logoShape: 'hex', logoImage: null, primary: '#6b1f2e', secondary: '#9aa3ad',
    subscription: { plan: 'starter', status: 'trial', seatsUsed: 2, seats: 3, designQuota: 15, renewsAt: inDays(18) },
  },
]
