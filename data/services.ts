import pricingJson from "./pricing.json"
import { tripFeeStandard, tripFeeWaived } from "@/config/pricing"

export type CategorySlug =
  | "repairs"
  | "installation"
  | "painting-drywall"
  | "carpentry"
  | "exterior-seasonal"
  | "smart-home-fixtures"

export type IconName =
  | "gutter"
  | "moss"
  | "draft"
  | "leak"
  | "rot"
  | "drywall"
  | "paint"
  | "faucet"
  | "door"
  | "caulk"
  | "tv"
  | "assembly"
  | "shelf"
  | "light"
  | "smart"
  | "trim"
  | "deck"
  | "shield"
  | "heart"
  | "hammer"
  | "spark"
  | "pin"
  | "clock"
  | "star"

export interface ServiceFaq {
  q: string
  a: string
}

export interface Service {
  slug: string
  name: string
  shortName: string
  category: CategorySlug
  seasonal: boolean
  featured: boolean
  icon: IconName
  /** One-line benefit shown on cards */
  cardBenefit: string
  /** Short description for cards and category lists */
  summary: string
  metaTitle: string
  metaDescription: string
  intro: string
  includes: string[]
  typicalJobs: string[]
  localNote: string
  faqs: ServiceFaq[]
  image: { src: string; alt: string }
}

export interface Category {
  slug: CategorySlug
  name: string
  blurb: string
  icon: IconName
}

export const categories: Category[] = [
  {
    slug: "repairs",
    name: "Repairs",
    blurb: "The leaky, squeaky, sticking stuff — diagnosed and done properly the first time.",
    icon: "faucet",
  },
  {
    slug: "installation",
    name: "Installation & Assembly",
    blurb: "TVs, shelves and flat-pack furniture mounted square, level and safe.",
    icon: "shelf",
  },
  {
    slug: "painting-drywall",
    name: "Painting & Drywall",
    blurb: "Holes, cracks and tired walls made invisible again with clean, dust-controlled work.",
    icon: "paint",
  },
  {
    slug: "carpentry",
    name: "Carpentry",
    blurb: "Trim, baseboards, decks and fences repaired by someone who sweats the details.",
    icon: "trim",
  },
  {
    slug: "exterior-seasonal",
    name: "Exterior & Seasonal",
    blurb: "Oregon weather is hard on homes. These are the jobs that protect yours before the next storm.",
    icon: "gutter",
  },
  {
    slug: "smart-home-fixtures",
    name: "Smart-Home & Fixtures",
    blurb: "Lighting swaps and smart devices installed cleanly and explained simply.",
    icon: "smart",
  },
]

export const services: Service[] = [
  {
    slug: "gutter-cleaning-and-repair",
    name: "Gutter cleaning & repair",
    shortName: "Gutter cleaning",
    category: "exterior-seasonal",
    seasonal: true,
    featured: true,
    icon: "gutter",
    cardBenefit: "Clear gutters keep Portland rain out of your foundation.",
    summary:
      "Full gutter clean-outs, downspout flushing, resealed joints and minor repairs for Portland homes.",
    metaTitle: "Gutter Cleaning in Portland, OR | Heart & Hammer",
    metaDescription:
      "Gutter cleaning and repair in Portland, OR. Clear gutters, flushed downspouts, resealed joints — from $265. Locally owned, licensed and insured.",
    intro:
      "In Portland, a clogged gutter isn't a small problem — it's water finding your fascia, siding and foundation. We clean, flush and repair gutters so winter rain goes where it should: away from your house.",
    includes: [
      "Full removal of leaves, moss and grit from gutters and valleys",
      "Downspout flushing and flow test",
      "Re-sealing loose joints and re-securing sagging hangers",
      "Minor repairs to end caps, splash guards and elbows",
      "Bagging and hauling every bit of debris",
      "Photo report of anything we spot up top",
    ],
    typicalJobs: [
      "Fall and winter clean-outs",
      "Downspout clearing and re-routing",
      "Re-sealing leaky gutter joints",
      "Re-attaching loose or sagging gutters",
    ],
    localNote:
      "We work gutters all over Portland — from the tall firs over Sellwood porches to the moss-heavy roofs of the West Hills.",
    faqs: [
      {
        q: "How often should Portland gutters be cleaned?",
        a: "Twice a year for most homes — late fall after the leaves drop and again in early spring. If you have Douglas firs or cedars overhead, every season is safer.",
      },
      {
        q: "Do you repair damaged gutters too?",
        a: "Yes. We reseal joints, refasten hangers, replace end caps and fix small sections. If a run needs full replacement, we'll tell you plainly and quote it separately.",
      },
      {
        q: "Do you use ladders safely?",
        a: "We use ladder stabilizers and stand-off arms on every two-story job, and we never walk a wet or mossy roof without fall protection.",
      },
    ],
    image: { src: "/images/g11-after.jpg", alt: "Technician working safely on a residential roof in Portland" },
  },
  {
    slug: "moss-removal",
    name: "Moss removal",
    shortName: "Moss removal",
    category: "exterior-seasonal",
    seasonal: true,
    featured: true,
    icon: "moss",
    cardBenefit: "Stop moss before it lifts your shingles.",
    summary: "Careful hand removal of roof moss, a treatment to slow regrowth, and a clear gutter clean-out.",
    metaTitle: "Roof Moss Removal in Portland, OR | Heart & Hammer",
    metaDescription:
      "Roof moss removal in Portland, OR. Gentle hand removal, regrowth treatment and gutter clean-out. From $295. Licensed, insured and local.",
    intro:
      "Moss holds moisture against your shingles and lifts their edges, year after year. We remove it by hand — never with a pressure washer that strips granules — and treat the roof so it stays clean longer.",
    includes: [
      "Gentle hand removal — no pressure washing on shingles",
      "Treatment to slow regrowth through the wet season",
      "Gutter and valley clean-out of the removed moss",
      "Roof condition check with a photo summary",
      "Optional spring check-in reminder",
    ],
    typicalJobs: [
      "Annual moss treatment on north slopes",
      "Moss removal around vents and valleys",
      "Gutter clean-out after moss removal",
      "Pre-listing roof clean-up",
    ],
    localNote:
      "Portland's wet months are excellent for moss. Most homes in Laurelhurst, Sellwood and Mt. Tabor do best with a treatment every autumn.",
    faqs: [
      {
        q: "Will you damage my shingles?",
        a: "No. We remove moss by hand with soft brushes and never pressure wash asphalt shingles. If a shingle is already cracked or loose, we show you in the photo report.",
      },
      {
        q: "How long does the treatment last?",
        a: "Usually one to two seasons. Trees overhead and shade speed moss back; we can schedule a spring re-treatment at a reduced price.",
      },
      {
        q: "Is moss removal safe for my gutters?",
        a: "Yes — we bag debris as we go and flush the gutters and downspouts before we leave.",
      },
    ],
    image: { src: "/images/exterior-roof.jpg", alt: "Roof worker removing moss from a shingle roof" },
  },
  {
    slug: "weatherstripping-draft-sealing",
    name: "Weatherstripping & draft sealing",
    shortName: "Draft sealing",
    category: "exterior-seasonal",
    seasonal: true,
    featured: true,
    icon: "draft",
    cardBenefit: "Seal drafts. Lower heat bills. Warmer rooms.",
    summary: "Weatherstripping, door sweeps, foam backing and sealant for the gaps around Portland doors and windows.",
    metaTitle: "Weatherstripping & Draft Sealing | Portland Handyman",
    metaDescription:
      "Stop winter drafts in Portland, OR. Weatherstripping, door sweeps, foam backing and sealant for doors and windows. From $185.",
    intro:
      "Older Portland homes are beautiful — and drafty. We find the gaps around doors and windows that let the cold in and your heating dollars out, then seal them properly.",
    includes: [
      "Weatherstripping around doors and windows",
      "Door sweeps and threshold seals",
      "Foam backing rod for deep trim gaps",
      "Clear indoor/outdoor sealant on leaking frames",
      "A quick draft check before we leave",
    ],
    typicalJobs: [
      "Old double-hung window sealing",
      "Front and back door sweeps",
      "Garage door and mudroom gaps",
      "Basement window drafts",
    ],
    localNote:
      "A classic Portland bungalow can leak the equivalent of an open window in winter. Sealing four to six openings typically pays for itself in a season or two.",
    faqs: [
      {
        q: "Will weatherstripping ruin my historic windows?",
        a: "No. We use low-profile products that sit in the existing channels and are easy to remove, so the character of your home stays intact.",
      },
      {
        q: "How much can I save on heating?",
        a: "Every home is different, but sealing drafty doors and windows commonly cuts heating loss noticeably. We'll tell you which fixes are worth doing first.",
      },
      {
        q: "Can you also fix a door that doesn't close tightly?",
        a: "Yes — that's often the real cause of the draft. We adjust hinges and strike plates as part of the visit.",
      },
    ],
    image: { src: "/images/g05-after.jpg", alt: "Well-sealed Portland home exterior with tidy trim" },
  },
  {
    slug: "leak-and-water-damage-repair",
    name: "Leak & water-damage repair",
    shortName: "Leak repair",
    category: "exterior-seasonal",
    seasonal: true,
    featured: true,
    icon: "leak",
    cardBenefit: "Find the source. Stop the damage. Dry it out.",
    summary: "Water-stained drywall, dripping cabinets and window leaks traced to the source and repaired.",
    metaTitle: "Leak & Water Damage Repair | Portland Handyman",
    metaDescription:
      "Leak and water-damage repair in Portland, OR. Trace the leak, stop it, dry the area and repair drywall and trim. From $475.",
    intro:
      "Water finds a way — especially in a Portland winter. We trace the leak to its real source, stop it, dry things out and repair the damage it left behind.",
    includes: [
      "Leak source tracing and stop-gap repair",
      "Removal of wet drywall, insulation and trim where needed",
      "Drying time and moisture check",
      "Patching, texture and paint touch-up",
      "Trim, baseboard and caulk repair",
      "A clear referral if it's a roofing or structural issue",
    ],
    typicalJobs: [
      "Under-sink cabinet leaks",
      "Window and flashing leaks",
      "Bathroom fixture leaks",
      "Water-stained ceiling patches",
    ],
    localNote:
      "Most winter calls we get in Portland start small — a stain on the ceiling, a soft spot by the shower. Catching them early is what keeps the repair affordable.",
    faqs: [
      {
        q: "Can you find the leak without tearing everything apart?",
        a: "Usually, yes. We start with the least invasive checks — moisture readings, visual tracing and isolating fixtures — before opening anything up.",
      },
      {
        q: "Do you handle mold?",
        a: "We handle small surface mold on drywall after the leak is stopped. Larger mold or structural issues get a referral to a specialist.",
      },
      {
        q: "What if it's a roof leak?",
        a: "We can stop the interior damage and give you a clear picture of where the water is entering so a roofer can fix the outside.",
      },
    ],
    image: { src: "/images/g03-before.jpg", alt: "Bathroom vanity area inspected for hidden water leaks" },
  },
  {
    slug: "exterior-wood-rot-repair",
    name: "Exterior wood rot repair",
    shortName: "Wood rot repair",
    category: "exterior-seasonal",
    seasonal: true,
    featured: true,
    icon: "rot",
    cardBenefit: "Cut out rot before it reaches the frame.",
    summary: "Soft trim, siding, fascia and porch boards cut out, treated and replaced with rot-resistant material.",
    metaTitle: "Exterior Wood Rot Repair in Portland | Heart & Hammer",
    metaDescription:
      "Exterior wood rot repair in Portland, OR. Trim, siding, fascia and porch boards cut out, treated and replaced. From $380.",
    intro:
      "One soft spot on a Portland porch usually means two more behind it. We cut out the rot back to sound wood, treat what's left and replace the damaged pieces with rot-resistant material.",
    includes: [
      "Cut-out of all soft or crumbling wood",
      "Treatment of sound surrounding wood",
      "Replacement with rot-resistant trim or siding",
      "Primer, caulk and paint-ready finish",
      "Hardware and flashing checks",
    ],
    typicalJobs: [
      "Porch and deck board rot",
      "Window sill and casing rot",
      "Fascia and soffit rot",
      "Siding patch replacement",
    ],
    localNote:
      "North-facing trim and anything within a foot of soil stays damp longest in Portland. Those are the spots we check first.",
    faqs: [
      {
        q: "Do you replace the whole board or just the rot?",
        a: "Whichever is cheaper and lasts longer. Often a scarf joint spliced into the sound section is the sensible fix; if the rot runs deep, we replace the length.",
      },
      {
        q: "Will the new wood match?",
        a: "We match profile and thickness, prime and caulk it, and leave it paint-ready. If you'd like us to paint it, we can add that to the visit.",
      },
      {
        q: "How do I know if it's rot or just weathering?",
        a: "Rot feels soft or spongy to a screwdriver and crumbles. Weathering is surface dulling. Send a photo with your estimate request and we'll tell you which it looks like.",
      },
    ],
    image: { src: "/images/story-fix.jpg", alt: "Carpenter cutting a replacement board for an exterior repair" },
  },
  {
    slug: "drywall-patching-and-painting",
    name: "Drywall patching & painting",
    shortName: "Drywall repair",
    category: "painting-drywall",
    seasonal: false,
    featured: true,
    icon: "drywall",
    cardBenefit: "Walls that look like nothing ever happened.",
    summary: "Holes, cracks, water stains and old anchors patched, textured and painted to match.",
    metaTitle: "Drywall Repair in Portland, OR | Heart & Hammer",
    metaDescription:
      "Drywall patching and painting in Portland, OR. Holes, cracks, water stains and texture matched — from $225. Clean, dust-controlled work.",
    intro:
      "A doorknob hole, a hairline crack, an old TV mount's worth of anchors: none of it should follow you around. We patch, feather, sand, texture and paint so the repair disappears into the wall.",
    includes: [
      "Holes, dents, cracks, anchors and water stains",
      "Two coats of compound, feathered and sanded",
      "Texture matching — orange peel, knockdown, skip trowel",
      "Primer and colour-matched finish coat",
      "Drop cloths and full clean-up",
    ],
    typicalJobs: [
      "Doorknob holes and picture-hanging damage",
      "Ceiling cracks and water stains",
      "Garage and basement patch jobs",
      "Pre-listing wall repairs",
    ],
    localNote:
      "Portland homes have every texture from smooth 1920s plaster to 1990s knockdown. We match it, or tell you honestly when a full-wall skim is the better call.",
    faqs: [
      {
        q: "Can you match my wall colour exactly?",
        a: "Almost always. We bring the paint chip from the wall to the store for a match. If the wall is faded, we feather the repair so the edge disappears.",
      },
      {
        q: "How long does it take?",
        a: "Small patches are often done in a single visit. Larger or damp-area repairs may need a second visit once compound is fully dry.",
      },
      {
        q: "Do you clean up the dust?",
        a: "Yes. We use dust-catching sanding tools and drop cloths, and we vacuum up before we leave.",
      },
    ],
    image: { src: "/images/g01-after.jpg", alt: "Freshly patched and painted living room wall with crisp finish" },
  },
  {
    slug: "interior-painting",
    name: "Interior room painting",
    shortName: "Interior painting",
    category: "painting-drywall",
    seasonal: false,
    featured: false,
    icon: "paint",
    cardBenefit: "Fresh rooms, crisp lines, zero mess.",
    summary: "Walls painted in two coats with careful prep, sharp cut-ins and furniture protected.",
    metaTitle: "Interior Painting in Portland, OR | Heart & Hammer",
    metaDescription:
      "Interior room painting in Portland, OR. Two coats, crisp cut-ins, furniture protected and tidied. From $365.",
    intro:
      "A clean room repaint is less about the roller and more about the edges. We prep properly, cut in sharply and leave your home looking like we were never there.",
    includes: [
      "Walls — ceilings or trim on request",
      "Two coats of premium paint",
      "Crisp cut-ins at ceiling and trim",
      "Furniture moved and protected, floors covered",
      "Touch-ups after a final walkthrough",
    ],
    typicalJobs: [
      "Bedroom and living room refreshes",
      "Accent walls",
      "Nursery and office repaints",
      "Rental turnover painting",
    ],
    localNote:
      "We paint with low-VOC paints by default — a good choice for older Portland homes with less ventilation.",
    faqs: [
      {
        q: "Do I need to move my furniture?",
        a: "Just clear the small items. We move furniture to the centre of the room and cover it.",
      },
      {
        q: "Do you paint ceilings and trim?",
        a: "Yes, add them to the estimate notes and we'll include them as line items.",
      },
      {
        q: "How long before I can use the room?",
        a: "Two to four hours after the second coat for light use. We'll tell you exactly when at the end of the day.",
      },
    ],
    image: { src: "/images/painting-roller.jpg", alt: "Paint roller rolling a clean light coat onto an interior wall" },
  },
  {
    slug: "faucet-toilet-fixture-repair",
    name: "Faucet, toilet & fixture repair",
    shortName: "Faucet & toilet repair",
    category: "repairs",
    seasonal: false,
    featured: true,
    icon: "faucet",
    cardBenefit: "Leaks, running toilets and drips fixed today.",
    summary: "Dripping faucets, running toilets, weak flow and like-for-like fixture swaps.",
    metaTitle: "Faucet & Toilet Repair in Portland, OR | Heart & Hammer",
    metaDescription:
      "Faucet, toilet and fixture repair in Portland, OR. Fix leaks, running toilets, low pressure and swapped fixtures — from $130.",
    intro:
      "A running toilet isn't just annoying — it's money down the drain, literally. We fix leaks, weak flow and worn fixtures quickly, and clean up like it never happened.",
    includes: [
      "Dripping or leaking faucets",
      "Running, wobbling or weak-flushing toilets",
      "Like-for-like fixture replacement",
      "Supply line and shut-off valve replacement when accessible",
      "Fresh caulk and a clean workspace",
    ],
    typicalJobs: [
      "Kitchen and bathroom faucet replacement",
      "Toilet flapper, fill valve and wax ring repair",
      "Shower head and shower valve trim swaps",
      "Garbage disposal replacement",
    ],
    localNote:
      "In older Portland homes, we've seen it all — from corroded shut-offs to fifty-year-old toilet internals. We'll tell you what's a 20-minute fix and what deserves replacement.",
    faqs: [
      {
        q: "Do you charge more if I supply the fixture?",
        a: "No. The price you see is for labour; customer-supplied parts are noted as $0 on your quote.",
      },
      {
        q: "What if the shut-off valve is seized?",
        a: "We can usually replace it in the same visit. If water has to be shut off at the main, we'll walk you through that before starting.",
      },
      {
        q: "Do you do gas work?",
        a: "No. Gas lines require a licensed plumber or gas fitter, and we'll refer you to one we trust.",
      },
    ],
    image: { src: "/images/repairs-faucet.jpg", alt: "Chrome bathroom faucet after a clean fixture repair" },
  },
  {
    slug: "door-and-lock-repair",
    name: "Door & lock repair",
    shortName: "Door & lock repair",
    category: "repairs",
    seasonal: false,
    featured: false,
    icon: "door",
    cardBenefit: "Doors that close. Locks that actually lock.",
    summary: "Sticking, sagging and noisy doors, plus locksets, deadbolts and handles replaced or rekeyed.",
    metaTitle: "Door & Lock Repair in Portland, OR | Heart & Hammer",
    metaDescription:
      "Door and lock repair in Portland, OR. Fix sticking, sagging doors and install or replace locksets and deadbolts. From $147.",
    intro:
      "A door that used to shut softly and now sticks every time is usually an adjustment, not a replacement. We fix the swing, the latch and the lock so the thing just works.",
    includes: [
      "Sticking, rubbing or sagging doors",
      "Hinge, strike-plate and latch adjustments",
      "Lockset, deadbolt and handle replacements",
      "Pet doors and door sweeps",
      "Weatherstripping on exterior doors",
    ],
    typicalJobs: [
      "Bedroom and bathroom doors that stick",
      "Front door sag and deadbolt alignment",
      "Rekey or replace locks after moving in",
      "Rental turnover door service",
    ],
    localNote:
      "Portland's damp winters swell wood doors. If your door sticks every winter and frees up in summer, we can adjust it once so it stays usable year-round.",
    faqs: [
      {
        q: "Can you rekey locks to match?",
        a: "We can replace locksets and deadbolts with matching keyed sets. For rekeying existing cylinders, we'll refer you to a licensed locksmith.",
      },
      {
        q: "What if the frame is damaged?",
        a: "Often a longer strike plate or reinforcing the jamb is enough. We'll show you what we find before cutting anything.",
      },
      {
        q: "Do you install new doors?",
        a: "Slab and pre-hung door installation on request — mention it in your estimate notes for a tailored price.",
      },
    ],
    image: { src: "/images/g05-after.jpg", alt: "Exterior entry door and trim repaired and aligned on a Portland home" },
  },
  {
    slug: "caulking-and-sealing",
    name: "Caulking & sealing",
    shortName: "Caulking",
    category: "repairs",
    seasonal: false,
    featured: false,
    icon: "caulk",
    cardBenefit: "Clean seals where water and cold sneak in.",
    summary: "Old caulk stripped out, lines tooled cleanly and fresh sealant applied around tubs, sinks, counters and trim.",
    metaTitle: "Caulking & Sealing in Portland, OR | Heart & Hammer",
    metaDescription:
      "Caulking and sealing in Portland, OR. Tub, shower, sink, counter and trim seams stripped and resealed cleanly. From $91.",
    intro:
      "Cracked, mouldy caulk is the first place water gets behind a tub or counter. We strip it out completely, dry the joint and lay clean, tooled lines that stay put.",
    includes: [
      "Old caulk removed completely",
      "Mildew-resistant silicone in wet areas",
      "Paintable acrylic on interior trim",
      "Clean tooled lines with painter's tape",
      "24-hour cure instructions",
    ],
    typicalJobs: [
      "Tub and shower surround reseal",
      "Kitchen sink and backsplash seams",
      "Interior window and baseboard caulking",
      "Exterior trim and door frame sealing",
    ],
    localNote:
      "Portland's constant humidity means a cheap caulk degrades in a year. We use mould-resistant, flexible sealants suited to the Northwest.",
    faqs: [
      {
        q: "How soon can I shower after caulking?",
        a: "Wait 24 hours for the silicone to cure. We'll leave you with exact instructions.",
      },
      {
        q: "Can you remove the old blackened caulk without damaging the tub?",
        a: "Yes — old caulk is cut and scraped out carefully, then the joint is cleaned and dried before the new bead goes in.",
      },
      {
        q: "Do you caulk exterior windows?",
        a: "Yes. Exterior gaps are a frequent cause of the water leaks we're called to fix.",
      },
    ],
    image: { src: "/images/g03-after.jpg", alt: "Freshly sealed and caulked bathroom fixtures in a modern bath" },
  },
  {
    slug: "tv-mounting",
    name: "TV mounting",
    shortName: "TV mounting",
    category: "installation",
    seasonal: false,
    featured: true,
    icon: "tv",
    cardBenefit: "Level. Secure. Cables hidden.",
    summary: "TVs mounted on studs or masonry, perfectly level, with tidy cable management.",
    metaTitle: "TV Mounting in Portland, OR | Heart & Hammer",
    metaDescription:
      "TV mounting in Portland, OR. Stud or masonry anchoring, level install, cable concealment and tidy finish — from $115.",
    intro:
      "A TV is only as good as its mount. We find the studs, anchor properly and hang your screen dead level — then deal with the cable spaghetti.",
    includes: [
      "Stud finding and secure anchoring",
      "Level install at your viewing height",
      "Cable management and concealment options",
      "In-wall cable routing when feasible",
      "Full check of the TV and mount before we leave",
    ],
    typicalJobs: [
      "Living room TV over a fireplace",
      "Bedroom TV mounting",
      "Cord-hiding with raceway or in-wall kit",
      "Soundbar mounting",
    ],
    localNote:
      "Older Portland homes have inconsistent stud spacing. We verify the wall construction before drilling so your TV stays where you put it.",
    faqs: [
      {
        q: "Do I need to buy a mount?",
        a: "Yes — mounts depend on your TV and wall. We'll advise on the right one, or mount the one you've bought.",
      },
      {
        q: "Can you hide the cords in the wall?",
        a: "Usually, yes. In-wall routing with a power bridge kit is available; mention it in your notes for an accurate estimate.",
      },
      {
        q: "What about drywall anchor-only mounting?",
        a: "Only for light TVs on approved heavy-duty anchors. For most 50-inch and larger sets, two studs is the right answer.",
      },
    ],
    image: { src: "/images/g02-after.jpg", alt: "Wall-mounted television in a finished Portland bedroom" },
  },
  {
    slug: "furniture-assembly",
    name: "Furniture assembly",
    shortName: "Furniture assembly",
    category: "installation",
    seasonal: false,
    featured: false,
    icon: "assembly",
    cardBenefit: "Open the box. We'll take it from there.",
    summary: "Flat-pack beds, dressers, desks and shelving assembled square — and anchored for safety.",
    metaTitle: "Furniture Assembly in Portland, OR | Heart & Hammer",
    metaDescription:
      "Furniture assembly in Portland, OR. Flat-pack beds, dressers, desks, shelving and patio sets built square and anchored. From $112.",
    intro:
      "Six hundred screws and an Allen key the size of a toothpick — or a handyman who has built dozens of these. We assemble it square, anchor it safely and take the boxes with us.",
    includes: [
      "Flat-pack assembly per the instructions",
      "Wall anchoring for dressers and tall units",
      "Hardware check and tightening",
      "Packaging tidied and hauled away",
    ],
    typicalJobs: [
      "Bed frames and bunk beds",
      "Dressers, bookcases and chests",
      "IKEA wardrobes and PAX systems",
      "Patio furniture and grills",
    ],
    localNote:
      "Dresser tip-over kills a child every few weeks in the US. We anchor every tall piece we assemble — no extra charge, no exceptions.",
    faqs: [
      {
        q: "What if parts are missing?",
        a: "We'll note what's missing so you can order replacements, and finish the assembly once they arrive.",
      },
      {
        q: "Can you disassemble old furniture too?",
        a: "Yes. Add it to your notes and we'll price it into the visit.",
      },
      {
        q: "Do you take the packaging?",
        a: "Yes, we flatten and haul away the boxes and packing material.",
      },
    ],
    image: { src: "/images/g04-after.jpg", alt: "Newly assembled and installed shelving unit in a bright Portland home" },
  },
  {
    slug: "shelving-installation",
    name: "Shelving & storage installation",
    shortName: "Shelving install",
    category: "installation",
    seasonal: false,
    featured: false,
    icon: "shelf",
    cardBenefit: "Shelves that are level and stay put.",
    summary: "Floating shelves, brackets, closet rails and wall cabinets located on studs and installed level.",
    metaTitle: "Shelving Installation in Portland, OR | Heart & Hammer",
    metaDescription:
      "Shelving and storage installation in Portland, OR. Floating shelves, brackets, closets and wall cabinets anchored securely. From $137.",
    intro:
      "Shelves sag for three reasons: bad anchors, no studs, and no level. We find the studs, pick the right hardware and install shelving that holds what you actually put on it.",
    includes: [
      "Stud finding and anchor selection",
      "Floating shelves, brackets and rails",
      "Closet systems and wall cabinets",
      "Level, centred, rock solid",
      "Patching and paint touch-up if the layout changes",
    ],
    typicalJobs: [
      "Floating living room shelves",
      "Closet rod and shelf systems",
      "Garage storage racks",
      "Kitchen and laundry wall cabinets",
    ],
    localNote:
      "Plaster walls in older Portland homes can be tricky to anchor into. We use the correct anchors for plaster and lath and test them before loading.",
    faqs: [
      {
        q: "Can you hang shelves on drywall without studs?",
        a: "For light loads, with the right anchors — yes. For heavy loads or long spans, we locate studs or add a rail.",
      },
      {
        q: "Do you supply the shelves?",
        a: "Usually you supply the shelves and we supply the hardware. We're happy to recommend products before you buy.",
      },
      {
        q: "How much weight will it hold?",
        a: "It depends on the anchors and the wall. We'll tell you honestly what your shelf is good for after we inspect.",
      },
    ],
    image: { src: "/images/installation-shelves.jpg", alt: "Wall shelves installed and styled in a Portland living room" },
  },
  {
    slug: "light-fixture-swap",
    name: "Light fixture swap",
    shortName: "Light fixture swap",
    category: "smart-home-fixtures",
    seasonal: false,
    featured: false,
    icon: "light",
    cardBenefit: "New light, same wiring, zero fuss.",
    summary: "Ceiling lights, pendants, vanity lights and exterior fixtures swapped safely at the existing box.",
    metaTitle: "Light Fixture Installation | Portland, OR Handyman",
    metaDescription:
      "Light fixture replacement in Portland, OR. Swaps for ceiling fans, pendants, vanity lights and exterior fixtures — from $95.",
    intro:
      "Swapping a light looks easy — until the old bracket doesn't fit the new fixture. We handle the wiring, the bracket, the bulbs and the mess.",
    includes: [
      "Like-for-like fixture swap at an existing box",
      "Ceiling lights, pendants, vanity and exterior",
      "Bulbs tested and controls checked",
      "Safe assessment if wiring is out of date",
    ],
    typicalJobs: [
      "Bathroom vanity light replacement",
      "Kitchen pendant swaps",
      "Porch and exterior coach lights",
      "Ceiling fans at existing fan-rated boxes",
    ],
    localNote:
      "Many older Portland homes have knob-and-tube or ungrounded wiring. We check before touching anything and tell you plainly if an electrician is needed.",
    faqs: [
      {
        q: "Do you install ceiling fans?",
        a: "Yes, at an existing fan-rated box. If the box needs replacing or bracing, we'll say so and quote it.",
      },
      {
        q: "What if my new fixture doesn't fit?",
        a: "We'll tell you before you buy. Send a photo of the box and the fixture to get advice first.",
      },
      {
        q: "Do I need a permit?",
        a: "Like-for-like swaps generally don't. New circuits or outlets do — those go to a licensed electrician.",
      },
    ],
    image: { src: "/images/smart-panel.jpg", alt: "Technician installing an electrical fixture safely" },
  },
  {
    slug: "smart-home-install",
    name: "Smart-home device installation",
    shortName: "Smart-home install",
    category: "smart-home-fixtures",
    seasonal: false,
    featured: false,
    icon: "smart",
    cardBenefit: "Smart devices that actually work together.",
    summary: "Thermostats, doorbells, cameras and smart switches mounted, powered and paired to your Wi-Fi.",
    metaTitle: "Smart Home Installation in Portland, OR",
    metaDescription:
      "Smart thermostat, doorbell and camera installation in Portland, OR. Mounted cleanly, powered and paired to your Wi-Fi — from $105.",
    intro:
      "Smart devices are only smart when they actually connect. We mount them cleanly, check the power, pair them to your Wi-Fi and show you how to use them.",
    includes: [
      "Smart thermostats — Nest, Ecobee, Honeywell",
      "Video doorbells, including transformer checks",
      "Indoor and outdoor cameras",
      "Smart switches and plugs",
      "App pairing and a quick walkthrough for the household",
    ],
    typicalJobs: [
      "Smart thermostat installation",
      "Video doorbell and chime setup",
      "Outdoor security camera mounting",
      "Smart switch replacement",
    ],
    localNote:
      "Portland's older doorbells often have weak transformers — the main reason video doorbells flake out. We test and replace them when needed.",
    faqs: [
      {
        q: "Do I need to buy the devices first?",
        a: "Yes, the device is customer-supplied. We'll advise on what to buy before your appointment if you want.",
      },
      {
        q: "Can you connect everything to one app?",
        a: "We'll set up the manufacturer apps and help you link common platforms like Google Home or Apple Home where supported.",
      },
      {
        q: "What if my Wi-Fi signal is weak at the door?",
        a: "We'll tell you what we see and suggest a simple fix like a mesh node or chime extender.",
      },
    ],
    image: { src: "/images/g10-after.jpg", alt: "Homeowner controlling smart home devices from a phone app" },
  },
  {
    slug: "trim-and-baseboard-repair",
    name: "Trim & baseboard repair",
    shortName: "Trim repair",
    category: "carpentry",
    seasonal: false,
    featured: false,
    icon: "trim",
    cardBenefit: "Trim that looks original again.",
    summary: "Damaged baseboards, casing and crown cut out, profile-matched, fitted and finished.",
    metaTitle: "Trim & Baseboard Repair | Portland Handyman",
    metaDescription:
      "Trim and baseboard repair in Portland, OR. Damaged trim cut out, matched and fitted with nail fill, caulk and touch-up — from $203.",
    intro:
      "Water stains, furniture scrapes, a missing piece after the plumber left: damaged trim stands out. We match the profile, fit it tight and finish it so only you know it was ever replaced.",
    includes: [
      "Remove and replace damaged sections",
      "Profile-matched casing and baseboard",
      "Mitred inside and outside corners",
      "Nail fill, caulk and touch-up paint",
      "Crown, shoe moulding and window casing",
    ],
    typicalJobs: [
      "Baseboard replacement after water damage",
      "Door casing and window trim repair",
      "Shoe moulding installation",
      "Crown moulding patches",
    ],
    localNote:
      "Many Portland homes have uncommon 1920s–1950s trim profiles. We can match them at a local millwork shop when off-the-shelf won't do.",
    faqs: [
      {
        q: "Can you match my older trim profile?",
        a: "Usually. Standard profiles are stocked; unusual historic profiles we can source or match using a router.",
      },
      {
        q: "Do you paint the new trim?",
        a: "We prime and caulk, and touch-up paint is included. Full paint of the run can be added.",
      },
      {
        q: "How do you hide the joints?",
        a: "Scarf joints on a stud, glued and pinned, filled and sanded. Once painted you won't find them.",
      },
    ],
    image: { src: "/images/g06-after.jpg", alt: "Crisp white trim and baseboards on a restored Portland home" },
  },
  {
    slug: "deck-and-fence-repair",
    name: "Deck & fence repair",
    shortName: "Deck & fence repair",
    category: "carpentry",
    seasonal: false,
    featured: false,
    icon: "deck",
    cardBenefit: "Safe boards, straight rails, firm posts.",
    summary: "Soft deck boards and pickets replaced, rails tightened, posts reset and gates aligned.",
    metaTitle: "Deck & Fence Repair in Portland, OR | Heart & Hammer",
    metaDescription:
      "Deck and fence repair in Portland, OR. Replace soft boards, tighten rails, reset posts and fix gates — from $238.",
    intro:
      "A wobbling rail or a spongy board is a warning, not a quirk. We replace the soft boards, tighten the frame and reset loose posts so your deck and fence are safe again.",
    includes: [
      "Board and picket replacement",
      "Rail and joist tightening",
      "Loose post resets and bracing",
      "Gate alignment and hinge repair",
      "Rot check and repair recommendations",
    ],
    typicalJobs: [
      "Replace soft deck boards",
      "Fence picket and rail repair",
      "Sagging gate rehang",
      "Porch railing repair",
    ],
    localNote:
      "In Portland, decks fail fastest at the ledger board and the bottom of posts where they meet soil. We check those first on every visit.",
    faqs: [
      {
        q: "Do you stain or seal decks?",
        a: "We can include cleaning and sealing in your quote. Mention it in your estimate notes.",
      },
      {
        q: "Can you fix a leaning fence post?",
        a: "Yes. We can reset the post in concrete or brace it, depending on the fence and how deep the damage goes.",
      },
      {
        q: "How much does a full deck rebuild cost?",
        a: "That's a bigger job than most repair visits and gets quoted on site. We'll tell you honestly when a rebuild is the better spend.",
      },
    ],
    image: { src: "/images/g09-after.jpg", alt: "Refinished outdoor deck ready for use at dusk" },
  },
]

export const servicesBySlug = Object.fromEntries(services.map((s) => [s.slug, s])) as Record<
  string,
  Service
>

export const featuredServices = services.filter((s) => s.featured)

export function servicesInCategory(cat: CategorySlug): Service[] {
  return services.filter((s) => s.category === cat)
}

/* -------------------------------------------------------------------------- */
/* General content                                                            */
/* -------------------------------------------------------------------------- */

export const generalFaqs: ServiceFaq[] = [
  {
    q: "How does your pricing work?",
    a: tripFeeWaived
      ? "We benchmark every job against typical Oregon prices, then charge 20–30% less — and the trip fee is currently waived on every estimate. Use the instant estimator for a real range in about a minute. Final price is confirmed after we see the job."
      : "We benchmark every job against typical Oregon prices, then charge 20–30% less. Use the instant estimator for a real range in about a minute. Final price is confirmed after we see the job.",
  },
  {
    q: "Is the online estimate a firm price?",
    a: "It's an honest estimate based on your description and Oregon benchmarks. We confirm the final price after a quick review — and we never start surprise work.",
  },
  {
    q: "Are you licensed, insured and bonded?",
    a: "Yes. Our credentials are listed in the footer. We carry liability insurance and are bonded as required in Oregon.",
  },
  {
    q: "Do you supply materials or should I?",
    a: "You choose. Customer-supplied is often cheapest for fixtures and hardware. We can supply standard materials and show them as a line item on your quote.",
  },
  {
    q: "What areas do you serve?",
    a: "Portland and the surrounding metro — Beaverton, Hillsboro, Lake Oswego, Milwaukie, Tigard, Gresham, West Linn and nearby communities.",
  },
  {
    q: "What are your hours?",
    a: "Sunday to Friday, 10 AM to 6 PM Pacific. You can book a visit online in 30-minute slots that fit inside those hours.",
  },
  {
    q: "What if the job turns out bigger than described?",
    a: "We stop, show you what we found and re-quote before doing extra work. No surprise invoices — ever.",
  },
]

export interface Testimonial {
  quote: string
  name: string
  neighborhood: string
  service: string
}

/** Placeholder testimonials — swap for verified reviews before launch. */
export const testimonials: Testimonial[] = [
  {
    quote:
      "Aaron patched three holes and repainted the hallway in one afternoon. You genuinely cannot see where the damage was.",
    name: "Maya R.",
    neighborhood: "Sellwood",
    service: "Drywall patching & painting",
  },
  {
    quote:
      "The estimate was under what two other companies quoted, and he still showed me exactly how the price was built. Customer for life.",
    name: "Dan K.",
    neighborhood: "Alberta Arts",
    service: "TV mounting & cable concealment",
  },
  {
    quote:
      "Found the real source of our window leak, fixed the rot we couldn't see, and left the place spotless. Honest and careful.",
    name: "Priya S.",
    neighborhood: "Laurelhurst",
    service: "Leak & water-damage repair",
  },
]

export const values = [
  {
    title: "Integrity",
    body: "We tell you what we'd do in our own house. If the job isn't worth the money, we'll say so before you spend it.",
  },
  {
    title: "Fair pricing",
    body: tripFeeWaived
      ? "Oregon benchmarks, published line items, a 20–30% discount baked in, and the trip fee waived — not a 'deal' that disappears at invoicing."
      : "Oregon benchmarks, published line items, and a 20–30% discount baked in — not a 'deal' that disappears at invoicing.",
  },
  {
    title: "Craftsmanship",
    body: "Level, square, sealed and finished. If it isn't something we'd point out to a friend, it doesn't stay on the wall.",
  },
  {
    title: "Care",
    body: "Shoes off, drop cloths down, music low. We treat your home — and your neighbors — with the same respect we'd expect.",
  },
]

/* -------------------------------------------------------------------------- */
/* Pricing helpers (client-safe, derived from data/pricing.json)              */
/* -------------------------------------------------------------------------- */

export type UnitSpec = { label: string; short: string; min: number; max: number; step: number; default: number }

export interface PricingRow {
  name: string
  category: CategorySlug
  median: number
  medianLow: number
  medianHigh: number
  unit: UnitSpec
  baseHours: number
  hoursPerExtraUnit: number
  minHours: number
  materials: number
  scopeNote: string
}

export const pricing = pricingJson as unknown as {
  meta: {
    region: string
    currency: string
    updated: string
    note: string
    laborRate: number
    tripFee: number
    tripFeeWaived?: boolean
    minimumHours: number
  }
  services: Record<string, PricingRow>
}

export function priceRow(slug: string): PricingRow {
  const row = pricing.services[slug]
  if (!row) throw new Error(`No pricing row for ${slug}`)
  return row
}

/** Standard starting price before any trip-fee waiver (30% below median). */
export function baseFromPrice(slug: string): number {
  const row = priceRow(slug)
  return Math.round((row.median * 0.7) / 5) * 5
}

/** Lowest Heart & Hammer price shown on cards — includes an active trip-fee waiver. */
export function fromPrice(slug: string): number {
  const base = baseFromPrice(slug)
  return tripFeeWaived ? Math.max(0, base - tripFeeStandard) : base
}

export function tierFromPrice(slug: string): string {
  return `$${fromPrice(slug).toLocaleString("en-US")}`
}

/** Service meta description with the live "from" price (so a waived trip fee is reflected in SEO text). */
export function serviceMetaDescription(service: Service): string {
  return service.metaDescription.replace(/from \$\d[\d,]*/, `from ${tierFromPrice(service.slug)}`)
}

export function categoryList(): { category: Category; items: Service[] }[] {
  return categories.map((c) => ({ category: c, items: servicesInCategory(c.slug) }))
}

export function relatedServices(slug: string, limit = 3): Service[] {
  const current = servicesBySlug[slug]
  if (!current) return []
  const same = services.filter((s) => s.category === current.category && s.slug !== slug)
  const others = services.filter((s) => s.category !== current.category && s.slug !== slug)
  return [...same, ...others].slice(0, limit)
}
