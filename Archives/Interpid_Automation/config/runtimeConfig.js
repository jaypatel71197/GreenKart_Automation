import { URLS } from '../constants/urlConstants.js';

const DEFAULT_TIMEOUT_MS = Number(process.env.E2E_TIMEOUT) || 500000;

export default {
  baseURL: process.env.BASE_URL || URLS.BASE,
  timeout: DEFAULT_TIMEOUT_MS,
};
