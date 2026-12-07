/** @type {import('next').NextConfig} */
// NEXT_DIST_DIR lets a second dev server (previews, screenshots) run without sharing .next with the main one
export default { devIndicators: false, distDir: process.env.NEXT_DIST_DIR || '.next' };
