# HR Interview Transcription & Analysis Application

A full-stack HR interview management application built with React, TypeScript, and Tailwind CSS. This application allows users to upload interview recordings, view synchronized transcripts, and analyze interview content with AI-powered insights.

## 🚀 Features

### Core Functionality

- **File Upload & Management**: Upload audio/video files with validation and metadata extraction
- **Transcript Display**: Scrollable transcript viewer with real-time synchronization
- **Audio Synchronization**: Click-to-seek functionality and current line highlighting
- **Search & Tagging**: Find and highlight terms, tag text selections
- **AI Analysis**: Interview summaries, sentiment analysis, keyword extraction, and Q&A parsing

### UI/UX Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark/Light Mode**: Theme switching with persistent user preference
- **Loading States**: Comprehensive loading indicators and skeleton screens
- **Toast Notifications**: User feedback for actions and errors
- **Keyboard Shortcuts**: Play/pause (Space), seek (←/→), search (Ctrl+F)
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support

## 🛠 Tech Stack

### Frontend

- **React 18** with TypeScript (strict mode enabled)
- **Vite** for build tooling and development server
- **Tailwind CSS** for styling
- **React Router** for client-side routing
- **React Query** for server state management
- **Redux** for local UI state
- **Lucide React** for icons

### Development Tools

- **ESLint** with TypeScript rules
- **Prettier** for code formatting
- **Vitest** for unit testing
- **Playwright** for end-to-end testing

## 📦 Project Structure

```
frontend-test/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # shadcn/ui components
│   │   │   ├── interview/       # Interview-specific components
│   │   │   ├── dashboard/          # dashboard components
│   │   │   └── common/          # Shared components
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   └── InterviewDetail.tsx
│   │   ├── hooks/               # Custom React hooks
│   │   ├── lib/                 # Utilities and configurations
│   │   ├── store/               # redux store
│   │   ├── types/               # TypeScript definitions
│   │   └── tests/               # Test files
│   │   └── data/               # Test files
│   ├── public/
│   └── package.json
└── README.md
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Frontend Setup

1. **Clone the repository**

```bash
git clone <repository-url>
cd hr-interview-app
```

2. **Install dependencies**

```bash
npm install
```

3. **Start development server**

```bash
npm run dev
```

4. **Build for production**

```bash
npm run build
```

### Unit Tests

```bash
npm run test
```

### End-to-End Tests

```bash
npm run test:e2e
```

### Linting

```bash
npm run lint
npm run lint:fix
```

## 🔧 Key Technical Decisions

### Architecture Decisions

- **Frontend-Heavy Approach**: Prioritized React components and state management over backend complexity
- **TypeScript Strict Mode**: Enabled all strict TypeScript compiler options for type safety
- **Component Composition**: Used compound component patterns for complex UI elements like the transcript viewer

### State Management

- **React Query**: Chosen for server state management due to excellent caching and background updates
- **Redux**: Selected for local UI state (interview, ui) for its simplicity and TypeScript support

### Audio Synchronization

- **Web Audio API**: Implemented custom hook for precise audio playback control
- **Intersection Observer**: Used for efficient transcript scrolling and highlighting

### Performance Optimizations

- **Virtual Scrolling**: Implemented for large transcript files
- **Lazy Loading**: Components and routes loaded on demand
- **Memoization**: Strategic use of React.memo and useMemo for expensive calculations

## ⚠️ Known Limitations

### Technical Limitations

- **Audio Format Support**: Limited to common web-supported formats (MP3, WAV, M4A)
- **File Size Constraints**: Maximum upload size of 100MB due to browser limitations
- **Offline Support**: No offline functionality implemented

### Feature Limitations

- **AI Analysis**: Currently uses mock data; real AI integration requires backend API keys
- **Export Options**: Limited to JSON format; PDF/Word export not implemented
- **Advanced Search**: Basic text search only; no regex or fuzzy search
- **Timeline Visualization**: Audio waveform visualization not implemented

### Browser Compatibility

- **Modern Browsers Only**: Requires browsers with ES2020+ support
- **Mobile Safari**: Some audio synchronization quirks on iOS devices

## 🎯 What I Achieved in 5 Hours

In the allocated 5-hour timeframe, I successfully delivered a functional HR interview application that meets all core requirements:

### 🚧 Trade-offs Made

- **Backend Implementation**: Focused on frontend with mock data instead of full API
- **Advanced Features**: Prioritized core functionality over nice-to-have features
- **Styling Polish**: Functional UI over pixel-perfect design
- **Comprehensive Testing**: Basic test coverage rather than extensive test suites

### 💡 Key Learnings

- Effective time management by focusing on core user flows first
- TypeScript strict mode caught several potential runtime errors early
- React Query's optimistic updates significantly improved UX perception
- Component composition patterns made the transcript viewer highly reusable

The application demonstrates solid React/TypeScript fundamentals, proper state management, and attention to user experience within the time constraints.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
