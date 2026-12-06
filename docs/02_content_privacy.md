# Content, privacy and ethics

## Content inventory (kk, ru, en)

All text is original and written for this site by the owner. Each item exists in Kazakh (KK), Russian (RU) and English (EN); the single source of truth is `site/content/{kk,ru,en}.json`, and the build fails if any key is missing in one language.

| # | Content item | Section | KK | RU | EN | Source / owner | Notes |
|---|---|---|---|---|---|---|---|
| C-01 | Full name | Left column / title | ✓ | ✓ | ✓ | Owner | Kazakh/Russian spelling "Салтанат Кубиева", English "Saltanat Kubiyeva" |
| C-02 | Short introduction | Home | ✓ | ✓ | ✓ | Owner | |
| C-03 | University, faculty, major, year, expected graduation | Education | ✓ | ✓ | ✓ | Owner (official names from KBTU transcript) | Transcript itself is **not** published |
| C-04 | Previous school name and city | Education | ✓ | ✓ | ✓ | Owner | Official school name |
| C-05 | Selected completed subjects + descriptions | Courses | ✓ | ✓ | ✓ | Subject titles from KBTU transcript; descriptions written by owner | No grades, GPA or course codes |
| C-06 | Subjects in progress | Courses | ✓ | ✓ | ✓ | Owner | |
| C-07 | Project descriptions (DEMEU, Synapse Portal, Inflow, this website) | Projects | ✓ | ✓ | ✓ | Owner; facts taken from the projects' own README files | Team project (Inflow) is labelled as team work |
| C-08 | Links to public GitHub repositories | Projects | ✓ | ✓ | ✓ | github.com/saltanatkubiyeva (owner) | Repositories are already public |
| C-09 | Interests / hobbies and life outside studies | Interests | ✓ | ✓ | ✓ | Owner | General, no locations or dates |
| C-10 | Future plans | Plans | ✓ | ✓ | ✓ | Owner | |
| C-11 | GitHub and LinkedIn profile links | Contact | ✓ | ✓ | ✓ | Owner's public profiles | |
| C-12 | Contact form labels, validation messages | Contact | ✓ | ✓ | ✓ | Owner | |
| C-13 | Privacy statement | Footer | ✓ | ✓ | ✓ | Owner | |
| C-14 | Navigation labels, buttons, page titles, meta descriptions | All | ✓ | ✓ | ✓ | Owner | |
| C-15 | 404 page text | 404 | ✓ | ✓ | ✓ | Owner | |

### External items (not created by the owner)

| # | Item | Owner / author | License | Where used |
|---|---|---|---|---|
| E-01 | Inter typeface (regular, medium; subset to Latin + Cyrillic incl. Kazakh) | The Inter Project Authors | SIL Open Font License 1.1 (no Reserved Font Name, so subsetting is allowed) | All text |
| E-02 | Icons (theme, menu, link arrow) | Simple inline SVG drawn for this project | Part of this project (MIT) | Header, links |
| E-03 | Design inspiration: layout idea and cursor glow from brittanychiang.com | Brittany Chiang | No code, text, images or colours copied; credited in `docs/03-design.md` | Layout |

_Lora was used in the first version and removed in the redesign (iteration 2)._

No photographs, certificates, logos of KBTU or third-party images are used. No information or photos of other people are published, so no permissions were required. The Inflow project is described as a team project without naming teammates.

## Public / private / omitted

| Detail | Classification | Decision |
|---|---|---|
| Full name | Public | Published |
| University, faculty, major, year of study | Public | Published |
| Expected graduation (May 2028) | Public | Published |
| Previous school name and city | Public | Published |
| Names of completed subjects | Public | Published (selected) |
| Grades, GPA, transcript | Private | **Omitted** |
| Student ID number | Private | **Omitted from the website text.** It appears only in the repository name `tsis01-<StudentID>`, which the course requires (and therefore in the link to this project's repository). |
| Phone number | Private | **Omitted** |
| Home address | Private | **Omitted** |
| Date of birth, age | Private | **Omitted** |
| Personal photos | Private | **Omitted** (no photo in this release) |
| Identity and educational documents | Private | **Omitted** |
| Hobbies (general) | Public | Published |
| GitHub and LinkedIn profiles | Public | Published |
| E-mail for contact | Public (professional address only) | Published only inside the contact form's mail hand-off |
| Teammates' names | Third-party data | **Omitted** |

## Permissions

No photographs, certificates or information about other people are published, so no permissions were needed. The team project Inflow is described as a team project without naming the teammates. Facts about the projects come from their own public README files.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | Description | Likelihood | Impact | Mitigation in this project |
|---|---|---|---|---|
| Oversharing | A personal site invites publishing details (phone, school years, photos, grades) that can be used for profiling, phishing or stalking. | Medium | High | Every detail was classified before writing (section 2); only "Public" items are in the content files; reviewed again in testing (TC-13). |
| Copyright | Fonts, icons, images or code copied without a license. | Medium | Medium | Only an OFL font with its licence file included; icons drawn for the project; no copied images; no third-party code libraries; the design reference is credited and no code from it is used. |
| False claims | AI-assisted text may invent achievements, certificates, awards or skill levels. | High | High | All text checked against facts given by the owner and the transcript. No achievements, certificates or awards that do not exist are listed; language levels are presented as the names of completed courses, not as certificates. |
| Bias in generated text | Generated text may be inflated, generic, culturally one-sided, or unequal across languages (e.g. a richer English version). | Medium | Medium | Owner edited the tone to be modest and factual; the three versions are checked side by side for equal content (TC-04). |
| Misleading project attribution | Presenting team work as individual work. | Medium | High | Inflow is explicitly labelled as a team course project. |
| Account security | Compromise of GitHub, LinkedIn or InfinityFree accounts could deface the site. | Low | High | Unique passwords and two-factor authentication on GitHub; InfinityFree credentials are never stored in the repository or the submission; FTP not used from shared machines. |
| Spam / scraping | A plain e-mail address on the page attracts spam bots. | Medium | Low | The address is not printed as text; it is used only when a visitor submits the validated form, which opens their own mail client. |
| Visitor privacy | Trackers, analytics or external CDNs leak visitors' IP addresses to third parties. | Low | Medium | No analytics, no cookies, fonts self-hosted, CSP restricts all resources to the same origin. Only theme and language preferences are saved in `localStorage`. |

## Contact method

Visitors can reach the owner through:
1. **LinkedIn** — professional messaging, no personal data exposed.
2. **GitHub** — for project-related questions.
3. **Contact form** — validates the name, e-mail and message in the current language and then opens the visitor's own mail application with the message pre-filled. The site does not store or forward any data, so there is no server-side database, mail relay or secret to protect.

No phone number, home address or messenger account is published.
