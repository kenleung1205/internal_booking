<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# H-Space Internal Booking

internal booking system for H-Space.

## Project Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment:
   - Copy `.env.example` to `.env` (if available) or create `.env`
   - Set `GEMINI_API_KEY` in `.env` if using AI features.

## Development

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Deployment

This project is configured to deploy to GitHub Pages automatically via GitHub Actions.

### Manual Deployment
You can also manually deploy using the `gh-pages` package:
```bash
npm run deploy
```

### CI/CD
The `.github/workflows/deploy.yml` workflow automatically builds and deploys changes pushed to the `main` branch.
