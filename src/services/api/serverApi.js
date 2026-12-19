import axios from 'axios';
import { API_CONFIG } from './apiConfig';

// Thin client for our Cloudflare Pages Functions (/api/quote, /api/search).
export class ServerStockApi {
  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT
    });
  }

  async getQuote(symbol) {
    const response = await this.client.get('/quote', { params: { symbol } });
    return { ...response.data, lastUpdated: response.data.lastUpdated || Date.now() };
  }

  async searchSymbol(query) {
    const response = await this.client.get('/search', { params: { q: query } });
    return Array.isArray(response.data) ? response.data : [];
  }
}

// Turn an axios error into a short code we can log and show.
export function apiErrorCode(error) {
  return error?.response?.data?.code || (error?.code === 'ECONNABORTED' ? 'TIMEOUT' : error?.response ? `HTTP_${error.response.status}` : 'NETWORK');
}
