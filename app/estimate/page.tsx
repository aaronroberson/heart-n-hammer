import { EstimateFlow } from "@/components/estimate/EstimateFlow"
import { tripFeeWaived } from "@/config/pricing"
import { servicesBySlug } from "@/data/services"
import { buildMetadata } from "@/lib/seo"

export const metadata = buildMetadata({
  title: "Instant Handyman Estimate | Portland, OR | Heart & Hammer",
  description: tripFeeWaived
    ? "Get an itemized handyman estimate in about a minute — labor, materials and a waived trip fee, 20–30% below typical Oregon pricing. No account needed."
    : "Get an itemized handyman estimate in about a minute — labor, materials and trip fee, 20–30% below typical Oregon pricing. No account needed.",
  path: "/estimate",
})

const REF_PATTERN = /^HH-[A-Z2-9]{6}$/

function first(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export default async function EstimatePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[]; ref?: string | string[] }>
}) {
  const params = await searchParams
  const serviceParam = first(params.service)
  const refParam = first(params.ref)
  const initialService = serviceParam && servicesBySlug[serviceParam] ? serviceParam : null
  const initialRef = refParam && REF_PATTERN.test(refParam) ? refParam : null

  return <EstimateFlow initialService={initialService} initialRef={initialRef} />
}
