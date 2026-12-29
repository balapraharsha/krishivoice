import '../docs/receipts.js'
import {issues,negative} from '../domain.mjs'
export function observationReceipt(row,fallback){
 if(!row.source||negative(row.source)||issues({},row.source).length)return fallback
 return globalThis.KVReceipt(row,fallback)
}
