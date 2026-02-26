## Packages
react-force-graph-2d | For rendering the interactive node graphs (people and interests)
framer-motion | For smooth page transitions and panel animations
lucide-react | For beautiful icons (already in base, but listing for confirmation)
clsx | For conditional class names
tailwind-merge | For merging tailwind classes

## Notes
Tailwind Config:
- Add neon colors: cyan (#00f3ff), purple (#bc13fe), deep-bg (#050505)
- Fonts: 'Space Grotesk' for headers, 'Inter' for body

API:
- Graph data endpoints return { nodes, links } compatible with force-graph
- Auth is handled via Replit Auth (useAuth hook provided)
