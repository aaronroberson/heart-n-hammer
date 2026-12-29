import { img, type ImageInfo } from "@/lib/images"

/**
 * GALLERY — placeholder stock photography (Unsplash) kept in one editable array.
 *
 * ALL projects below are placeholders: swap `before`/`after` sources with real
 * job photos when available. Replace an image by adding a file to
 * /public/images/ and updating the name passed to img() (and the alt text).
 */

export type GalleryCategory = "paint-drywall" | "carpentry" | "exterior" | "fixtures" | "repairs" | "assembly"

export interface GalleryProject {
  id: string
  title: string
  category: GalleryCategory
  categoryLabel: string
  task: string
  time: string
  neighborhood: string
  story: string
  before: ImageInfo & { alt: string }
  after: ImageInfo & { alt: string }
  /** Marks stock placeholders — set false when real job photos replace them. */
  placeholder: boolean
}

export const galleryCategories: { id: GalleryCategory | "all"; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "paint-drywall", label: "Paint & Drywall" },
  { id: "carpentry", label: "Carpentry" },
  { id: "exterior", label: "Exterior" },
  { id: "fixtures", label: "Fixtures" },
  { id: "repairs", label: "Repairs" },
  { id: "assembly", label: "Assembly" },
]

export const galleryProjects: GalleryProject[] = [
  {
    id: "living-room-repaint",
    title: "Living room patch & repaint",
    category: "paint-drywall",
    categoryLabel: "Paint & Drywall",
    task: "Drywall patching & painting",
    time: "1 day",
    neighborhood: "Sellwood",
    story:
      "Twelve old anchors, a water stain and a tired grey wall. Patched, sanded smooth, primed and repainted in two coats.",
    before: {
      ...img("g01-before"),
      alt: "Before: dated living room with flat grey walls and old wall marks (placeholder photo)",
    },
    after: {
      ...img("g01-after"),
      alt: "After: bright living room with freshly patched, painted walls and styled furniture (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "tv-mount-conceal",
    title: "TV mount & cord concealment",
    category: "fixtures",
    categoryLabel: "Fixtures",
    task: "TV mounting",
    time: "3 hours",
    neighborhood: "Hawthorne",
    story:
      "A TV on a wobbly stand became a level wall mount on two studs, with cables routed behind the wall.",
    before: {
      ...img("g02-before"),
      alt: "Before: television sitting on a low stand in a cluttered living space (placeholder photo)",
    },
    after: {
      ...img("g02-after"),
      alt: "After: wall-mounted TV with hidden cables in a finished bedroom (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "bath-vanity-refresh",
    title: "Bath vanity, faucet & caulk refresh",
    category: "repairs",
    categoryLabel: "Repairs",
    task: "Faucet, toilet & fixture repair",
    time: "1 day",
    neighborhood: "Laurelhurst",
    story:
      "New faucet, re-sealed surround and fresh caulk at every seam. Nothing fancy — just watertight and clean.",
    before: {
      ...img("g03-before"),
      alt: "Before: older bathroom vanity with tired fixtures and worn caulk lines (placeholder photo)",
    },
    after: {
      ...img("g03-after"),
      alt: "After: clean modern bathroom with fresh fixtures and neatly sealed seams (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "floating-shelves",
    title: "Floating shelves + console wall",
    category: "assembly",
    categoryLabel: "Assembly",
    task: "Shelving & storage installation",
    time: "Half day",
    neighborhood: "Alberta Arts",
    story:
      "Four floating shelves located on studs, drilled once and hung dead level. Styled in an afternoon.",
    before: {
      ...img("g04-before"),
      alt: "Before: plain living room wall with a sofa and no storage (placeholder photo)",
    },
    after: {
      ...img("g04-after"),
      alt: "After: living room with built-in wall shelves and styled decor (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "porch-wood-rot",
    title: "Porch rail & wood rot repair",
    category: "carpentry",
    categoryLabel: "Carpentry",
    task: "Exterior wood rot repair",
    time: "1 day",
    neighborhood: "Irvington",
    story:
      "Soft porch railings and a rotten corner post cut back to sound wood, treated and replaced with rot-resistant cedar.",
    before: {
      ...img("g05-before"),
      alt: "Before: older white house with worn porch trim needing repair (placeholder photo)",
    },
    after: {
      ...img("g05-after"),
      alt: "After: restored white craftsman house with solid, freshly repaired porch trim (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "entry-trim-rebuild",
    title: "Front entry trim rebuild",
    category: "carpentry",
    categoryLabel: "Carpentry",
    task: "Trim & baseboard repair",
    time: "2 days",
    neighborhood: "St. Johns",
    story:
      "Casing and threshold had absorbed years of rain. Rebuilt, primed, caulked and painted to match the original profile.",
    before: {
      ...img("g06-before"),
      alt: "Before: older home with tired entry trim and peeling details (placeholder photo)",
    },
    after: {
      ...img("g06-after"),
      alt: "After: tidy, well-kept home exterior with crisp white trim and red roof (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "kitchen-light-caulk",
    title: "Kitchen light swap & backsplash caulk",
    category: "fixtures",
    categoryLabel: "Fixtures",
    task: "Light fixture swap",
    time: "Half day",
    neighborhood: "Woodstock",
    story:
      "Old fluorescent box out, a proper pendant in, and the backsplash seam stripped and resealed.",
    before: {
      ...img("g07-before"),
      alt: "Before: older kitchen with dim lighting and dark wood cabinets (placeholder photo)",
    },
    after: {
      ...img("g07-after"),
      alt: "After: bright kitchen with updated lighting and clean, sealed counters (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "accent-wall-repaint",
    title: "Bedroom accent wall & trim repaint",
    category: "paint-drywall",
    categoryLabel: "Paint & Drywall",
    task: "Interior room painting",
    time: "1 day",
    neighborhood: "Concordia",
    story:
      "A dark green feature wall and scuffed trim freshened up with a calm neutral and crisp white lines.",
    before: {
      ...img("g08-before"),
      alt: "Before: bedroom with dark green accent wall and dark trim (placeholder photo)",
    },
    after: {
      ...img("g08-after"),
      alt: "After: calm neutral bedroom with crisp, freshly painted trim (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "deck-board-replacement",
    title: "Deck board replacement & seal",
    category: "exterior",
    categoryLabel: "Exterior",
    task: "Deck & fence repair",
    time: "1 day",
    neighborhood: "Sellwood",
    story:
      "Six soft boards swapped for new cedar, rails re-anchored and the whole deck cleaned and sealed before winter.",
    before: {
      ...img("g09-before"),
      alt: "Before: weathered deck boards being prepped for replacement (placeholder photo)",
    },
    after: {
      ...img("g09-after"),
      alt: "After: finished outdoor deck at dusk, ready to use (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "smart-thermostat-doorbell",
    title: "Smart thermostat & video doorbell",
    category: "fixtures",
    categoryLabel: "Fixtures",
    task: "Smart-home installation",
    time: "3 hours",
    neighborhood: "Mt. Tabor",
    story:
      "Thermostat installed and paired, doorbell transformer checked, camera app set up for the whole household.",
    before: {
      ...img("g10-before"),
      alt: "Before: technician working at a home electrical panel (placeholder photo)",
    },
    after: {
      ...img("g10-after"),
      alt: "After: homeowner controlling smart home devices from a phone app (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "gutter-cleanout",
    title: "Gutter clean-out & downspout fix",
    category: "exterior",
    categoryLabel: "Exterior",
    task: "Gutter cleaning & repair",
    time: "3 hours",
    neighborhood: "Foster-Powell",
    story:
      "Fir needles cleared, a sagging run re-secured and a leaking joint resealed before the November rains.",
    before: {
      ...img("g11-before"),
      alt: "Before: technician climbing a ladder to service a roof in need of attention (placeholder photo)",
    },
    after: {
      ...img("g11-after"),
      alt: "After: roofer safely completing work on a clean, maintained roof (placeholder photo)",
    },
    placeholder: true,
  },
  {
    id: "color-match-patch",
    title: "Drywall patch & colour match",
    category: "paint-drywall",
    categoryLabel: "Paint & Drywall",
    task: "Drywall patching & painting",
    time: "1 day",
    neighborhood: "Mississippi Ave",
    story:
      "A water-stained ceiling and torn corner bead gone without a trace, blended into the original paint.",
    before: {
      ...img("g12-before"),
      alt: "Before: older interior room with dull walls and worn finish (placeholder photo)",
    },
    after: {
      ...img("g12-after"),
      alt: "After: intricately finished room with rich teal accent wall and warm seating (placeholder photo)",
    },
    placeholder: true,
  },
]

export const galleryById = Object.fromEntries(galleryProjects.map((p) => [p.id, p])) as Record<
  string,
  GalleryProject
>
