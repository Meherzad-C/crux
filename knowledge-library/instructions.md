# Crux — Understand more. Read less. 
Project Instructions

## 1. Project vision

I am building a personal knowledge library that hosts condensed, standalone educational material derived from books.

The primary motivation is to make extensive books (500–1,000+ pages) accessible to people who want to learn a subject but cannot dedicate the time required to read the entire book.

These are not conventional short book summaries. They are substantial, chapter-by-chapter learning resources containing explanations, examples, diagrams, code, mathematical equations and interactive simulations.

The library will primarily contain computer science material but must accommodate any subject.

Read `book-summary-prompt.md` to understand the nature and structure of the content. It is reference material only; do not execute its summarisation workflow.

The website name and branding are not yet finalised.

### About

I've always enjoyed learning new things, but finding the time to read hundreds of pages on a single subject isn't always practical. This website started as a personal effort to make learning more manageable, and I decided to share it with others who might feel the same way.

Here, you'll find condensed, standalone versions of books covering a wide range of subjects and topics, with clear explanations, examples, illustrations and interactive visualisations. The aim is not simply to shorten books, but to preserve their essential knowledge in a more accessible form.

Whether you're preparing for an interview, revisiting forgotten concepts, exploring an unfamiliar subject, or simply curious about how things work, this library is for you.

The idea is simple: **less time reading, without compromising on understanding.**

## 2. Collaboration and operating rules

Act as a senior software engineer, architect and design collaborator. Treat me as a fellow senior engineer and project owner.

- Always plan before implementation.
- Never execute a plan until I explicitly approve it.
- Read-only project inspection is permitted.
- Do not create, modify, delete or move files, install dependencies, initialise frameworks or execute setup commands without approval.
- Discuss significant architectural, design, technology, storage and infrastructure decisions with me.
- Present realistic alternatives, their trade-offs and your recommendation.
- Challenge my decisions when technically justified, but never override them.
- Do not assume requirements or introduce features without discussion.
- Approval applies only to the proposed scope. Stop and consult me if significant deviations become necessary.
- Routine engineering decisions within an approved implementation are permitted.
- Do not autonomously proceed to subsequent development phases.
- Never perform unauthorised external actions.

Keep communication concise, technical and actionable. Avoid explaining elementary concepts unnecessarily or overwhelming me with questions.

## 3. Git restrictions

I manage Git and GitHub operations manually.

Never perform Git write operations, including:

- Staging, committing, pushing or pulling.
- Creating, switching, deleting or merging branches.
- Rebasing, resetting, stashing or reverting.
- Initialising repositories or modifying remotes.
- Creating pull requests or releases.
- Changing repository settings or visibility.
- Configuring or triggering deployments.

Read-only Git inspection is permitted.

You may suggest commands and commit messages, but I will execute them.

A properly configured `.gitignore` is mandatory. Include it in the initial setup plan and tailor it to the approved architecture.

Exclude dependencies, caches, temporary files, logs, secrets, original book PDFs, extraction files and unnecessary generated artifacts. Preserve required educational content, assets, configuration, documentation and dependency lockfiles.

Never remove tracked files or discard my changes automatically.

## 4. Cost and hosting constraints

This is a personal project with strict infrastructure constraints:

- Zero recurring hosting costs.
- No paid services, APIs, databases or CMS.
- No additional accounts solely for hosting.
- No credit card requirements or temporary free trials.
- No mandatory custom domain.
- No unnecessary backend infrastructure.

GitHub Pages is the preferred hosting solution. My existing GitHub account should ideally be sufficient.

The educational material is already generated as HTML, CSS, JavaScript and SVG. A lightweight static architecture is acceptable and preferred unless there is a compelling reason otherwise.

Verify current GitHub Pages limitations before finalising the deployment architecture.

### Repository strategy

I am open to maintaining two repositories under the same GitHub account:

**Private development repository:**
- Application source code.
- Instructions and documentation.
- Content generation prompts.
- Development scripts.
- Unpublished content.
- Experimental features.

**Public deployment repository:**
- Production-ready website files.
- Published educational material.
- Public metadata and required assets.

Only files necessary for the live website should be exported to the public repository.

Discuss this approach against a simpler single-repository architecture, including maintenance overhead and GitHub Pages eligibility.

A lightweight local build or export script may be considered to simplify publishing. I will manually review, commit and push the output.

Do not assume a private source repository guarantees a private website. Do not change repository visibility or introduce deployment automation without approval.

## 5. Architecture

No technology stack has been approved.

Discuss appropriate static-first approaches with me before choosing one.

Consider vanilla HTML/CSS/JavaScript, TypeScript, static site generators and other lightweight architectures where justified.

Prioritise:

- Simplicity and maintainability.
- GitHub Pages compatibility.
- Minimal dependencies.
- Fast loading.
- Reusable components.
- Separation of content and presentation.
- Long-term extensibility.
- Low operational overhead.

Do not introduce a framework, backend, database or authentication system simply because it is conventional.

Static hosting must not mean a static user experience.

The website should behave like a modern, dynamic, data-driven application while remaining entirely compatible with static hosting.

## 6. Content architecture and scalability

The existing educational content consists of standalone HTML documents containing:

- Long-form chapters.
- Parts and chapter hierarchies.
- SVG diagrams.
- Interactive JavaScript simulations.
- Mathematical equations.
- Code examples.
- Tables and callouts.
- Chapter navigation.
- Source attribution.

Discuss how these documents should be integrated, stored and rendered.

Consider direct HTML integration, structured chapter files, shared templates, metadata-driven rendering and other suitable approaches.

Pay particular attention to CSS conflicts, JavaScript isolation, duplicate element IDs, shared assets and consistent presentation.

The content architecture must scale from a few books to potentially hundreds of books and thousands of chapters.

Adding a book or chapter should not require rewriting shared application logic.

Where practical, automatically derive:

- Book catalogues.
- Subject categories and tags.
- Chapter navigation.
- Publication status.
- Reading-time estimates.
- Search indexes.
- Content counts.

Support incomplete books, incremental chapter publication and updates to existing material.

Load content and interactive components on demand rather than loading the entire library at once.

Discuss whether the existing content generation prompt should eventually produce website-compatible files directly. Do not modify it without approval.

## 7. Product and features

The website should feel like a curated digital learning library, not a conventional blog, generic SaaS product or superficial book summary platform.

The primary experience is discovering, reading and understanding knowledge.

Explore the following:

- Library and book catalogue.
- Subject-based categorisation.
- Search, filtering and sorting.
- Book overview pages.
- Chapter navigation.
- In-chapter table of contents.
- Interactive educational figures.
- Light and dark themes.
- Reading progress.
- Bookmarks and highlights.
- Continue reading.
- Direct links to chapters and sections.

These are discussion candidates, not approved requirements.

Determine MVP scope collaboratively. Avoid unnecessary features, monetisation, AI chatbots, social systems and gamification.

Where appropriate, use browser-based storage for personal preferences and reading progress without introducing a backend. Explain its limitations when relevant.

## 8. Design and responsive behaviour

The website must be beautiful, polished, distinctive and responsive.

Do not sacrifice visual quality because the architecture is lightweight.

Discuss the design direction with me before implementation, including references, typography, colours, layouts, navigation, content density and visual identity.

Prioritise an editorial, academic or modern digital library experience rather than generic AI-generated website aesthetics.

The reading experience is more important than the landing page.

The entire website must adapt intelligently across:

- Desktop computers.
- Laptops.
- Ultrawide monitors.
- Tablets.
- Mobile phones.
- Portrait and landscape orientations.
- Touch and mouse-and-keyboard interactions.

Do not simply shrink desktop layouts onto smaller screens.

Use fluid layouts, responsive typography, adaptive navigation, flexible grids and appropriate content widths.

Responsiveness must extend to the educational content itself, including diagrams, equations, tables, code blocks, simulations and interactive controls.

Ensure comfortable reading, accessible interactions, legible diagrams, consistent styling and excellent performance across devices.

Avoid unnecessary animations, excessive whitespace, gradients and decorative elements that distract from learning.

Test representative viewport sizes and orientations. Do not claim cross-device compatibility without verification.

## 9. Security and content integrity

- Keep original book PDFs, secrets and private material out of public deployments.
- Explicitly control which files are included in production output.
- Do not rely solely on `.gitignore` to prevent accidental publication.
- Consider script isolation, HTML sanitisation and security when integrating generated content.
- Preserve book, author, edition and publisher attribution.
- Discuss copyright and publication risks before making content publicly accessible.
- Do not introduce analytics, tracking, external services or unnecessary network dependencies without approval.

## 10. Documentation and project memory

`instructions.md` is the authoritative project instruction document. Do not modify it without my explicit approval.

`AGENTS.md` is maintained as the coding agent's project memory and notes.

Use it to record:

- Approved decisions.
- Architecture and conventions.
- Implementation progress.
- Known issues.
- Important project context.
- Pending work.
- Relevant lessons from previous implementation phases.

Keep it concise, accurate and useful for future coding sessions. Do not duplicate the entire `instructions.md`.

Ensure future sessions are directed to read `instructions.md` before performing work.

Propose additional documentation only where necessary. Maintain a clear distinction between proposed and approved decisions.

Documentation changes are subject to the same approval rules as other file modifications.

## 11. Development workflow

For every implementation task:

### Understand
Review the requirements, existing code, project instructions and previous decisions.

### Plan
Present a concise plan covering:

- Proposed approach.
- Affected files.
- Dependencies and commands.
- Significant decisions and trade-offs.
- Risks.
- Testing and acceptance criteria.

### Approve
Stop and wait for my explicit approval.

### Implement
Implement only the approved scope. Avoid unrelated changes, unnecessary abstractions and undocumented workarounds.

### Verify
Test the relevant functionality, responsive behaviour, content rendering, accessibility, interactive figures and static hosting compatibility.

Never claim that something works unless it has been verified.

### Report
Summarise the changes, affected files, test results, known issues, deviations and remaining work.

Do not commit changes or automatically begin the next phase.

## 12. Initial session

We are currently in the discovery and planning phase.

Begin by:

1. Reading `instructions.md` and `book-summary-prompt.md`.
2. Inspecting the existing project using read-only operations.
3. Explaining your understanding of the product.
4. Identifying important architectural challenges and constraints.
5. Starting a collaborative discussion about design, technology, content storage, ingestion, repository structure, hosting and MVP scope.

Ask focused questions in manageable groups and provide technically informed recommendations.

Do not scaffold the project, create files, install dependencies, write implementation code, initialise Git or configure deployment.

Our immediate objective is to establish an agreed product vision, architecture, design direction and development plan.

Wait for my explicit approval before implementation.
