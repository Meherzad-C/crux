# Chapter 3 reader design QA

final result: passed

## Evidence

- Approved visual target. [Revised mockup](C:/Users/ltxme/.codex/generated_images/01a25f40-d5ae-7812-abc2-4383c1b65943/exec-ec7e251f-28f8-4f63-bb7f-308495eb7834.png)
- Final browser captures. [Light comparison](C:/Users/ltxme/.codex/visualizations/2026/12/10/01a25f40-d5ae-7812-abc2-4383c1b65943/reader-comparison/comparison-light.jpg) · [Dark comparison](C:/Users/ltxme/.codex/visualizations/2026/12/10/01a25f40-d5ae-7812-abc2-4383c1b65943/reader-comparison/comparison-dark.jpg)
- The 1536 × 1024 source was cropped at native scale to a 744 × 962 panel for each theme. In each 1508 × 1034 comparison image, that crop sits beside an in-app Chromium capture rendered in a matching 744 × 962 CSS viewport at a 1:1 output scale. The outer comparison labels and the browser scrollbar are outside the reference design.
- The full-view comparison used the initial chapter and simulator state. The focused review covered the title and illustration, grid and diagram labels, and theme and simulator controls. The browser also rendered the chapter at a 390 × 844 phone viewport and at its default desktop size.

## Findings

- The first pass let the long introductory paragraph push the simulator controls past the bottom of the reference-height viewport. The revised page keeps the original opening two sentences above the figure and places the chapter overview in the article body. The controls are fully visible in both final comparison captures.
- Both captures show one reading column with the illustrated opener, introduction, and grid-backed figure in sequence. The bold serif title matches the reference hierarchy and wraps to two lines at the comparison width and phone width. The header illustration was enlarged on wider reading columns after the first review.
- The header uses two transparent, theme-specific raster illustrations with consistent framing. The comparison shows a hand-inked disk stack and ochre arrow in both themes. Warm ivory and deep aubergine carry through the page, diagram, and controls. Body contrast is 14.2 in light mode and 13.8 in dark mode. Selected control text contrast is 6.5 and 9.5, respectively.
- The production chart retains the write-ahead log, individual SSTables, and merged table, so it has more labels than the proof. The theme buttons use visible Light and Dark labels. The controls retain the simulator's key picker, feedback, and figure captions.
- At phone width, the page fit the viewport. The wide SVG scrolled independently by keyboard, and the inline contents opened with Enter and navigated to the column-storage section.
- LSM write, flush, lookup, and compaction succeeded. The newest test value survived compaction, and switching themes preserved the running simulation. The column demo returned 24 of 64 cells in column mode and 64 of 64 in row mode. Theme selection persisted on reload. The reader's asset references were local and no browser errors were reported during the reader checks.

The review used Chromium viewport emulation. Physical-device and other browser checks are outside this pass.
