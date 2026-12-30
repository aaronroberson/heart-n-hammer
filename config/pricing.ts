import pricingJson from "@/data/pricing.json"

const meta = (pricingJson as { meta: { tripFee: number; tripFeeWaived?: boolean } }).meta

/** Standard trip fee configured in data/pricing.json (USD). */
export const tripFeeStandard = meta.tripFee

/**
 * Trip fee promotion switch.
 * Set `meta.tripFeeWaived` to `true` in data/pricing.json to waive the trip fee
 * on every estimate. The standard fee is subtracted from the quote total (once
 * per visit), the trip line item shows $0 (waived), and the pre-waiver service
 * discount stays inside the 20–30% band.
 */
export const tripFeeWaived = Boolean(meta.tripFeeWaived)

/** Trip fee actually charged on a visit. */
export const tripFeeCharged = tripFeeWaived ? 0 : tripFeeStandard
