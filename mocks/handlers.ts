import { http, HttpResponse, delay } from 'msw';

import type { ApiErrorBody, AuthSession } from '@/features/login/types';

const MOCK_USERS = [
  {
    id: 'usr-1',
    name: 'أحمد علي',
    role: 'admin' as const,
    phone: '01000000000',
    password: 'demo1234',
    schoolId: 'sch-1',
    isOnboarded: true,
  },
  {
    id: 'usr-2',
    name: 'منى سامي',
    role: 'supervisor' as const,
    phone: '01111111111',
    password: 'demo1234',
    schoolId: 'sch-1',
    isOnboarded: false,
  },
];

const VALID_RESET_CODE = '123456';

function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors: Record<string, string> = {}
) {
  const body: ApiErrorBody = { error: { code, message, fieldErrors } };
  return HttpResponse.json(body, { status });
}

function toSession(user: (typeof MOCK_USERS)[number]): AuthSession {
  return {
    token: `mock-token-${user.id}`,
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      schoolId: user.schoolId,
      isOnboarded: user.isOnboarded,
    },
  };
}

export const handlers = [
  http.get('/api/health', () => HttpResponse.json({ status: 'ok' })),

  http.post('/api/auth/login', async ({ request }) => {
    await delay(500);
    const { phone, password } = (await request.json()) as {
      phone: string;
      password: string;
    };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user || user.password !== password) {
      return errorResponse(
        401,
        'INVALID_CREDENTIALS',
        'Phone number or password is incorrect'
      );
    }
    return HttpResponse.json({ data: toSession(user) });
  }),

  http.post('/api/auth/signup', async ({ request }) => {
    await delay(500);
    const body = (await request.json()) as {
      phone: string;
      password: string;
      confirmPassword: string;
    };
    if (MOCK_USERS.some((candidate) => candidate.phone === body.phone)) {
      return errorResponse(409, 'PHONE_EXISTS', 'This phone number is already registered', {
        phone: 'This phone number is already registered',
      });
    }
    const created = {
      id: `usr-${MOCK_USERS.length + 1}`,
      name: 'حساب جديد',
      role: 'admin' as const,
      phone: body.phone,
      password: body.password,
      schoolId: 'sch-1',
      isOnboarded: false,
    };
    MOCK_USERS.push(created);
    return HttpResponse.json({ data: toSession(created) }, { status: 201 });
  }),

  http.post('/api/auth/forgot-password', async ({ request }) => {
    await delay(500);
    const { phone } = (await request.json()) as { phone: string };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user) {
      return errorResponse(404, 'PHONE_NOT_FOUND', 'No account is registered with this phone number', {
        phone: 'No account is registered with this phone number',
      });
    }
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.post('/api/auth/verify-code', async ({ request }) => {
    await delay(500);
    const { phone, code } = (await request.json()) as { phone: string; code: string };
    if (code !== VALID_RESET_CODE) {
      return errorResponse(400, 'INVALID_CODE', 'The verification code is incorrect');
    }
    return HttpResponse.json({
      data: { resetToken: `reset-${phone}`, expiresIn: 300 },
    });
  }),

  http.post('/api/auth/reset-password', async ({ request }) => {
    await delay(500);
    const { phone, newPassword } = (await request.json()) as {
      phone: string;
      newPassword: string;
    };
    const user = MOCK_USERS.find((candidate) => candidate.phone === phone);
    if (!user) {
      return errorResponse(404, 'PHONE_NOT_FOUND', 'No account is registered with this phone number');
    }
    user.password = newPassword;
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.get('/api/auth/session', async () => {
    await delay(200);
    return HttpResponse.json({ data: null });
  }),

  http.post('/api/auth/logout', async () => {
    await delay(200);
    return HttpResponse.json({ data: { ok: true } });
  }),

  http.post('/api/auth/school-onboarding', async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as { buildings?: unknown[] };
    if (!body.buildings || body.buildings.length === 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'At least one building is required', {
        buildings: 'At least one building is required',
      });
    }
    return HttpResponse.json({ data: { ok: true } });
  }),
];
