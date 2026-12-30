# Reference visual style inventory

**Reference inspected:** User-provided internal naztech development site  
**Inspected:** 30 December 2026  
**Purpose:** Record the reference site's visual system and how it was translated to mhanik.com. No logo, company copy, product names or page content were reused.

## Extracted theme

| System | Observed reference values / behavior |
|---|---|
| Dark canvas | Pure black `#000000`, with alternate dark surface `#0A0A0E` and near-black glass `#0D0E15`. |
| Text | White primary `#FFFFFF`; body text near `rgba(255,255,255,.86)`; muted gray `#A3A3AD`. |
| Borders | Thin translucent white lines, generally `rgba(255,255,255,.09)` and stronger edges near `.15`. |
| Accent | Electric blue `#1F3BFF` through indigo `#5B4DFF` to violet `#9B5CFF`; gradient text from `#5C7BFF` through `#8C7DFF` to `#B98CFF`. |
| Highlight / focus | Pale lavender-blue around `hsl(232 100% 83%)`; violet-tinted focus rings and hover glow. |
| Fonts | Display: Cal Sans with Outfit fallback. UI/navigation: Outfit. Body: Urbanist with DM Sans fallback. Monospace is reserved for compact technical labels. |
| Shape | Main cards and panels use rounded corners around 12–16px; buttons around 10–13px; chips and carousel controls are pill-shaped. |
| Depth | Soft black shadow plus low-opacity violet/blue illumination, occasional inset edge light, and subtle glass blur on the header. |
| Hero | Spacious split composition, large tight display type, compact eyebrow chip, gradient emphasis, outlined secondary action and a blue-violet ambient wash. |
| Cards | Near-black surfaces with a fine edge, restrained gradient glow near the bottom, readable inner spacing and hover edge illumination. |
| Navigation | Fixed translucent top capsule on the reference, with rounded menu groups and a luminous primary action. |
| Controls | Primary CTA uses a layered radial blue-violet gradient, inner highlights and a soft glow; secondary controls stay transparent with a hairline border. |
| Supporting elements | Rounded chips, icon tiles, horizontal trust ticker, numbered process steps and progressively revealed sections. |
| Light theme | Root background becomes white and foreground near `#0A0F24`; selected hero/product surfaces may keep their dark visual treatment. |

## Translation into mhanik.com

- The portfolio now uses a black/dark neutral foundation, violet-blue accents, soft ambient hero glows, translucent surfaces and refined pill chips/buttons.
- The fixed left jump menu stays in place because it is part of the user's established portfolio interaction. Its transparency and section marker remain intact; colors and glow now align with the reference.
- Existing project banners were recolored from teal/cyan to the reference's blue-violet palette. The portrait logo, typography assets, writing and project content remain the portfolio owner's.
- The site's local Sora and JetBrains Mono fonts remain in use so the pages do not depend on a new font download. Sora provides a similar geometric display character; the interface keeps the system sans stack.
- Dark and light themes both remain available. The light theme receives a cool-white/lavender treatment rather than forcing every section into pure white.
- The reference's carousel, corporate navigation, client ticker and product content were not copied. Portfolio structure and interactions remain tailored to mhanik.com.

## Files updated

- `styles.css` — theme tokens, gradients, glass surfaces, buttons, cards, chips and light-mode treatment.
- `assets/profile/digital-lending-platform-dark.svg`
- `assets/profile/transcribe-studio-dark.svg`
- `assets/profile/reelsmaker-dark.svg`

