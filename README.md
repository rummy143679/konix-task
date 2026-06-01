# KoinX Tax Loss Harvesting

A modern React application built for the KoinX frontend intern assignment. This app provides a tax loss harvesting dashboard that helps users optimize their cryptocurrency portfolio by analyzing potential capital gains/losses and simulating tax harvesting scenarios.

## Project Overview

The application simulates a tax loss harvesting dashboard with:
- Pre-harvest and after-harvest capital gains summaries
- Interactive holdings table with real-time calculations
- Selection-driven update flow for modeling tax optimization scenarios
- Comprehensive capital gains analysis (Short-Term vs Long-Term)

## Features

✅ **Mock API Integration** - Holdings and capital gains data fetched with simulated API calls  
✅ **Interactive Selection** - Select/deselect individual holdings or use select-all functionality  
✅ **Real-Time Updates** - Instant recalculation of after-harvesting gains based on selections  
✅ **Savings Indicator** - Visual feedback showing tax savings when realized gains drop  
✅ **Responsive Design** - Optimized layout for desktop and tablet screens  
✅ **Data States** - Loader and error handling for data fetch operations  
✅ **Table Flexibility** - Toggle between showing top 7 holdings or all available holdings  
✅ **Formatted Display** - INR currency formatting and precise number representation  
✅ **Tooltip Support** - Information tooltips for complex calculations and explanations  

## Tech Stack

- **React** (18.3.1) - UI library
- **TypeScript** (5.5.4) - Type safety
- **Vite** (5.4.1) - Fast build tool and dev server
- **React Plugin for Vite** - JSX/TSX support

## Project Structure

```
konix-task/
├── src/
│   ├── App.tsx              # Main React component with UI logic
│   ├── api.ts               # Mock API functions and holdings data
│   ├── types.ts             # TypeScript type definitions
│   ├── main.tsx             # React entry point
│   ├── index.css             # Global styles
│   ├── index.html            # HTML template
├── public/                   # Static assets (if any)
├── package.json              # Project dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── tsconfig.node.json        # TypeScript config for Node.js
├── vite.config.ts            # Vite configuration
└── README.md                 # This file
```

## File Descriptions

### `src/App.tsx`
Main application component containing:
- Holdings table with sortable columns
- Capital gains summaries (pre and post-harvest)
- Selection logic for tax loss harvesting simulation
- Responsive UI with tooltips and formatting utilities

### `src/api.ts`
Mock API implementation:
- `fetchHoldings()` - Returns cryptocurrency holdings data
- `fetchCapitalGains()` - Returns capital gains/losses data
- Sample holdings include USDC, WETH, SOL with realistic crypto data

### `src/types.ts`
TypeScript type definitions:
- `GainRecord` - Structure for profits and losses
- `CapitalGains` - Short-term and long-term capital gains
- `Holding` - Complete holding information including coin details, prices, and gains

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd konix-task
```

2. **Install dependencies**
```bash
npm install
```

### Development

Start the development server with hot module replacement:
```bash
npm run dev
```
The app will be available at `http://localhost:5173` (or another port if 5173 is busy).

### Production Build

Build the application for production:
```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## How It Works

### Tax Loss Harvesting Simulation

1. **View Holdings** - The app displays all cryptocurrency holdings with current prices and gains/losses
2. **Select Holdings** - Choose which holdings to "harvest" (sell at a loss to offset gains)
3. **See Updates** - Real-time calculation of:
   - Original realized gains (before harvesting)
   - New realized gains (after harvesting)
   - Tax savings (if any)

### Calculations

- **STCG (Short-Term Capital Gains)** - Holdings held for less than 1 year
- **LTCG (Long-Term Capital Gains)** - Holdings held for more than 1 year
- **After-Harvesting Logic** - When a holding is selected:
  - If gain is positive: Added to profits
  - If gain is negative: Added to losses (offset gains)

### Sorting

The holdings table supports sorting by:
- Coin name
- Total holding amount
- Average buy price
- Current price
- STCG gain/loss
- LTCG gain/loss
- Amount to sell (calculated value)

## Key Assumptions

1. **Mock APIs** - All data is mocked with simulated delays; no backend required
2. **Calculation Logic** - After-harvesting values are computed by aggregating selected holdings' gains
3. **Savings Display** - Savings indicator appears only when post-harvest realized gains < pre-harvest gains
4. **INR Currency** - All monetary values are displayed in Indian Rupees (INR) format

## Notes

- The app is fully self-contained and requires no external backend server
- All data is loaded from mock APIs with artificial delays to simulate real-world scenarios
- The `View All` toggle dynamically adjusts table visibility between top 7 and all holdings
- Responsive design ensures optimal viewing on both desktop and mobile devices

## Future Enhancements

Potential improvements for future versions:
- Integration with real cryptocurrency exchange APIs
- User authentication and portfolio persistence
- Advanced tax calculation strategies
- Historical data tracking and reporting
- Dark mode support
- Export functionality for tax reports

## Troubleshooting

**Port Already in Use**
```bash
npm run dev -- --port 3000
```

**Clear Cache**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build Errors**
- Ensure TypeScript compilation is successful: `npm run build`
- Check for any console errors in the browser dev tools

## License

This project is part of the KoinX frontend intern assignment.

## Contact & Support

For questions or issues, please refer to the project requirements or contact the KoinX team.
