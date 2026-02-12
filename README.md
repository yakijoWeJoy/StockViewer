# StockViewer - Learn Investing for Kids

An educational Progressive Web App (PWA) designed to teach children about stock market investing through hands-on simulation with virtual money.

![StockViewer](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)

## Features

- **Virtual Portfolio**: Start with $10,000 virtual cash to build your investment portfolio
- **Real-time Stock Prices**: Fetch live stock data from Alpha Vantage API
- **Buy & Sell Stocks**: Learn trading mechanics with virtual transactions
- **Profit & Loss Tracking**: Monitor your investment performance in real-time
- **Transaction History**: Keep track of all your trades
- **Progressive Web App**: Install on any device and use offline
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **No Backend Required**: All data stored locally in browser

## Tech Stack

- **Frontend**: React 18 with Hooks
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Routing**: React Router 6
- **State Management**: React Context API + useReducer
- **Data Persistence**: localStorage
- **Stock API**: Alpha Vantage (primary), Finnhub (backup)
- **PWA**: vite-plugin-pwa with Workbox
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **HTTP Client**: Axios
- **Testing**: Vitest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 20+ (or Node.js 21+)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd StockViewer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:
   ```env
   VITE_ALPHA_VANTAGE_KEY=your_alpha_vantage_key
   VITE_FINNHUB_KEY=your_finnhub_key
   ```

   Get free API keys:
   - Alpha Vantage: https://www.alphavantage.co/support/#api-key
   - Finnhub: https://finnhub.io/register

4. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
StockViewer/
├── public/
│   ├── icons/              # PWA icons
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── common/         # Reusable UI components
│   │   ├── layout/         # Layout components (Header, Footer)
│   │   ├── dashboard/      # Dashboard page components
│   │   ├── stock/          # Stock search & buy components
│   │   ├── portfolio/      # Portfolio view components
│   │   ├── transactions/   # Transaction history components
│   │   └── welcome/        # Welcome screen
│   ├── contexts/
│   │   └── PortfolioContext.jsx  # Global state management
│   ├── hooks/              # Custom React hooks
│   ├── services/
│   │   ├── api/            # Stock API integration
│   │   ├── storage/        # localStorage service
│   │   └── calculations/   # Portfolio calculations
│   ├── utils/              # Utility functions
│   ├── styles/             # Global styles & Tailwind config
│   ├── App.jsx             # Main app component
│   ├── router.jsx          # Route configuration
│   └── main.jsx            # App entry point
├── .env.example            # Environment variables template
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
└── package.json
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```

## How It Works

### Data Flow

1. **User Actions** → Component events (buy/sell stock)
2. **Context Dispatch** → Update global state via reducer
3. **localStorage** → Auto-save state changes
4. **Re-render** → Components reflect updated state

### State Management

The app uses React Context API with useReducer for predictable state updates:

```javascript
{
  user: {
    startingBalance: 10000,
    currentCash: 7500,
    createdAt: timestamp
  },
  portfolio: [
    {
      id: uuid,
      symbol: 'AAPL',
      companyName: 'Apple Inc.',
      quantity: 10,
      purchasePrice: 150.00,
      totalCost: 1500.00
    }
  ],
  transactions: [...],
  priceCache: {...}
}
```

### API Integration

Stock prices are fetched from Alpha Vantage API with:
- **Caching**: 5-minute cache to minimize API calls
- **Fallback**: Finnhub API as backup
- **Offline**: Use cached prices when offline

## Features Roadmap

### Phase 1 (Current) ✅
- [x] Basic project setup
- [x] Portfolio management (buy/sell)
- [x] Transaction history
- [x] localStorage persistence
- [x] Responsive design
- [x] PWA support

### Phase 2 (Next)
- [ ] Alpha Vantage API integration
- [ ] Real-time stock search
- [ ] Price refresh functionality
- [ ] Stock charts with Recharts
- [ ] Advanced portfolio analytics

### Phase 3 (Future)
- [ ] Sell stocks functionality
- [ ] Watchlist feature
- [ ] Price alerts
- [ ] Multi-currency support
- [ ] Dark mode
- [ ] Export portfolio to PDF/Excel
- [ ] Achievement system
- [ ] Leaderboard

## PWA Features

The app is a fully functional Progressive Web App:

- **Installable**: Add to home screen on any device
- **Offline Support**: Browse portfolio without internet
- **Fast Loading**: Service worker caches assets
- **App-like Experience**: Runs in standalone mode

### Installing the PWA

1. Open the app in a browser
2. Look for the install prompt or "Add to Home Screen" option
3. Click install and follow the prompts

## API Rate Limits

### Alpha Vantage (Free Tier)
- 25 requests per day
- 5 API calls per minute

### Finnhub (Free Tier)
- 60 API calls per minute
- 30 requests per second

**Tip**: The app caches stock prices for 5 minutes to stay within limits.

## Development Guidelines

### Component Guidelines
- Use functional components with hooks
- Keep components small and focused
- Use Tailwind utility classes for styling
- Extract reusable logic into custom hooks

### State Management
- Use Context for global state only
- Use local state for component-specific data
- Keep state as minimal as possible

### Code Style
- Use ES6+ features
- Follow ESLint configuration
- Format with Prettier
- Write descriptive variable names

## Deployment

### Vercel (Recommended)
```bash
npm run build
# Connect your GitHub repo to Vercel
# Auto-deploys on push to main branch
```

### Netlify
```bash
npm run build
# Drag and drop the dist/ folder to Netlify
```

### GitHub Pages
```bash
npm run build
# Push dist/ folder to gh-pages branch
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## Contributing

This is an educational project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Educational Disclaimers

⚠️ **Important Notes:**
- This is a **simulation** with **virtual money only**
- No real money is involved
- Stock prices may be delayed
- Not financial advice
- For educational purposes only

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Stock data provided by [Alpha Vantage](https://www.alphavantage.co/)
- Icons by [Lucide](https://lucide.dev/)
- Built with [React](https://react.dev/) and [Vite](https://vitejs.dev/)

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Email: your-email@example.com

---

**Made with ❤️ for learning**
