# Requirements traceability

Maps the BRD's R1 requirements to the frontend. **Done** means the workflow works from start to finish against the demo backend. **Partly done** names what still needs the real backend.

Test files are in `tests/`. `uat` stands for `integration/uat-scenarios.test.ts`, and `journey` for `e2e/course-journey.spec.ts`.

## Business requirements

| Requirement ID | Requirement | Module | Status | Test |
| --- | --- | --- | --- | --- |
| BR-01 | Create, suspend and reactivate organizations, with separate data | `/organizations` | Done | `uat` (UAT-03), `e2e/administration` |
| BR-02 | Invite users, give them roles, sign in with a password and second factor | `/admin/people`, `/set-password`, `/sign-in`, `/mfa` | Done, with a fixed demo code | `uat` (access and roles), `integration/auth`, `e2e/administration` |
| BR-03 | Limit people to their role, organization and team | `lib/auth`, `features/users`, every page | Done in the interface and demo backend. The real backend must enforce it | `uat` (UAT-03), `e2e/administration`, `e2e/routing` |
| BR-04 | Build courses from modules, activities and rich blocks, with autosave. 14 activity types: page, text, book, file, folder, link, branching lesson, assignment, quiz, choice, feedback, forum, glossary and database | `/courses`, `/editor`, `/player`, `editor/`, `features/learning` | Done | `integration/course-draft`, `integration/activities`, `e2e/activities`, `components/rich-content`, `journey` |
| BR-05 | Turn an approved document into an editable AI draft | `/ai-studio` | Partly done. Generation is simulated, and only reads the text of `.txt` and `.md` files | `uat` (UAT-01), `e2e/ai-studio` |
| BR-06 | Keep AI output as a draft until a person approves it | `/ai-studio`, `/review` | Done | `uat` (UAT-01), `e2e/ai-studio` |
| BR-07 | Approve or send back; published versions never change | `/review`, `/courses` | Done. Only the author's assigned reviewer can review, at the owner's request | `uat` (UAT-01), `integration/hierarchy`, `journey` |
| BR-08 | Assign published courses with a due date | `/admin/enrollments`, `/review`, `/courses` | Done. Reviewers can assign too, at the owner's request. The page is called Assign Course | `uat` (UAT-02), `journey` |
| BR-09 | Find assigned courses, learn on any device, resume | `/home`, `/my-learning`, `/player` | Done | `uat` (UAT-02), `journey`, `e2e/interface` |
| BR-10 | Quizzes with a pass mark, scored by the server | `/quiz`, `/editor` | Done | `uat` (UAT-02), `components/quiz-attempt`, `journey` |
| BR-11 | PDF certificates that anyone can verify | `/certificates` | Done | `integration/content-safety`, `uat` (UAT-02), `journey` |
| BR-12 | Email people about invitations, assignments and completions | Notification center, `/email-log` | Partly done. Emails are logged, not sent | `integration/notifications` |
| BR-13 | Report completion by course and learner | `/admin/analytics`, `/reports` | Done | `uat` (UAT-02, UAT-03) |
| BR-14 | Record important actions in an audit log | `/audit` | Done, with Excel and PDF export | `uat` (UAT-03, access and roles), `integration/exports`, `e2e/administration`, `e2e/organization` |
| BR-15 | Track AI usage and cost, and stop at a limit | `/organizations`, `/settings`, `/admin/settings` | Done, with simulated usage. Tenant admins can set their own alert threshold | `uat` (UAT-04), `integration/organization-settings` |
| BR-16 | Meet WCAG 2.2 AA on key screens | All pages | Partly done. An automated scan found no violations; no screen reader or manual audit yet | `e2e/interface` (layout only) |

## Acceptance scenarios

| Scenario | Covers | Test |
| --- | --- | --- |
| UAT-01 | Authoring, from document to published course | `uat`, `e2e/ai-studio`, `journey` |
| UAT-02 | Learning, from assignment to verified certificate | `uat`, `journey` |
| UAT-03 | Data separation: access is denied and logged | `uat`, `e2e/administration` |
| UAT-04 | Resilience: AI outage, repeated requests, usage limit | `uat`, `e2e/ai-studio` |

## Added by the project owner

These weren't planned for R1. The owner asked for them on 28 December 2026.

| Feature | BRD release | Module | Status | Test |
| --- | --- | --- | --- | --- |
| Cohorts with planned sessions and attendance | Live sessions R2, manager view R1.1 | `/cohorts`, `/home` | Done. Sessions have a place or a link; there is no video call inside EAIIT | `integration/teamwork`, `e2e/teamwork` |
| Learners send queries about a course to their manager | Not mentioned | `/queries`, `/my-queries`, `/player` | Done | `integration/teamwork`, `e2e/teamwork` |
| Templates for thumbnails and certificates | Not mentioned | `/editor`, `/certificates` | Done | `integration/content-safety`, `integration/teamwork`, `e2e/teamwork` |
| Queries about something other than a course | Not mentioned | `/my-queries`, `/queries` | Done | `integration/teamwork`, `e2e/organization` |
| Team hierarchy: manager, reviewer, author | R1.1 | `/admin/people` | Done | `integration/hierarchy` |
| Team dashboard with learners, authors and reviewers | Manager view R1.1 | `/reports` | Done | `integration/hierarchy`, `e2e/interface` (layout) |
| Reviewer dashboard with charts | Not mentioned | `/review-dashboard` | Done | `integration/hierarchy`, `e2e/organization` |
| Trends over 30 days in the headline numbers | Not mentioned | Every dashboard, `/home`, `/courses` | Done. Active accounts of an organization are an estimate, because nothing records when accounts were deactivated | `integration/history`, `integration/hierarchy`, `components/range-calendar` |
| History for any range of dates, by day, week, month or year, and a trend chart with a clickable legend | Not mentioned | `/admin/overview` | Done. Past months are sample data | `integration/history`, `components/trend-chart`, `components/range-calendar`, `e2e/organization` |
| Organization certificate templates | Not mentioned | `/certificate-templates`, `/editor` | Done | `integration/certificate-templates`, `e2e/organization` |
| Settings with profile details and an optional picture, for every role | Not mentioned | `/settings`, `/admin/settings`, sidebar | Done | `integration/profile`, `e2e/profile` |
| Input standards: no repeated spaces, character limits, mandatory markers, inline errors and a password standard | Not mentioned | Every form, `lib/validations/text.ts`, `lib/constants/limits.ts` | Done in the interface and demo backend. The real backend must enforce the same rules | `integration/input-standards`, `components/fields`, `e2e/input-standards` |
| Sign-up for new organizations, and for every role except platform admin with a join code and an admin's approval | Not mentioned | `/sign-up`, `/admin/people` | Done, at the owner's request. The real backend must also verify email addresses | `integration/sign-up`, `e2e/sign-up` |
| Forgotten passwords | Not mentioned | `/forgot-password`, `/reset-password` | Partly done. The demo shows the link, because no email is sent | `integration/sign-up`, `e2e/sign-up` |
| Settings tabs, and Light, Dark and System modes | Not mentioned | `/settings`, `/admin/settings`, header | Done | `components/theme-mode`, `e2e/interface` |

## Left out on purpose

The BRD places these after R1, so the interface doesn't offer them:

- **R1.1:** regenerating one section with AI, citation checks, CSV export, bulk import, tenant branding beyond certificate templates, revoking or reissuing certificates, reminders, and the integration API and webhooks. `/team` and `/assignments` redirect to `/reports`.
- **Later releases:** AI tutor, Moodle migration, SSO, SCORM, H5P and IMS packages, learning paths, live video sessions and training events, HRIS integration, billing, marketplace, offline app, and AI avatar or video.
- **Waiting for details:** the “DTskill evidence” activity from the current Moodle site.
