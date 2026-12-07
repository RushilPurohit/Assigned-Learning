# VoiceX AI — Enterprise Intelligent Voice Assistant

Clean, light-first enterprise SaaS frontend built with React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, and Framer Motion.

## Installation & Execution

```bash
cd voicex-ai
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Folder Structure

- `src/components/common/` — Reusable `Card`, `Badge`, `Modal`, `PageHeader`, `DemoBanner`, `EmptyState`
- `src/components/layout/` — Collapsible `Sidebar`, `TopNav`, `MainLayout`
- `src/components/dashboard/` — `KpiGrid`, `QuickActions`
- `src/components/charts/` — Interactive Recharts visualizations
- `src/components/voice/` — `AudioWaveform`, `VoiceStateBadge`, `CommandInspector`
- `src/components/datasets/` — `DatasetPipeline` (9-stage AI4Bharat workflow)
- `src/pages/` — Modular pages for all 11 application modules
- `src/services/` — Typed `apiClient`, `wsClient`, `speechService`, `datasetService`, `modelService`, `taskService`, `conversationService`, `analyticsService`
- `src/data/` — Clearly labelled mock & manifest-derived data
- `src/context/` — Shared `AppContext` state across modules
