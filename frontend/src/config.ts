const isDev = import.meta.env.DEV;
const origin = isDev ? 'http://localhost:8085' : window.location.origin;

export const API_BASE_URL = `${origin}/api`;
export const REPORT_BASE_URL = `${origin}/api/public/reports`;
