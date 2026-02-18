import { z } from 'zod';
import { 
  insertUserSchema, 
  createBillSchema, 
  createPurchaseSchema,
  users, 
  bills, 
  billItems, 
  purchases,
  purchaseItems 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  })
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect | null>(),
      },
    },
  },
  bills: {
    list: {
      method: 'GET' as const,
      path: '/api/bills' as const,
      input: z.object({
        billNo: z.string().optional(),
        companyName: z.string().optional(),
        from: z.string().optional(),
        to: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof bills.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/bills/:id' as const,
      responses: {
        200: z.custom<typeof bills.$inferSelect & { items: typeof billItems.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bills' as const,
      input: createBillSchema,
      responses: {
        201: z.custom<typeof bills.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  sales: {
    list: {
      method: 'GET' as const,
      path: '/api/sales' as const,
      input: z.object({
        billNo: z.string().optional(),
        companyName: z.string().optional(),
        from: z.string().optional(),
        to: z.string().optional(),
        colour: z.string().optional(),
        count: z.string().optional(),
        weightMin: z.coerce.number().optional(),
        weightMax: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof bills.$inferSelect & { items: typeof billItems.$inferSelect[] }>(),),
      },
    }
  },
  purchases: {
    list: {
      method: 'GET' as const,
      path: '/api/purchases' as const,
      input: z.object({
        from: z.string().optional(),
        to: z.string().optional(),
        colour: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof purchases.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/purchases/:id' as const,
      responses: {
        200: z.custom<typeof purchases.$inferSelect & { items: typeof purchaseItems.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/purchases' as const,
      input: createPurchaseSchema,
      responses: {
        201: z.custom<typeof purchases.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  meta: {
    frequentColours: {
      method: 'GET' as const,
      path: '/api/meta/frequent-colours' as const,
      input: z.object({
        limit: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.string()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
