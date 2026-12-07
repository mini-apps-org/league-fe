export const BASE_ENDPOINT_PREFIX_V1 = '/api/v1';

export const ME_ENDPOINT = `${BASE_ENDPOINT_PREFIX_V1}/me`;

export const API_BASE: string = import.meta.env.VITE_API_URL ?? 'http://localhost:9200';
