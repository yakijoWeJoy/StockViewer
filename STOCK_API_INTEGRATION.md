# Stock API Integration - Complete! ✅

The StockViewer app now has full stock API integration with Alpha Vantage for real-time stock data.

## What's Been Implemented

### 1. API Service Layer

**Alpha Vantage API (`src/services/api/alphaVantage.js`)**
- Stock symbol search
- Real-time stock quotes
- Price data with change indicators

**Stock API Service (`src/services/api/stockApi.js`)**
- Unified interface for stock operations
- Automatic price caching (5-minute cache)
- Batch price fetching for multiple stocks
- Fallback to cached data on API errors
- Rate limit handling

### 2. Custom Hooks

**useStockSearch (`src/hooks/useStockSearch.js`)**
- Debounced search (500ms)
- Automatic search triggering
- Loading and error states
- Returns US equity stocks only

**useStockPrice (`src/hooks/useStockPrice.js`)**
- Fetch real-time stock prices
- Auto-fetch or manual fetch modes
- Loading, error, and data states
- Refresh capability

**usePortfolio (`src/hooks/usePortfolio.js`)**
- Enhanced portfolio context hook
- Automatic P&L calculations
- Holdings with current price data
- Portfolio value calculations

### 3. Components

**StockSearch (`src/components/stock/StockSearch.jsx`)**
- Live stock search
- Search results with company info
- Quick search buttons (AAPL, MSFT, GOOGL, TSLA)
- Opens buy modal on stock selection

**BuyStockModal (`src/components/stock/BuyStockModal.jsx`)**
- Real-time price fetching
- Quantity selection with max calculator
- Cost breakdown
- Transaction validation
- Success confirmation

**Portfolio (`src/components/portfolio/Portfolio.jsx`)**
- Refresh prices button
- Current vs purchase price display
- Real-time P&L calculations
- Stale data indicators
- Batch price refresh

### 4. Features

✅ **Stock Search**
- Search by symbol or company name
- Filter to US equities only
- Top 10 results displayed
- Debounced for performance

✅ **Real-time Pricing**
- Live stock quotes from Alpha Vantage
- Price change and percentage display
- 5-minute caching to minimize API calls
- Stale data warnings

✅ **Buy Stocks**
- Fetch current price on modal open
- Calculate max affordable shares
- Validate sufficient funds
- Complete transaction with real prices

✅ **Portfolio Tracking**
- Display current prices
- Calculate profit/loss in real-time
- Refresh prices on demand
- Cache indicators

## API Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Get your free API key from: https://www.alphavantage.co/support/#api-key
VITE_ALPHA_VANTAGE_KEY=your_api_key_here

# Optional backup API
VITE_FINNHUB_KEY=your_finnhub_key_here

# Cache duration (milliseconds)
VITE_CACHE_DURATION=300000
```

### Getting API Keys

**Alpha Vantage (Primary - Required)**
1. Visit: https://www.alphavantage.co/support/#api-key
2. Enter your email
3. Get instant API key (free tier: 25 requests/day, 5 requests/minute)
4. Add to `.env` file

**Finnhub (Optional Backup)**
1. Visit: https://finnhub.io/register
2. Sign up for free account
3. Get API key from dashboard
4. Add to `.env` file (optional)

### Using Demo Mode

For testing without an API key:
- The `.env` file includes `VITE_ALPHA_VANTAGE_KEY=demo`
- Alpha Vantage provides limited demo data for IBM stock
- Replace with your actual key for full functionality

## How It Works

### 1. Stock Search Flow

```
User types query → Debounce 500ms → API call → Filter results → Display
                                        ↓
                                   Cache results
```

### 2. Buy Stock Flow

```
Select stock → Fetch current price → User enters quantity → Validate
                      ↓                                         ↓
                  Cache price                              Buy if valid
                                                               ↓
                                                    Update portfolio & cache
```

### 3. Price Refresh Flow

```
Click refresh → Fetch all holdings → 12s delay between calls → Update cache
                       ↓
              (Due to rate limits: 5 calls/min)
```

## API Rate Limits

### Alpha Vantage Free Tier
- **25 requests per day**
- **5 requests per minute**
- Strategy: Aggressive caching (5 min), batch delays (12s between calls)

### Best Practices Implemented

1. **Caching**
   - 5-minute cache for all prices
   - Stored in localStorage
   - Memory cache for session

2. **Rate Limiting**
   - 12-second delay between batch requests
   - Only fetch when necessary
   - Use cached data when available

3. **Error Handling**
   - Fallback to cached data on API errors
   - Clear error messages to users
   - Retry functionality

4. **User Experience**
   - Loading indicators
   - Stale data warnings
   - Estimated refresh times

## Testing the Integration

### 1. Test Search

```bash
npm run dev
```

1. Go to "Search Stocks"
2. Type "AAPL" or "Apple"
3. See search results
4. Click on a result

### 2. Test Buy Stock

1. Search for a stock
2. Click "View Details"
3. See real-time price
4. Enter quantity
5. See cost calculations
6. Click "Buy"
7. See success message

### 3. Test Portfolio

1. Go to "Portfolio"
2. See your holdings with current prices
3. Click "Refresh Prices"
4. Wait for prices to update (may take time for multiple stocks)
5. See updated P&L

### 4. Test Error Handling

1. Remove API key from `.env` (or use invalid key)
2. Try to search - should show error
3. Try to refresh prices - should fall back to cached data

## Troubleshooting

### "Failed to search stocks"
- **Cause**: No API key or invalid key
- **Fix**: Add valid API key to `.env` file
- **Fix**: Check internet connection

### "Using cached price data"
- **Cause**: API rate limit reached or error
- **Fix**: Wait a few minutes and refresh
- **Info**: Cached data is still usable for simulation

### "API limit reached"
- **Cause**: Exceeded 25 requests/day or 5/minute
- **Fix**: Wait until next day/minute
- **Fix**: Use Finnhub as backup (implement fallback)

### Search returns no results
- **Cause**: Search query too specific or non-US stock
- **Fix**: Try broader search terms
- **Fix**: Try stock symbol instead of company name

## Limitations

### Free Tier Constraints

1. **Limited Requests**
   - 25/day means ~2-3 portfolio refreshes max
   - Search carefully to conserve requests

2. **No Real-time Data**
   - Data is "real-time" but may be delayed 15 minutes
   - Good enough for educational purposes

3. **No Batch Endpoint**
   - Must fetch stocks one by one
   - Refreshing 5 holdings takes ~1 minute

### Recommended Usage

- Search: Use quick buttons (AAPL, MSFT, etc.) to save API calls
- Buy: Price fetched automatically, valid for transaction
- Refresh: Only refresh portfolio when necessary
- Cache: Let 5-minute cache work - don't refresh too often

## Future Enhancements

### Phase 2
- [ ] Finnhub API fallback implementation
- [ ] WebSocket for real-time updates
- [ ] Historical price charts
- [ ] More stock information (market cap, PE ratio, etc.)

### Phase 3
- [ ] Price alerts
- [ ] Watchlist with auto-refresh
- [ ] Multiple API provider support
- [ ] Premium API tier support

## Files Created/Modified

### New Files
- `src/hooks/useStockSearch.js` - Stock search hook
- `src/hooks/useStockPrice.js` - Price fetching hook
- `src/hooks/usePortfolio.js` - Enhanced portfolio hook
- `src/components/stock/BuyStockModal.jsx` - Buy stock dialog
- `.env` - Environment variables (not committed)

### Modified Files
- `src/services/api/stockApi.js` - Implemented all methods
- `src/services/api/alphaVantage.js` - Already complete
- `src/components/stock/StockSearch.jsx` - Added API integration
- `src/components/portfolio/Portfolio.jsx` - Added price refresh
- `.env.example` - Updated with demo key

## Summary

✅ **Stock API Integration Complete!**

The app now has:
- ✅ Live stock search
- ✅ Real-time pricing
- ✅ Buy stocks with current prices
- ✅ Portfolio with live P&L
- ✅ Price refresh functionality
- ✅ Caching & rate limit handling
- ✅ Error handling & fallbacks

**Ready to use!** Just add your Alpha Vantage API key to `.env` and start trading (virtually)!

---

**Note**: This is an educational simulation. All transactions use virtual money. Stock prices are real but may be delayed.
