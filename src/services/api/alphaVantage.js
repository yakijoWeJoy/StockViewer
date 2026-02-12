import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from './apiConfig';

export class AlphaVantageApi {
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.ALPHA_VANTAGE.BASE_URL,
      timeout: API_CONFIG.ALPHA_VANTAGE.TIMEOUT
    });
  }

  async getQuote(symbol) {
    try {
      const response = await this.client.get('', {
        params: {
          function: API_ENDPOINTS.ALPHA_VANTAGE.QUOTE,
          symbol: symbol,
          apikey: API_CONFIG.ALPHA_VANTAGE.API_KEY
        }
      });

      const quote = response.data['Global Quote'];

      if (!quote || Object.keys(quote).length === 0) {
        throw new Error('Stock not found');
      }

      return {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
        lastUpdated: Date.now()
      };
    } catch (error) {
      console.error('Alpha Vantage API error:', error);
      throw error;
    }
  }

  async searchSymbol(query) {
    try {
      const response = await this.client.get('', {
        params: {
          function: API_ENDPOINTS.ALPHA_VANTAGE.SEARCH,
          keywords: query,
          apikey: API_CONFIG.ALPHA_VANTAGE.API_KEY
        }
      });

      const matches = response.data.bestMatches || [];

      return matches.map(match => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        type: match['3. type'],
        region: match['4. region'],
        currency: match['8. currency']
      }));
    } catch (error) {
      console.error('Alpha Vantage search error:', error);
      throw error;
    }
  }
}
