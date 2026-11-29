import { z } from "zod";

export const CreateIncomeSchema = z.object({
  amount: z.number().int().positive(),
  category: z.string().trim().min(1).max(50),
  description: z.string().trim().max(200).optional(),
  date: z.coerce.date().optional(),
});

export const UpdateIncomeSchema = CreateIncomeSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required",
  },
);

export const ListIncomeQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional(),
  category: z.string().trim().min(1).max(50).optional(),
});
