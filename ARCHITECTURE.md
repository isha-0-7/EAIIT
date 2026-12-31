# Architecture

The structure below is fixed. Changing it requires explicit approval from the project owner.

## Layers

| Directory | Responsibility | May import from |
| --- | --- | --- |
| `app/` | Routes, and everything only one page uses | All layers below |
| `features/` | Domain logic that several pages share | `components`, `editor`, `lib` |
| `editor/` | Tiptap extensions, blocks, menus, plugins | `components`, `lib` |
| `components/` | Reusable UI with no domain knowledge | `lib` |
| `lib/` | API infrastructure, auth helpers, utilities | Nothing above it |
| `tests/` | All tests | Everything |

Imports only go down this table. ESLint blocks imports from `app/` in the other layers.

## Pages

Every page has exactly this structure:

```text
page-name/
├── components/   UI used only by this page
├── context/      Client state, providers and hooks used only by this page
├── data/         API functions, query hooks, mutations, keys and types
├── layout.tsx    Layout composition and provider integration
└── page.tsx      Entry point that only composes components
```

`tests/integration/architecture.test.ts` fails when a page misses part of it. Empty directories hold a `.gitkeep`; delete it when you add the first real file.

`app/page.tsx` is the exception. It exists only so that `/` resolves. `app/not-found.tsx` and `app/error.tsx` show unknown addresses and unexpected failures.

## Routes

Route groups such as `(author)` organize files and do not appear in the URL, so page names must be unique across groups. The admin group is different: it contains a real `admin/` segment, because `(platform)/settings` and `(admin)/settings` would otherwise both be `/settings`.

| Group | URLs |
| --- | --- |
| `(auth)` | `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/set-password`, `/mfa` |
| `(platform)` | `/organizations`, `/settings`, `/audit`, `/email-log` |
| `(admin)` | `/admin/overview`, `/admin/people`, `/admin/enrollments`, `/admin/analytics`, `/admin/settings` |
| `(author)` | `/courses`, `/ai-studio`, `/editor`, `/review`, `/review-dashboard` |
| `(learner)` | `/home`, `/my-learning`, `/catalog`, `/player`, `/quiz`, `/my-queries`, `/certificates` |
| `(manager)` | `/team`, `/assignments`, `/reports`, `/cohorts`, `/queries`, `/certificate-templates` |

Tenant admins share `/certificate-templates` with managers.

Details open through search parameters on the same page, so links can be shared:

| Page | Parameters |
| --- | --- |
| `/organizations` | `org` |
| `/courses`, `/review` | `course` |
| `/editor` | `course`, `lesson`, `view` |
| `/ai-studio` | `job` |
| `/player` | `assignment`, `lesson` |
| `/quiz` | `assignment` |
| `/cohorts` | `cohort` |
| `/queries`, `/my-queries` | `query`, `status`, `courseId` |
| `/certificates` | `certificate`, or `verify` for the public check |
| `/reports` | `team` (`learners`, `authors` or `reviewers`), `view` |
| `/admin/overview`, `/review-dashboard` | `range` (`30d`, `90d`, `6m`, `ytd`, `all` or `custom`), `from`, `to`, `unit` |
| `/settings`, `/admin/settings` | `tab` (`limits` or `appearance`) |
| `/set-password` | `invite` |
| `/reset-password` | `token` |

`/team` and `/assignments` redirect to `/reports`, the manager's team dashboard, because it covers both. Cohorts and queries have pages of their own, added at the owner's request ahead of the BRD's schedule.

## Reusable components

| Directory in `components/` | Contents |
| --- | --- |
| `ui/` | shadcn/ui primitives, added with its CLI |
| `design-system/` | Product-level components built on the primitives |
| `layouts/` | Page shells and content regions |
| `navigation/` | Sidebars, breadcrumbs, tabs, menus |
| `data-display/` | Tables, lists, read-only presentation |
| `data-entry/` | Form fields and inputs |
| `feedback/` | Loading, empty, error and notification states |
| `shared/` | Widgets that fit none of the above |

Conventions that every page follows:

- **Forms opened from a page** use `Drawer` from `layouts/drawer.tsx`, which slides in from the right. Yes or no questions use `ConfirmDialog`, which stays centered.
- **Filters and list actions** go in a `FilterBar` above the table's panel, not inside it.
- **Fields and buttons** are `h-10`. Only compact icon buttons, such as the editor toolbar, are smaller.
- **The sidebar** has no box of its own. It lies on the theme's deep background (`bg-frame` in `globals.css`), which continues around the page, and only the current page has a fill, with an edge in the theme's color (the `nav-current` and `nav-edge` utilities). `features/users/use-navigation.ts` adds the counts of waiting work.
- **The logo** is `design-system/brand-mark.tsx`. `app/icon.svg` is a copy for the browser tab, so change both.

## State

| Kind of state | Where it lives |
| --- | --- |
| Server data | TanStack Query |
| Client state shared within a page | React Context in the page's `context/` |
| Form state | React Hook Form with a Zod schema |
| Filters, pagination and other linkable state | URL search parameters |
| Everything else | `useState` in the nearest component |

## API

```text
component → hook in data/ → function in data/ → apiRequest → backend, or lib/api/mock
```

- `lib/api/client.ts` exports `apiRequest`, the only code that calls `fetch` for the backend.
- `lib/api/types.ts` holds shared request types and `ApiError`.
- `lib/api/query-client.ts` configures TanStack Query.
- `lib/api/generated/` is for generated OpenAPI code. It is never edited by hand. No generator is chosen yet, because there is no OpenAPI document.

### Demo backend

`lib/api/mock/` is a backend that runs in the browser until the real one exists. `apiRequest` loads it unless `NEXT_PUBLIC_API_MODE` is `live`. No page or feature knows which one answers.

- `handlers/` holds the endpoints by domain. Each names the permission it needs, and applies the same rules as the server should.
- `seed/` creates the first data. Raise `SEED_SCHEMA` when its shape changes; browsers then start over with new data.
- `store.ts` keeps data in `localStorage`, and `files.ts` keeps uploads in IndexedDB.
- `lib/validations/` holds the Zod schemas both sides share. They are the contract for the real API.

An API used by one page stays in that page's `data/`. Once a second page needs it, it moves to the matching `features/` directory.

## Decisions

- **Next.js caching:** `cacheComponents` is on, as in the Next.js template. Reading cookies, headers or uncached data on the server must happen inside `<Suspense>`.
- **Access:** `lib/auth/permissions.ts` defines what each role may do. The interface uses it to hide pages and actions, and the demo backend checks it again. This is not security: the real backend must enforce access.
- **Loading:** a skeleton has the shape of the page it stands for. `QueryView` and `RequireRole` require one. Build it from the parts in `components/feedback/skeletons.tsx`; layouts that pages share are in `page-skeletons.tsx`, and a layout of one page is in that page's `components/`. Change the skeleton when you change the layout.
- **Brand:** EAIIT stands for Enterprise AI Institute and is made by DTskill AI (`FULL_NAME` and `MadeBy` in `components/design-system/brand-mark.tsx`). The mark is an AI spark with a graduation cap; `app/icon.svg` is a copy, so change both.
- **Themes:** Six light and seven dark themes are sets of CSS variables in `app/globals.css`, chosen by `data-theme` on `<html>` and listed in `lib/constants/themes.ts`. A light theme sets a few colors and the rest is mixed from its `--tint`. Its sidebar is a quiet, very dark shade, and its accent is a bright color from the same family, never the opposite one. Pages are gray with white cards. Everything else that would be gray (hovers, soft boxes, lines, card borders) is mixed from the theme's main color; only status colors stay the same in every theme. The dark themes are nearly black with a hint of their `--tint`, and show their color in buttons, icons, highlights and charts. Components use the tokens and never check the theme. The look is a marked-up page: ink on white, with one main color for where people are. Amber Executive is the default. Charts use two shades of the theme's color: `chart-1` for what is completed and `chart-2` for the rest. Toggles (`Tabs`) are a white bar (`bg-card`) with a thin border and text in the theme's dark color (`primary-ink`). Every option has an icon, and the selected one has the theme's soft fill and border. Use `button` for filled buttons (as deep as the sidebar in light themes, the main color in dark ones), `primary` for small highlights, `primary-ink` for text and `primary-strong` for thin lines and bars, because amber is too light for those. Pages lie as a sheet next to the navigation, numbers sit together in a `StatStrip`, and buttons have the same corner radius as fields (`rounded-lg`). The `glossy` utility gives badges and icon tiles their finish. Desktop sizes come from the root font size, so use rem-based classes and not fixed pixels.
- **Cards:** pages of cards use `CardGrid` (four in a row on a desktop), and cards that open something use the `card-pop` utility. Every button has a border or a fill; `Count` shows a live number beside a label.
- **Course covers:** without a thumbnail, `CourseCover` draws a scene for the category, in hues around the theme's own (`--cover-hue`). Each category has a light and a deep one in `cover-scenes.tsx`, and the title decides which one and which background pattern. Certificates have their own `CertificateCover`. Authors can pick a cover template instead (`features/courses/cover-templates.ts`).
- **Certificate designs:** `features/certificates/designs.ts` holds the shapes and colors that both the screen and the PDF draw. The design is part of the course version, and is copied to the certificate when it's issued, so later changes don't affect it. Template names are in `lib/constants/templates.ts`.
- **Settings:** every role has a Settings link at the bottom of the sidebar, above their own details (`getSettingsItem` in `features/users/navigation.ts`). Tenant admins use `/admin/settings` and everyone else `/settings`, where only platform admins see limits. The email log is a page of its own, `/email-log`, for both kinds of administrator.
- **Profile pictures:** the browser crops a picture to a small square JPEG before upload (`lib/utils/avatar-image.ts`). `UserAvatar` shows it, or the initials when there is none.
- **Theme modes:** the header offers Light, Dark and System to everyone, and Settings > Appearance offers every theme (`components/navigation/use-appearance.ts`). Each mode uses the theme that was picked last for it, or the default. `THEME_SCRIPT` applies the same rules before the first paint, so change both.
- **Sign-up:** anyone can start a new organization at `/sign-up` and becomes its first tenant admin, with the platform's default AI limits. Everyone else enters the organization's join code and asks for a role, except platform admin. They wait in `joinRequests`, apart from the users, until a tenant admin approves them on `/admin/people`, so no list or count includes them.
- **Forgotten passwords:** `/forgot-password` says the same for every address, so it doesn't reveal who has an account. Links work once, for one hour. Only the demo shows the link on the screen; the real backend must send it by email and never return it.
- **Team hierarchy:** learners and reviewers have a manager, and authors have a reviewer, which places them in that manager's team. Only links are stored; `lib/api/mock/hierarchy.ts` derives the rest. Only the author's assigned reviewer can review their courses.
- **History:** `/dashboard/history` and `/reviews/history` take optional `from`, `to` and `unit` (`day`, `week`, `month` or `year`) and return the range they used. `HistorySection` and `useHistoryRange` in `features/analytics/` hold the timeline for both dashboards. It needs the date when each assignment was started and the days on which each person was active, so the real backend must record both from the start.
- **Trends in stat cards:** endpoints return seven points over the past 30 days (`lib/utils/trend.ts`), and the last one equals today's number. `StatCard` draws them. Pass `better` only when a change is clearly good or bad news.
- **Date ranges** always use `DateRangePicker`, or `DateRangeFilter` in a `FilterBar`. Single dates keep the browser's own field.
- **Charts with four series** add `chart-3` and `chart-4`, which every theme defines, and dashed lines. Selecting a name in the legend of `TrendChart` shows only that series, and a second click brings all of them back.
- **Organization certificate templates:** a template is a ready-made design with other colors and wording (`style`). Courses point to the template, so new certificates follow its changes. Issued certificates hold a copy and never change. `getDesign` applies the style for both the screen and the PDF.
- **Files:** `lib/utils/pdf.ts` and `lib/utils/xlsx.ts` write PDF and Excel files without a library. `features/audit/export.ts` uses both.
- **Queries:** a learner's query goes to whoever is their manager now (`findManager` in the demo backend). When the manager changes, their queries move along.
- **Page titles and scrolling:** `PageHeader` puts the title and description in the navbar. Only `<main>` scrolls, never the window, so use `getPageScroller()` from `lib/utils/page-scroll.ts` for scroll positions.
- **Tables:** `DataTable` switches between cards and columns by its own width, not the screen's.
- **Utilities path:** shadcn/ui expects `@/lib/utils`. That resolves to `lib/utils/index.ts`, because `lib/utils/` is a directory here.
- **Type checking:** `npm run typecheck` runs `next typegen` first, which generates the global `LayoutProps` and `PageProps` types.
