# DESKORA --- Product Specification (spec.md)

- **Project:** DESKORA
- **Product:** Workspace discovery, recommendation, 3D design and e-commerce platform
- **Status:** Planning-first specification; implementation requires explicit approval
- **Constraint:** Free/open-source tools, free tiers only, code-first development, no paid APIs.

## 1. Product vision

DESKORA helps people who do not know how to arrange or equip a productive workspace. It guides them through five connected stages:

1. **Discover** --- understand role, workspace purpose, room constraints, budget, preferences and existing equipment.
2. **Recommend** --- suggest practical workspace layouts and products using transparent rules.
3. **Design** --- build and customize a workspace in an interactive 3D editor.
4. **Shop** --- connect every selected 3D object to a catalog product, cart and checkout.
5. **Save** --- save, reopen, duplicate, edit and optionally share workspace configurations.

**Product promise:** Design your space. Build your productivity.

**Primary users:** students, software developers, video editors, designers, content creators, remote employees, entrepreneurs, gamers, architects/engineers and custom-role users. Multiple roles may be selected.

## 2. Non-negotiable constraints

- Use only free/open-source tools, free tiers and libraries. Verify current terms before adoption.
- No paid APIs, paid AI services, paid image-generation endpoints, paid 3D APIs, paid UI kits or paid subscriptions.
- No external AI service is required for core functionality. Recommendations must work through deterministic local TypeScript rules.
- Build functionality in code; no no-code builders or purchased templates.
- Create original 3D assets using procedural Three.js geometry and/or Blender. Third-party assets require verified licenses and attribution.
- Do not use copyrighted product images, logos or models without permission. Use fictional DESKORA catalog products and original assets initially.
- Core workflows must run locally. Hosted free-tier services are optional and must have local alternatives.
- Do not claim real payment processing, live stock synchronization or shipping integrations unless implemented.
- Never expose secrets in frontend code or commit `.env` files.
- The 3D editor must have a usable non-3D product-selection fallback if WebGL is unavailable.
- Do not start coding until the prerequisite audit and implementation plan are generated and reviewed.
- After explicit approval, implement all five stages as one coordinated delivery, with tests and honest reporting.

## 3. Task 5 assessment alignment

The official Task 5 brief describes an advanced e-commerce website with product listings, cart functionality and order management. Its workflow covers product/cart pages, product listing, shopping-cart features, orders and checkout, and UX optimization. Required key features: **Product Catalog**, **Shopping Cart**, **Product Search** and **Order Management**.

The DESKORA experience extends these requirements; it does not replace them.

Required baseline:
- Product catalog, categories and product detail pages
- Search, sorting and filtering
- Add/remove/update cart items and quantities
- Persistent cart
- Validated checkout
- Order creation, confirmation and order history
- Responsive design and loading, empty, error and success states

## 4. Information architecture

Main navigation: Home, Shop, Workspace Inspiration, Build Your Workspace, Guides, Account, Cart. Primary CTA: **Design My Workspace**.

Suggested routes:
- `/` homepage
- `/shop`
- `/categories/[slug]`
- `/products/[slug]`
- `/workspace` onboarding entry
- `/workspace/discover`
- `/workspace/recommendations`
- `/studio/[workspaceId]` 3D editor
- `/inspiration`
- `/guides` and `/guides/[slug]`
- `/cart`, `/checkout`
- `/orders/[orderId]`
- `/account`, `/account/orders`, `/account/workspaces`
- `/about`, `/contact`, `/privacy`, `/terms`, `/shipping-returns`

Keep URLs semantic and indexable where appropriate.

## 5. Stage One --- DISCOVER

### Goal
Understand the user's work, room and preferences. Keep onboarding concise, accessible and skippable where optional.

### Screen A --- Who are you?
Multi-select: Student, Software developer, Video editor, Graphic/UI/UX designer, Content creator, Remote employee, Entrepreneur/business owner, Gamer, Architect/engineer, Other (custom text).

### Screen B --- What workspace do you need?
Study workspace, Home office, Professional office, Creative studio, Gaming workspace, Shared workspace, Other/custom.

### Screen C --- Space and existing equipment
- Available area: compact, medium, spacious or custom dimensions
- Desk width/depth if known
- Room type: bedroom, shared room, dedicated office, studio, other
- Existing desk/furniture
- Existing equipment multi-select and optional custom items
- Optional accessibility/mobility preferences; do not infer medical conditions

### Screen D --- Budget
INR initially: Under ₹5,000; ₹5,000--₹10,000; ₹10,000--₹25,000; ₹25,000--₹50,000; ₹50,000+; custom amount.

### Screen E --- Work preferences
Laptop-only/single monitor/dual monitor/multi-display; compact/standard/large desk; right-handed/left-handed/no preference; minimal/modern/warm wood/dark/colorful style; natural/warm/neutral/adjustable lighting; minimal/moderate/extensive storage.

Hand preference changes only the initial layout suggestion. It must never restrict customization.

### UX requirements
- Multi-step progress, back/continue, validation and helpful errors
- Save draft locally during onboarding
- "Not sure" options and sensible defaults
- Explain why answers improve recommendations
- Do not require account creation before exploring
- Avoid collecting unnecessary personal data

Output a normalized typed `WorkspaceProfile`.

## 6. Stage Two --- RECOMMEND

### Goal
Show understandable workspace inspiration and product recommendations based on the profile.

Create starter profiles for Student, Developer, Video Editor, Designer, Content Creator, Remote Employee and Gamer.

Each preset contains name, description, intended use, layout, product categories/products, estimated price range, space suitability, explanation for each item and alternatives.

### Recommendation engine
Implement deterministic, tested TypeScript rules. Inputs: roles, workspace purpose, budget, room/desk dimensions, existing equipment, monitor preference, handedness, style and lighting preferences.

Rules:
- Prioritize essential items before optional accessories.
- Do not recommend owned equipment unless replacement is requested.
- Respect budget where possible and explain exceptions.
- Avoid oversized items for compact spaces.
- Check product compatibility metadata.
- Suggest alternatives for unavailable products.
- Avoid unsupported medical/ergonomic claims.
- Explain recommendations in plain language.
- Use documented weighted scoring and deterministic tie-breaking.

### UI
Show preset preview, "Why this setup?", products, essential/optional labels, estimated total, budget difference, space requirements, alternatives, **Customize this workspace**, **Build my own**, and **View products**. Users can remove, replace or add items. Nothing is forced into cart.

Create fictional catalog products. Do not fabricate real reviews, ratings, certifications or claims. Omit ratings or label sample data clearly.

## 7. Stage Three --- DESIGN: DESKORA STUDIO

### Goal
Build one polished, customizable room-and-desk 3D environment first. Support multiple workspace presets in that environment rather than many room types initially.

### 3D stack
- Three.js
- React Three Fiber (`@react-three/fiber`)
- Drei (`@react-three/drei`)
- Zustand for editor state
- GLB/GLTF model format
- Blender for optional asset creation/optimization
- Procedural geometry for initial assets

Check exact stable package compatibility before choosing versions. Do not blindly install latest versions.

### Initial scene
Room floor/walls, desk, optional chair, monitor, laptop, keyboard, mouse, lamp, plant, pen holder and optional bookshelf/storage. Use consistent real-world units (meters), plausible dimensions and optimized geometry. Each asset should have a low-complexity fallback where possible.

### Product model metadata
Every 3D catalog item needs: `productId`, `modelUrl` or procedural model key, thumbnail, physical width/height/depth, default position/rotation, supported finishes, allowed placement zones, category/compatibility metadata and model version. Simple items may use reusable procedural geometry with product-specific materials and dimensions.

### Editor layout
- **Desktop:** left product library/search/categories/selected items; center 3D viewport; right selected-object properties/product info/variants/price; top toolbar for camera, undo, redo, reset and save; bottom item count, total and add-to-cart.
- **Tablet/mobile:** touch-friendly orbit/selection, collapsible drawers, simplified toolbar. Provide a clear product-list/preview fallback when WebGL is unavailable or too slow.

### Required controls
- Orbit/rotate camera, zoom, pan
- Select, move and rotate objects
- Change supported colors/finishes
- Change room theme: Minimal, Modern, Warm Wood, Dark Studio
- Add/remove/duplicate supported products
- Undo, redo, reset
- Save workspace
- Add selected purchasable products to cart

Use transform handles or equivalent. Keep objects within room/desk bounds where appropriate. Prevent obvious overlap where practical without frustrating editing. Grid snapping is optional. Provide keyboard alternatives, visible selection state, labels/tooltips and accessible controls.

### Handedness
Provide Right-handed, Left-handed and Neutral starting presets. Place mouse, lamp, notebook and frequently used accessories accordingly. Users may move everything freely.

### Themes
At least Minimal, Modern, Warm Wood and Dark Studio. Themes change room materials/lighting, not the purchasable product variant. Distinguish room theme from product finish.

### Product accuracy
A 3D object represents a catalog item but is not a guarantee of photographic exactness. Product details remain accessible. Variants map to real catalog variant IDs. The editor must never invent products, prices or availability.

### Saveable state
Persist workspace ID, owner ID when authenticated, profile reference, product IDs/variants, transforms, theme, optional camera state, name, timestamps and schema version. Add migration/version handling for saved configurations.

## 8. Stage Four --- SHOP

### Catalog
Categories: Desks/furniture, Chairs, Displays/monitor accessories, Laptop stands, Keyboards/mice, Audio, Lighting, Organization/storage, Decor/plants, Cable management.

Initial target: 24--36 fictional products with stable ID/slug, category, descriptions, INR price, SKU, original/licensed images, dimensions, specifications, compatibility, variants, stock status, 3D metadata, SEO title/description and timestamps. Do not fabricate reviews or brand affiliations.

### Search/filter/sort
Search name/category/attributes; filters for category, price, dimensions, finish, availability and compatibility where meaningful; sorting by relevance, price ascending/descending and name. Empty/loading/error states required. Use URL query parameters for shareable filters where practical.

### Product detail
Image gallery, name/price, descriptions, specs/dimensions, variants, compatibility, stock status, quantity, add to cart, add to workspace, related products, breadcrumbs, SEO metadata and applicable structured data.

### Cart
Add/remove/update quantity; preserve variants; persist on refresh; show subtotal and transparent charges; validate availability; add complete workspace; allow individual removals; merge duplicate lines with same variant. Never trust browser-supplied prices for order totals.

### Checkout/orders
For the free code-first version, implement a clearly labelled demo checkout:
- Validate delivery/contact fields
- Recalculate totals on server from catalog data
- Create persistent order and unique reference
- Show confirmation/detail and order history
- Do not collect card numbers/CVV
- Do not claim payment was processed
- Label as "Demo checkout / payment integration not enabled"

Real payment integration is out of scope unless a genuinely free suitable provider is verified and explicitly approved. Never pretend mock payment is real.

Order records should snapshot item name/price, quantities, variants, total and delivery address. Demo status transitions may include `placed`, `processing`, `shipped`, `delivered` and `cancelled`. Ensure users cannot access another user's orders.

## 9. Stage Five --- SAVE

Users can save with custom name, reopen/edit, duplicate, rename, delete after confirmation, view thumbnail/item count/estimated total, and add products to cart again. Optional read-only sharing must be secure.

- **Guest users:** local browser persistence with notice that data is device-specific.
- **Signed-in users:** Supabase/PostgreSQL persistence. Merge guest workspaces after sign-in with duplicate handling and clear feedback. Do not store sensitive personal data in local storage.

Saved workspace library: thumbnail, name, last edited, product count, estimated total, edit/duplicate/delete/add-to-cart actions.

## 10. Technology stack

Preferred stack, subject to prerequisite audit:

- **Frontend:** Next.js App Router, React, TypeScript strict mode, CSS Modules or Tailwind (choose one primary styling system after audit), accessible free component primitives if needed, Lucide React.
- **3D:** Three.js, React Three Fiber, Drei, Zustand, GLB/GLTF, Blender and procedural geometry.
- **Backend/data:** Supabase free tier for PostgreSQL/Auth/Storage only if current terms and quotas are verified. Local Supabase via Docker for development. SQL migrations committed. RLS for private data. Fallback: local PostgreSQL or isolated local JSON/SQLite adapter. Do not silently replace persistent production data with browser storage.
- **State/validation:** Zustand, TanStack Query where useful, Zod, React Hook Form if needed.
- **Testing:** Vitest, React Testing Library, Playwright, ESLint, Prettier, TypeScript strict checks.
- **Deployment/version control:** Git, GitHub, Vercel free tier subject to current terms, Supabase free tier if approved, Docker Compose locally.

Check every tool's license, free-tier limits and commercial/usage restrictions. Free tier does not mean unlimited or unrestricted.

## 11. Initial data model

Proposed entities/tables:
- `profiles`
- `products`
- `product_categories`
- `product_variants`
- `product_assets`
- `workspace_profiles`
- `workspace_presets`
- `workspaces`
- `workspace_items`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `addresses` (only if necessary)
- `guides` (if database-managed)

Use stable IDs, integer minor currency units (paise), order item snapshots, unique slugs/SKUs, indexes for slugs/categories/owner/order references and RLS on user-owned data. Public catalog reads must be separated from private user data. Validate writes server-side. Never trust client-supplied prices, stock or totals.

## 12. Design direction

**Editorial Workspace Commerce** --- photography-led premium retail, distinct from prior portfolio, weather and quiz designs.

Visual principles:
- Warm off-white and clean neutral surfaces
- Charcoal typography
- Muted forest green or burnt-orange accent (choose one after visual exploration)
- Large editorial workspace photography
- Product grids with generous whitespace
- Clear specification layouts
- Strong type hierarchy and refined interactions
- Asymmetric editorial hero compositions

Avoid marketplace clutter, excessive sale badges, unnecessary gradients/glows/glassmorphism, overloaded dashboards, low-contrast text and distracting animation.

3D editor should be quieter and functional: neutral panels, clear viewport, compact labelled controls, selected-object handles and responsive drawers.

## 13. SEO, AEO and content

### Technical SEO
Server-render product/category/guide/inspiration pages. Unique metadata, canonical URLs, sitemap, `robots.txt`, Open Graph, semantic HTML, descriptive image filenames/alt text, breadcrumbs, internal links, correct status codes, responsive performance and duplicate-filter URL handling.

### Structured data
Use valid JSON-LD where applicable: `Organization`, `WebSite`, `BreadcrumbList`, `Product`, `Offer` and `Article`. Only publish accurate visible facts. Never fabricate ratings, reviews, availability or shipping promises. Validate structured data.

### AEO
Create original guides answering:
- How to set up a productive student study desk
- How to arrange a software developer workspace
- What equipment does a beginner video editor need?
- How to plan a compact home office
- How to choose a monitor for a desk setup
- How to organize a left-handed workspace

Answer directly near the beginning, use clear headings, practical product links, assumptions/limitations, author/editor and updated date. Avoid keyword stuffing. Do not promise AI citations or rich results.

## 14. Accessibility, responsive design and performance

Aim for WCAG 2.2 AA where practical: semantic landmarks, labels, keyboard navigation, visible focus, announced errors, sufficient contrast, reduced motion and non-color-only state communication.

Test at 360, 390, 768, 1024, 1440 and 1920 CSS pixels. Desktop is the primary precision 3D editing experience; mobile must still support discovery, presets, product selection and saving.

Lazy-load 3D editor/models; load assets on demand; compress GLB/textures; use sensible polygon/texture budgets; reuse geometries/materials; dispose unused resources; avoid loading all models at once; show loading progress and fallback; monitor bundle size.

## 15. Security and privacy

Secrets only in environment variables. Server-side validation for writes/checkout. RLS for user data. Ownership checks for workspaces/orders. Sanitize user text. Rate-limit sensitive endpoints where supported. Minimize personal data. Never store payment card data. Provide honest privacy/terms pages. Never commit service-role keys or credentials. Label sample data.

## 16. Required states and error handling

Handle loading, empty catalog, no search results, failed product request, failed model load, WebGL unavailable/context lost, invalid workspace, unsaved changes, failed save, expired session, unavailable cart item, stock changes, invalid checkout and order creation failure. Provide actionable recovery; never leave blank screens or silent failures.

## 17. Proposed repository structure

Adapt after audit; do not create empty placeholder folders.

```text
deskora/
├── public/
│   ├── images/{brand,products,inspiration}/
│   ├── models/{furniture,electronics,accessories}/
│   └── icons/
├── scripts/
│   ├── generate-demo-catalog.ts
│   └── validate-product-assets.ts
├── src/
│   ├── app/
│   │   ├── (store)/
│   │   ├── workspace/
│   │   ├── studio/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── account/
│   │   ├── guides/
│   │   └── api/
│   ├── components/{layout,storefront,products,cart,forms,shared}/
│   ├── features/
│   │   ├── discover/
│   │   ├── recommendations/
│   │   ├── workspace-studio/{scene,objects,controls,panels,state,serialization}/
│   │   ├── catalog/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   └── saved-workspaces/
│   ├── lib/{db,auth,validation,seo,pricing,utilities}/
│   ├── data/{products,presets,guides}/
│   ├── types/
│   └── styles/
├── supabase/{migrations,seed.sql}
├── tests/{unit,integration,e2e}/
├── docs/
│   ├── PREREQUISITE_AUDIT.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── ARCHITECTURE.md
│   ├── ASSET_LICENSES.md
│   └── TESTING.md
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 18. Mandatory prerequisite audit --- before planning

Antigravity must inspect the actual machine and project before choosing versions or installation commands.

### Environment audit
- OS/architecture, Node.js, npm, Git, disk space, browser
- Docker availability/version if local Supabase is proposed
- Existing project directory, package manager and repository status
- Environment variable names only; never reveal secret values

### Compatibility audit
- Stable Next.js, React and TypeScript compatibility
- React Three Fiber compatibility with selected React/Three.js
- Drei, Zustand, Zod, TanStack Query and testing-tool compatibility
- Supabase JS/local CLI compatibility if selected
- Browser WebGL support and likely GPU/memory constraints

### Free-tier/license audit
For every proposed service/tool/library record official source URL, license/free-tier terms, relevant usage restrictions, credit-card requirement, quotas, local alternative and whether the project can operate without it. Verify current information from official sources; do not guess pricing or terms.

### Asset audit
- Confirm Blender availability or a procedural Three.js alternative
- Define initial model list and complexity budget
- Verify model formats and licenses
- Create `docs/ASSET_LICENSES.md`
- Prefer original code-generated models
- Ensure every initial product has a visual representation

### Architecture/risk audit
- Choose hosted free-tier or local Supabase based on verified limits
- Confirm auth/persistence, RLS and ownership
- Confirm server-side pricing/order validation
- Plan guest-workspace migration
- Plan WebGL fallback and performance mitigations

### Audit deliverable
Create `docs/PREREQUISITE_AUDIT.md` with findings, verified versions, official evidence links, license/free-tier review, selected stack rationale, asset plan, limitations, risks, setup commands and approval items. Never print secrets.

## 19. Mandatory implementation-plan gate --- STOP before coding

After the audit, create `docs/IMPLEMENTATION_PLAN.md`. Cover all five stages.

For every task include task ID, stage, description, files/modules, dependencies, implementation approach, acceptance criteria, tests, risks and definition of done.

Include:
- Mermaid architecture diagram
- Database schema and migration sequence
- API/server action contracts
- Catalog schema and seed plan
- 3D coordinate system, units and asset conventions
- Editor state and serialization design
- Recommendation scoring rules
- Cart/checkout/order flow
- SEO/AEO checklist
- Accessibility/responsive matrix
- Performance budgets
- Free deployment plan
- Milestones/dependency order
- Exact commands
- Rollback/recovery strategy

**STOP CONDITION:** After writing `PREREQUISITE_AUDIT.md` and `IMPLEMENTATION_PLAN.md`, STOP. Do not create application components, modify application code, install dependencies, run migrations or start development. Present a concise summary and ask the owner to review and approve the plan. List unresolved decisions as blockers rather than guessing.

## 20. Post-approval implementation

Only after explicit owner approval:
1. Re-check repository state and approved plan.
2. Create clean project structure.
3. Install only approved free dependencies.
4. Implement Discover, Recommend, Design, Shop and Save in dependency order.
5. Use seeded fictional catalog data and original 3D assets.
6. Complete standard e-commerce functions.
7. Integrate 3D objects with catalog/cart.
8. Implement persistence/auth as approved.
9. Add SEO/AEO, accessibility and responsive behavior.
10. Run formatting, lint, type checks, unit/integration/E2E tests and production build.
11. Fix implementation-introduced errors.
12. Document remaining limitations honestly.
13. Update README with setup, environment, dev, test and deployment instructions.
14. Provide completion report with routes, screenshots, actual test results and deployment steps.

"One go" means one coordinated delivery after approval, not skipping tests or hiding failures. Never claim a test passed unless it ran and passed.

## 21. Definition of done

### Discover
- Multi-role selection, workspace purpose, budget, space and preferences
- Existing equipment captured
- Back/edit/validation works
- Profile retained for recommendation/save

### Recommend
- Recommendations respond to profile inputs
- Rules deterministic and tested
- Budget/space considered
- Owned equipment not needlessly repeated
- Explanations and alternatives shown
- Customize or start-from-scratch paths work

### Design
- 3D room/desk scene renders
- Initial catalog assets can be added
- Camera orbit/zoom/pan work
- Objects select/move/rotate
- Supported finishes/themes work
- Handedness presets work
- Undo/redo/reset work
- 3D objects map to catalog IDs
- Configuration serializes/restores
- WebGL/model failure has fallback

### Shop
- Catalog/detail/search/filter/sort work
- Cart add/remove/quantity/persistence works
- Complete workspace adds to cart
- Checkout validates and recalculates server-side
- Order creation/confirmation/history work
- Demo payment is accurately labelled
- User data is correctly scoped

### Save
- Guest local save works
- Authenticated database save works
- Reopen/rename/duplicate/delete works
- Unavailable products are handled clearly
- Users cannot access others' private workspaces

### Quality
- Responsive and accessible
- Metadata, sitemap, robots and applicable JSON-LD
- No critical lint/type/build errors
- Core unit and E2E tests pass
- README and `.env.example` complete
- No paid service required for core functionality
- No secrets committed

## 22. Antigravity execution prompt

You are the senior product engineer and technical lead for DESKORA. Read this entire `spec.md` before acting.

Your first assignment is audit and planning only.
1. Inspect the real environment, repository and available tools.
2. Verify package compatibility, licenses, free-tier terms and asset availability using official sources.
3. Do not assume a service is free or compatible without checking.
4. Produce `docs/PREREQUISITE_AUDIT.md`.
5. Produce a complete `docs/IMPLEMENTATION_PLAN.md` for Discover, Recommend, Design, Shop and Save.
6. Include architecture, data model, file changes, dependencies, acceptance criteria, tests, risks, setup commands and deployment.
7. Flag paid dependencies, unresolved assumptions and unavailable capabilities; replace them with free/local alternatives.
8. STOP. Do not install dependencies, create the application, edit existing source code, run migrations or start development.
9. Present the audit and plan summary for human review and explicit approval.

Only after explicit approval in a later instruction may you implement the complete project. Follow the approved plan, implement all five stages, run the full test suite and report actual results.

Do not weaken the specification to make the task easier. If scope or hardware constraints require trade-offs, explain them in the audit and plan for approval instead of silently omitting functionality.
