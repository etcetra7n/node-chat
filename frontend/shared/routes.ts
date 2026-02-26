import { z } from "zod";
import { insertInterestSchema, interests } from "./schema";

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
};

export const api = {
  // Auth status
  me: {
    method: "GET" as const,
    path: "/api/me",
    responses: {
      200: z.object({
        id: z.string(),
        username: z.string().nullable(),
        email: z.string().nullable(),
        profileImageUrl: z.string().nullable(),
      }).nullable(), // Null if not logged in
    },
  },
  
  // Interests CRUD
  interests: {
    list: {
      method: "GET" as const,
      path: "/api/interests",
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof interests.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/interests",
      input: insertInterestSchema,
      responses: {
        201: z.custom<typeof interests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // User Interests
  userInterests: {
    list: {
      method: "GET" as const,
      path: "/api/user/interests",
      responses: {
        200: z.array(z.custom<typeof interests.$inferSelect>()), // Returns full interest objects
      },
    },
    add: {
      method: "POST" as const,
      path: "/api/user/interests",
      input: z.object({ interestId: z.number() }),
      responses: {
        201: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    remove: {
      method: "DELETE" as const,
      path: "/api/user/interests/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Graph Data Endpoints
  graphs: {
    people: {
      method: "GET" as const,
      path: "/api/graphs/people",
      responses: {
        200: z.object({
          nodes: z.array(z.object({
            id: z.string(),
            name: z.string(),
            img: z.string().optional(),
            val: z.number().optional(),
            group: z.number().optional()
          })),
          links: z.array(z.object({
            source: z.string(),
            target: z.string(),
            value: z.number().optional()
          }))
        }),
      },
    },
    interests: {
      method: "GET" as const,
      path: "/api/graphs/interests",
      responses: {
        200: z.object({
           nodes: z.array(z.object({
            id: z.number(),
            name: z.string(),
            val: z.number().optional(),
            group: z.number().optional()
          })),
          links: z.array(z.object({
            source: z.number(),
            target: z.number(),
            value: z.number().optional()
          }))
        }),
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
