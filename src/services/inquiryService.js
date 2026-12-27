import { STORE_CONFIG } from '../config/store';
import { apiRequest } from './apiClient';

const INQUIRY_STORAGE_KEY = 'vpb_demo_inquiries';

/**
 * Contact & bulk book inquiry service.
 * Maps to Spring Boot endpoint:
 *   POST /api/inquiries
 */
export async function submitInquiry(payload) {
  if (!STORE_CONFIG.api.useMock) {
    return apiRequest('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  const record = {
    id: `INQ-${Date.now().toString().slice(-6)}`,
    submittedAt: new Date().toISOString(),
    status: 'SAVED_LOCALLY_DEMO',
    ...payload,
  };

  try {
    const existing = JSON.parse(localStorage.getItem(INQUIRY_STORAGE_KEY) || '[]');
    localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify([record, ...existing]));
  } catch {
    // ignore storage errors
  }

  return record;
}
