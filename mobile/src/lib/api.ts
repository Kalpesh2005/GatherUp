
import axios from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const extra = (Constants?.expoConfig?.extra || Constants?.manifest?.extra) as any;
console.log('🔧 Configured Backend URL:', process.env.EXPO_PUBLIC_BACKEND_URL);
let baseURL = process.env.EXPO_PUBLIC_BACKEND_URL || extra?.backendUrl || 'http://localhost:4000';

// Dynamic IP Detection for LAN Mode
try {
  const manifest: any = (Constants as any).manifest || (Constants as any).expoConfig || {};
  const debuggerHost = manifest?.debuggerHost || manifest?.hostUri || null;

  if (debuggerHost) {
    const isTunnel = debuggerHost.includes('exp.direct') || debuggerHost.includes('expo.dev');

    if (isTunnel) {
      console.log('🚇 Tunnel detected. NOTE: Backend must be HTTPS to work with Tunnel.');
    } else {
      // We are in LAN mode (or localhost), try to extract the IP
      const hostOnly = debuggerHost.split(':')[0];

      // If the configured URL is localhost, but we are running on a device (which has a different IP),
      // we MUST rewrite localhost to the computer's LAN IP.
      if (hostOnly && hostOnly !== 'localhost' && (baseURL.includes('localhost') || baseURL.includes('127.0.0.1'))) {
        const portMatch = baseURL.match(/:(\d+)\/?$/);
        const port = portMatch ? portMatch[1] : '4000';
        baseURL = `http://${hostOnly}:${port}`;
        console.log('✅ Auto-detected LAN IP. Rewrote backend URL to:', baseURL);
      }
    }
  }
} catch (e) {
  console.error('Error detecting LAN IP:', e);
}

console.log('🔗 Backend URL:', baseURL);

export const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

api.interceptors.request.use(
  async (config) => {
    // allow a runtime override stored in AsyncStorage (useful when testing on device)
    try {
      const override = await AsyncStorage.getItem('BACKEND_URL_OVERRIDE');
      if (override) {
        config.baseURL = override;
      }
    } catch (e) { }

    const token = await AsyncStorage.getItem('token');
    if (token) {
      const headers: Record<string, any> = { ...(config.headers as any) };
      headers.Authorization = `Bearer ${token}`;
      (config as any).headers = headers;
    }
    console.log('📤 API Request:', config.method?.toUpperCase(), config.baseURL + (config.url || ''));
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    const config = error.config || {};
    console.error('❌ API Error:', config.url, error.message);
    // If this was a network error (device couldn't reach host), attempt one retry
    // by rewriting baseURL to an alternate host derived from Expo manifest or extra.backendUrl.
    const isNetworkError = !error.response && (error.message === 'Network Error' || error.code === 'ECONNREFUSED' || error.message?.includes('Network'));
    if (isNetworkError && !config.__retry) {
      try {
        const manifest: any = (Constants as any)?.manifest || (Constants as any)?.expoConfig || {};
        const debuggerHost = manifest?.debuggerHost || manifest?.hostUri || null;
        let altBase = extra?.backendUrl || null;
        if (!altBase && debuggerHost) {
          const hostOnly = debuggerHost.split(':')[0];
          if (hostOnly && hostOnly !== 'localhost' && hostOnly !== '') {
            const portMatch = baseURL.match(/:(\d+)\/?$/);
            const port = portMatch ? portMatch[1] : '4000';
            altBase = `http://${hostOnly}:${port}`;
          }
        }
        if (altBase && altBase !== (api.defaults.baseURL || '')) {
          console.log('🔁 API retry: switching baseURL to', altBase);
          api.defaults.baseURL = altBase;
          config.baseURL = altBase;
          config.__retry = true;
          return api.request(config);
        }
      } catch (e) {
        console.error('Retry error', e);
      }
    }

    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    return Promise.reject(error);
  }
);

export type LoginPayload = { email: string; password: string };
export type RegisterPayload = { name: string; email: string; password: string; role?: 'admin' | 'organizer' | 'attendee' };

export const AuthAPI = {
  login: (data: LoginPayload) => api.post('/auth/login', data).then(r => r.data),
  register: (data: RegisterPayload) => api.post('/auth/register', data).then(r => r.data),
  requestPasswordReset: (email: string) => api.post('/auth/password-reset', { email }).then(r => r.data),
  resetPassword: (token: string, password: string) => api.post('/auth/password-reset/confirm', { token, password }).then(r => r.data),
  me: () => api.get('/users/me').then(r => r.data.user)
};

export const EventsAPI = {
  list: (params?: any) => api.get('/events', { params }).then(r => r.data.events as any[]),
  get: (id: string) => api.get(`/events/${id}`).then(r => r.data.event),
  create: (data: any) => api.post('/events', data).then(r => r.data.event),
  update: (id: string, data: any) => api.put(`/events/${id}`, data).then(r => r.data.event),
  remove: (id: string) => api.delete(`/events/${id}`).then(r => r.data),
  listTickets: (eventId: string) => api.get(`/events/${eventId}/tickets`).then(r => r.data.tickets as any[]),
};

export const PurchasesAPI = {
  purchase: (items: { ticketId: string; quantity: number }[]) => api.post('/purchases/purchase', { items }).then(r => r.data.purchase),
  my: () => api.get('/purchases/my').then(r => r.data.purchases),
  organizer: () => api.get('/purchases/organizer').then(r => r.data.purchases)
};

export const TicketsAPI = {
  create: (eventId: string, data: { name: string; description?: string; price: number; quantity: number }) =>
    api.post(`/events/${eventId}/tickets`, data).then(r => r.data.ticket),
};

export const AdminAPI = {
  stats: () => api.get('/admin/stats').then(r => r.data),
};

export const UsersAPI = {
  list: () => api.get('/users').then(r => r.data.users),
};

export const VendorsAPI = {
  list: () => api.get('/api/vendors').then(r => r.data.vendors),
  get: (id: string) => api.get(`/api/vendors/${id}`).then(r => r.data.vendor),
  create: (data: any) => api.post('/api/vendors', data).then(r => r.data.vendor),
  update: (id: string, data: any) => api.patch(`/api/vendors/${id}`, data).then(r => r.data.vendor),
  remove: (id: string) => api.delete(`/api/vendors/${id}`).then(r => r.data),
  getTasks: (vendorId: string) => api.get(`/api/vendors/${vendorId}/tasks`).then(r => r.data.tasks),
  assignTask: (vendorId: string, data: any) => api.post(`/api/vendors/${vendorId}/tasks`, data).then(r => r.data.task),
  updateTaskStatus: (taskId: string, status: string) => api.patch(`/api/vendors/tasks/${taskId}/status`, { status }).then(r => r.data.task),
  submitTaskCompletion: (taskId: string, data: { photos: string[]; notes: string }) => api.post(`/api/vendors/tasks/${taskId}/complete`, data).then(r => r.data.task),
  getPerformance: (vendorId: string) => api.get(`/api/vendors/${vendorId}/performance`).then(r => r.data.performance),
};

