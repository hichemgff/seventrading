---
name: design-md
description: Bibliothèque de 74 design systems DESIGN.md (Apple, Linear, Stripe, Vercel, Tesla, Ferrari, Revolut, Coinbase, Kraken, PlayStation, Nintendo…) extraits de vrais sites — couleurs, typographie, espacements, rayons, ombres, composants et règles. Utiliser quand l'utilisateur demande un style « comme X », un redesign, une nouvelle palette ou un rendu plus pro/premium d'une vue de l'app, ou veut comparer des directions visuelles.
---

# DESIGN.md — design systems prêts à l'emploi

Source : [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (licence MIT, voir `LICENSE`), commit f696123 du 21/09/2026. Chaque fichier de `designs/` décrit le langage visuel d'un site : tokens en frontmatter YAML (`colors`, `typography`, `rounded`, `spacing`, `components`…) puis des règles rédigées (mise en page, élévation, do/don't, responsive).

## Comment s'en servir

1. Choisir le ou les systèmes dans l'index ci-dessous (demander à l'utilisateur s'il hésite ; en proposer 2–3 adaptés : sombre/trading → `linear.app`, `kraken`, `coinbase`, `revolut`, `x.ai`, `vercel` ; luxe/jeu → `ferrari`, `lamborghini`, `bugatti`, `playstation`, `apple`).
2. Lire **en entier** `designs/<nom>.md` avant d'écrire du CSS — les règles en prose comptent autant que les tokens.
3. Traduire les tokens en variables CSS (`:root { --primary: …; }`) et les appliquer aux composants existants plutôt que tout réécrire.
4. Polices propriétaires (SF Pro, Linear Display, Ferrari Sans…) : utiliser le fallback indiqué dans le fichier ou une Google Font proche (Inter, Manrope, Space Grotesk…).

## Règles propres à ce projet (seventrading)

- L'app est un seul fichier `index.html` : ajouter les variables et styles dans le `<style>` existant, préfixer les nouvelles classes pour ne rien casser.
- Les cartes de compte du dashboard doivent rester **320×599**.
- S'inspirer du **langage visuel** (palette, rythme, typographie, composants) sans reprendre logos, noms de marque ni visuels protégés : l'app reste Seven Trading.
- Vérifier ensuite le rendu desktop et mobile (390 px), clair et sombre si la vue les gère.

## Index des 74 design systems

| Fichier | Résumé (d'après sa description) |
|---|---|
| `airbnb` | A warm, generous consumer marketplace anchored on a clean white canvas and Airbnb Rausch (#ff385c), the single brand voltage that carries every… |
| `airtable` | A sober, editorial workflow-software interface anchored on white canvas and dark-ink type, where brand voltage comes from full-bleed signature… |
| `apple` | A photography-first interface that turns marketing into a museum gallery |
| `binance` | A confident financial-platform interface anchored on a deep near-black canvas, where Binance's iconic yellow (#FCD535) carries every primary CTA… |
| `bmw-m` | A motorsport-engineering interface anchored on a near-black canvas with white BMW Type Next Latin display headlines in confident UPPERCASE |
| `bmw` | BMW's corporate site — distinct from BMW M's motorsport-bombastic variant, this is a measured and settled corporate-automotive interface |
| `bugatti` | An austere luxury-automotive interface that uses near-pure black canvas, white uppercase letterspaced display, and full-bleed automotive… |
| `cal` | A clean, calendar-software-first interface anchored on white canvas with black primary CTAs and custom Cal Sans display typography |
| `claude` | A warm-canvas editorial interface for Anthropic's Claude product |
| `clay` | A vibrant claymation-meets-data interface for Clay.com (GTM data-orchestration platform) |
| `clickhouse` | A high-performance database interface anchored on near-pure black canvas with electric yellow as the brand voltage |
| `cohere` | Cohere's 2026 web system is a controlled enterprise AI interface built from stark white editorial space, deep green-black product bands, soft… |
| `coinbase` | An institutional-grade crypto exchange whose marketing surfaces read like a quietly-confident financial-services brand |
| `composio` | A developer-tools brand for AI-agent tool integration whose marketing surfaces lean into a dark, technical aesthetic with a single… |
| `cursor` | An AI-first code editor whose marketing site reads like a quietly-confident developer-tools brand with a warm-cream editorial canvas (#f7f7f4)… |
| `dell-1996` | a catalog-era enterprise web design built around a literal black page frame, vivid flat color-block "ribbon cards" tinted in sage, salmon… |
| `elevenlabs` | A voice-AI brand whose marketing surfaces read like a quietly editorial print magazine |
| `expo` | A React Native developer-platform whose marketing site reads like a quietly-confident infrastructure brand |
| `ferrari` | A luxury-automotive brand whose marketing surfaces read as cinematic editorial |
| `figma` | A confident black-and-white editorial frame interrupted by oversized, hand-cut pastel color blocks |
| `framer` | A confident dark-canvas builder marketing site that treats the page like a working artboard — pure black surfaces, white display type set in GT… |
| `hashicorp` | An enterprise-infrastructure marketing canvas built around a near-black ground (#000000) and a system of per-product accent colors — Terraform… |
| `hp` | a white-paper enterprise-consumer system anchored by HP Electric Blue (#024ad8) as the lone signal CTA, near-black ink (#1a1a1a) for headlines… |
| `ibm` | An enterprise-marketing canvas faithful to Carbon Design System: white surfaces, charcoal type, IBM Blue (#0f62fe) as the single confident accent… |
| `intercom` | An editorial customer-service marketing canvas built around a soft cream-white ground, charcoal type set in Saans (Intercom's proprietary… |
| `kraken` | Kraken's website is a clean, trustworthy crypto exchange that uses purple as its commanding brand color |
| `lamborghini` | Lamborghini's website is a cathedral of darkness — a digital stage where jet-black surfaces stretch infinitely and every element emerges from the… |
| `linear.app` | A near-black product-focused marketing canvas built around #010102 (the deepest dark surface of any tool in this collection), light gray text… |
| `lovable` | Lovable's website radiates warmth through restraint |
| `mastercard` | Mastercard's experience reads like a warm, editorial magazine built from soft stone and signal orange |
| `meta` | Meta's design system spans hardware commerce (Quest VR, Ray-Ban Meta AI glasses) and brand surfaces with a confident product-merchandising voice |
| `minimax` | MiniMax presents itself as a premium AI infrastructure brand through a striking duality — bold black-pill CTAs and stark white canvas for… |
| `mintlify` | Mintlify presents documentation infrastructure with a dual-mode aesthetic — atmospheric sky-gradient marketing heroes (cloud illustration… |
| `miro` | Miro presents itself as the AI-powered visual workspace through a confident, almost playful brand voice — anchored by its signature canary yellow… |
| `mistral.ai` | Mistral AI brands itself with a singular signature — atmospheric sunset gradients (mustard, orange, deep red) layered over photography of… |
| `mongodb` | MongoDB carries a strong dual-mode visual identity — dark deep-teal hero bands with bright MongoDB green ({colors.brand-green}) CTAs paired with… |
| `nike` | A photography-first commerce system built on extreme typographic contrast — towering uppercase Futura display lockups burned into editorial… |
| `nintendo-2001` | An analysis of Nintendo.com's 2001 design language — a brushed-periwinkle "console chrome" interface where every panel is a beveled metal plate… |
| `notion` | Notion presents itself as the all-in-one workspace through a confident, illustration-rich brand voice — anchored by a deep navy hero band… |
| `nvidia` | An engineering-grade marketing system organized around two surface modes — a deep black canvas for hero and footer chapters and a flat paper-white… |
| `ollama` | An almost defiantly minimal documentation-first system that treats the home page like a Markdown README — paper-white canvas, 36px center-aligned… |
| `opencode.ai` | A terminal-native marketing system rendered entirely in Berkeley Mono — every word on the page, from the hero headline down to the footer fine… |
| `pinterest` | A photography-first discovery system organized around the Pinterest Red CTA, the masonry pin grid, and a soft warm-cream chrome that gets out of… |
| `playstation` | A three-surface marketing system organized around alternating black, white, and PlayStation Blue chapters that scroll past the viewer like a… |
| `posthog` | A playful developer-tools system rendered on a warm cream canvas with hand-drawn hedgehog mascots dotted across every page like marginalia in a… |
| `raycast` | Raycast's marketing system reads like an extended product screenshot |
| `renault` | Renault's web presence pairs the freshly-modernised Renault diamond (the 2021 flat-line rhombus mark) with a stark black-and-white canvas, a… |
| `replicate` | Replicate's marketing surfaces pair the warm-cream developer-tools aesthetic of an indie ML playground with a confident hot-orange brand accent… |
| `resend` | Resend's marketing surfaces sit on a near-pure black canvas with off-white text and a single signature color — the deep editorial-serif Domaine… |
| `revolut` | Revolut's marketing surfaces pair a stark black canvas with the brand's cobalt-violet (#494fdf) and a wide accent palette of deep, fully-saturated… |
| `runwayml` | Runway's interface is a cinematic reel brought to life as a website — a dark, editorial, film-production-grade design where full-bleed photography… |
| `sanity` | Sanity's website is a developer-content platform rendered as a nocturnal command center -- dark, precise, and deeply structured |
| `sentry` | a developer-tools brand built on a deep purple-violet midnight canvas, electric lime accents, and a slightly subversive illustrated personality |
| `shopify` | a cinematic commerce platform that runs two parallel design tracks |
| `slack` | a workplace messaging brand built on a deep aubergine primary, with cream-lavender hero gradients, blue inline links, and pill CTAs |
| `spacex` | a mission-oriented aerospace brand built on pure black canvas, full-bleed photographic and video heroes of rockets and Mars landscapes, and… |
| `spotify` | Spotify's web interface is a dark, immersive music player that wraps listeners in a near-black cocoon (#121212, #181818, #1f1f1f) where album art… |
| `starbucks` | Starbucks' design system is a warm, confident retail flagship wearing the green of their storefront apron across every surface |
| `stripe` | a financial-infrastructure brand built on a deep navy ink, an electric indigo primary, and a recurring atmospheric gradient mesh that occupies the… |
| `supabase` | an open-source database platform built on a clean white-and-near-black system with a single signature emerald-green CTA, a custom humanist sans… |
| `superhuman` | a fast-email productivity brand split between an editorial dark hero (deep indigo navy with violet-sky atmospheric backdrop and a portrait… |
| `tesla` | Tesla's website is an exercise in radical subtraction — a digital showroom where the product is everything and the interface is almost nothing |
| `theverge` | The Verge's 2024 redesign feels like somebody wired a Condé Nast magazine to a chiptune soundboard |
| `together.ai` | an AI infrastructure platform whose surface alternates between near-black hero bands (with a three-color orange-magenta-periwinkle gradient as the… |
| `uber` | a transportation-and-delivery super-app brand whose web surface is a black-and-white duet, framed by a custom geometric display sans, accented by… |
| `vercel` | a developer-platform brand whose surface is a stark black-and-ink duet on near-white canvas, broken at hero scale by a multi-color mesh gradient… |
| `vodafone` | a telecom super-brand whose web surface alternates between editorial photography hero bands with massive uppercase display headlines and clean… |
| `voltagent` | a developer-focused AI agent engineering platform whose surface is an unrelenting near-black canvas broken only by a single electric-green brand… |
| `warp` | an agentic terminal-and-development-environment brand whose surface is a warm near-charcoal canvas (a tint warmer than pure black), broken only by… |
| `webflow` | a visual web development platform whose surface contrasts a deep near-black #080808 primary against a generous white canvas, broken by a five-stop… |
| `wired` | a flagship technology-magazine brand whose surface is a strict editorial duet of stark black wordmark on white canvas, anchored by a tall narrow… |
| `wise` | a global money-transfer brand whose surface combines an unusually heavy near-black display sans (weight 900 at 64–126 px) with a vivid lime-green… |
| `x.ai` | Elon Musk's frontier-AI company whose web surface is a strict near-black canvas broken only by white pill outlines, occasional warm sunset / dusk… |
| `zapier` | a workflow-automation platform whose surface combines warm-cream neutrals (#fffefb canvas, #f8f4f0 soft cream) with deep coffee ink (#201515) and… |
