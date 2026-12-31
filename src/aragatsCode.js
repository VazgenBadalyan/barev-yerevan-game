// The mountain's code. It comes when you set off, and not with the city.
import { lateCode } from './lateCode.js'

const load = () => import('./aragatsVisit.js')

export const mountainCode = ({ first = load, ...tools } = {}) => lateCode(tools)(first)
