import { z } from "zod"
import pricingJson from "@/data/pricing.json"

export const serviceSlugs = Object.keys(pricingJson.services) as [string, ...string[]]

const phoneRegex = /^[+()\-.\s\d]{7,24}$/

export const emailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(254, "That email is too long")
  .email("Enter a valid email address")
  .transform((v) => v.toLowerCase())

export const optionalNameField = z
  .string()
  .trim()
  .max(80, "Name is too long")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : undefined))

export const optionalPhoneField = z
  .string()
  .trim()
  .max(24, "Phone number is too long")
  .regex(phoneRegex, "Enter a valid phone number")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : undefined))

export const materialsEnum = z.enum(["we-supply", "customer-supplied"])
export const conditionEnum = z.enum(["easy", "typical", "tough"])
export const accessEnum = z.enum(["indoor", "outdoor", "ladder"])
export const urgencyEnum = z.enum(["standard", "priority", "emergency"])

export type Materials = z.infer<typeof materialsEnum>
export type Condition = z.infer<typeof conditionEnum>
export type Access = z.infer<typeof accessEnum>
export type Urgency = z.infer<typeof urgencyEnum>

const PHOTO_MAX_CHARS = 3_000_000 // ~2.2 MB binary

export const photoSchema = z
  .object({
    dataUrl: z
      .string()
      .max(PHOTO_MAX_CHARS, "Photo is too large — please use a photo under 2 MB")
      .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Photo must be a JPEG, PNG or WebP image"),
    name: z.string().trim().max(120).optional(),
  })
  .nullable()
  .optional()

export const quoteContactSchema = z.object({
  email: emailField,
  name: optionalNameField,
  phone: optionalPhoneField,
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to receive your estimate by email" }) }),
})

export const quoteItemRequestSchema = z.object({
  service: z.enum(serviceSlugs, { errorMap: () => ({ message: "Choose a service" }) }),
  quantity: z.number({ invalid_type_error: "Enter a number" }).finite("Enter a number").positive("Enter a quantity"),
})

export type QuoteItemRequest = z.infer<typeof quoteItemRequestSchema>

const quoteRequestBaseSchema = z.object({
  items: z
    .array(quoteItemRequestSchema)
    .min(1, "Choose at least one service")
    .max(6, "For more than 6 services, call (503) 555-0123")
    .refine((items) => new Set(items.map((i) => i.service)).size === items.length, "Each service can only be listed once"),
  materials: materialsEnum,
  condition: conditionEnum,
  access: accessEnum,
  urgency: urgencyEnum,
  description: z.string().trim().max(600, "Keep the description under 600 characters").optional().default(""),
  photo: photoSchema,
  contact: quoteContactSchema,
  honeypot: z
    .string()
    .max(0, "Submission rejected")
    .optional()
    .or(z.literal("")),
  source: z.string().trim().max(60).optional(),
})

/**
 * Accept either `{ items: [{ service, quantity }] }` (multi-service estimates) or the
 * original single-service shape `{ service, quantity }`, normalising both to `items`.
 */
export const quoteRequestSchema = z.preprocess((raw) => {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>
    if (obj.items === undefined && obj.service !== undefined) {
      const { service, quantity, ...rest } = obj
      return { ...rest, items: [{ service, quantity }] }
    }
  }
  return raw
}, quoteRequestBaseSchema)

export type QuoteRequest = z.infer<typeof quoteRequestSchema>

export const bookingRequestSchema = z.object({
  reference: z.string().trim().regex(/^HH-[A-Z2-9]{6}$/, "Missing or invalid quote reference"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  start: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  notes: z.string().trim().max(400, "Keep notes under 400 characters").optional().or(z.literal("")),
  honeypot: z.string().max(0).optional().or(z.literal("")),
})

export type BookingRequest = z.infer<typeof bookingRequestSchema>

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  email: emailField,
  phone: optionalPhoneField,
  serviceType: z.enum([...serviceSlugs, "not-sure"], {
    errorMap: () => ({ message: "Choose a service type" }),
  }),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(2000, "Message is too long"),
  preferredContact: z.enum(["email", "phone", "text"], {
    errorMap: () => ({ message: "Choose how we should reach you" }),
  }),
  honeypot: z.string().max(0).optional().or(z.literal("")),
})

export type ContactFormInput = z.input<typeof contactFormSchema>
export type ContactFormData = z.output<typeof contactFormSchema>

/** Flatten a ZodError into { field: firstMessage } for form UIs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form"
    if (!out[key]) out[key] = issue.message
  }
  return out
}
