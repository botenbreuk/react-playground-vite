import { create } from 'axios';

const api = create({
  baseURL: '/api',
  withXSRFToken: true,
  withCredentials: true
});

export { api };
