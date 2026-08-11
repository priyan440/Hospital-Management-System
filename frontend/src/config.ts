const isDev = import.meta.env.DEV;
const viteApiUrl = import.meta.env.VITE_API_URL;
const origin = isDev ? 'http://localhost:8085' : (viteApiUrl || window.location.origin);

export const API_BASE_URL = `${origin}/api`;
export const REPORT_BASE_URL = `${origin}/api/public/reports`;
