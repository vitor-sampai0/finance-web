import { z } from "zod";

const moneyValue = z.coerce.number().finite().nonnegative();

export const registerSchema = z.object({
  name: z.string().min(2, "Informe seu nome"),
  email: z.string().email("Informe um e-mail válido"),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe sua senha"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Informe um e-mail válido"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token inválido"),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Informe o nome da categoria"),
  type: z.enum(["INCOME", "EXPENSE", "BOTH"]),
  color: z.string().default("#2F80ED"),
  icon: z.string().default("Circle"),
});

export const incomeSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().min(2, "Informe uma descrição"),
  amount: moneyValue.refine((value) => value > 0, "Informe um valor maior que zero"),
  receivedAt: z.string().min(1, "Informe a data"),
  paymentMethod: z.enum(["CASH", "PIX", "DEBIT_CARD", "CREDIT_CARD", "BANK_TRANSFER", "BOLETO", "OTHER"]),
  isRecurring: z.coerce.boolean().default(false),
});

export const expenseSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().min(2, "Informe uma descrição"),
  amount: moneyValue.refine((value) => value > 0, "Informe um valor maior que zero"),
  spentAt: z.string().min(1, "Informe a data"),
  paymentMethod: z.enum(["CASH", "PIX", "DEBIT_CARD", "CREDIT_CARD", "BANK_TRANSFER", "BOLETO", "OTHER"]),
  isFixed: z.coerce.boolean().default(false),
});

export const goalSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Informe o nome da meta"),
  targetAmount: moneyValue.refine((value) => value > 0, "Informe um valor meta maior que zero"),
  currentAmount: moneyValue.default(0),
  deadline: z.string().min(1).nullable().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED"]).default("ACTIVE"),
});

export const budgetSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1, "Selecione uma categoria"),
  monthlyLimit: moneyValue.refine((value) => value > 0, "Informe um limite maior que zero"),
  warningThreshold: z.coerce.number().int().min(1).max(100).default(80),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Informe um nome"),
  email: z.string().email("Informe um e-mail válido"),
  avatarUrl: z.string().url().nullable().optional(),
  theme: z.enum(["light", "dark", "system"]).default("system"),
  currency: z.string().min(3).max(3).default("BRL"),
  language: z.string().default("pt-BR"),
});

export const onboardingSchema = z.object({
  monthlyIncome: moneyValue.refine((value) => value >= 0),
  hasOtherIncome: z.coerce.boolean().default(false),
  otherIncomeAverage: moneyValue.default(0),
  fixedExpenses: z.object({
    rent: moneyValue.default(0),
    water: moneyValue.default(0),
    electricity: moneyValue.default(0),
    internet: moneyValue.default(0),
    phone: moneyValue.default(0),
    food: moneyValue.default(0),
    transport: moneyValue.default(0),
    education: moneyValue.default(0),
    health: moneyValue.default(0),
    subscriptions: moneyValue.default(0),
    others: moneyValue.default(0),
  }),
  variableExpenses: z.object({
    leisure: moneyValue.default(0),
    purchases: moneyValue.default(0),
    restaurants: moneyValue.default(0),
    travel: moneyValue.default(0),
    games: moneyValue.default(0),
    others: moneyValue.default(0),
  }),
  objectives: z.object({
    savePerMonth: moneyValue.default(0),
    debtAmount: moneyValue.default(0),
    goalName: z.string().default(""),
    goalTarget: moneyValue.default(0),
    goalMonths: z.coerce.number().int().min(1).default(12),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type IncomeInput = z.infer<typeof incomeSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type GoalInput = z.infer<typeof goalSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
