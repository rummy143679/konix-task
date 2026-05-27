# KoinX Tax Loss Harvesting

A React application built for the KoinX frontend intern assignment. The app simulates a tax loss harvesting dashboard with pre-harvest and after-harvest capital gains summaries, a holdings table, and a selection-driven update flow.

## Features

- Mock API integration for holdings and capital gains
- Select/deselect holdings with select-all support
- Real-time update of after-harvesting gains
- Savings indicator when realized gains drop
- Responsive layout for desktop and tablet
- Loader and error states for data fetch
- View All / Show Top 7 toggle for the holdings table

## Tech Stack

- React
- TypeScript
- Vite

## Setup

1. Install dependencies

```bash
npm install
```

2. Start the dev server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

## Assumptions

- Mock APIs are implemented inside the React app using delayed promises.
- The after-harvesting values are calculated by adding each selected holding's gain to profits when positive and to losses when negative.
- The savings line is shown only when the post-harvesting realized capital gains are lower than the pre-harvesting value.

## Notes

- The app does not require a backend server; it is fully functional with mocked data.
- The `View All` button toggles between showing the first 7 holdings and all available holdings.
