import { CategoryType } from "@prisma/client";

export const DEFAULT_CATEGORY_DEFINITIONS = [
  { name: "Alimentação", slug: "alimentacao", type: CategoryType.EXPENSE, color: "#F97316", icon: "UtensilsCrossed" },
  { name: "Moradia", slug: "moradia", type: CategoryType.EXPENSE, color: "#0EA5E9", icon: "House" },
  { name: "Transporte", slug: "transporte", type: CategoryType.EXPENSE, color: "#22C55E", icon: "CarFront" },
  { name: "Saúde", slug: "saude", type: CategoryType.EXPENSE, color: "#EF4444", icon: "HeartPulse" },
  { name: "Educação", slug: "educacao", type: CategoryType.EXPENSE, color: "#8B5CF6", icon: "GraduationCap" },
  { name: "Lazer", slug: "lazer", type: CategoryType.EXPENSE, color: "#EC4899", icon: "Sparkles" },
  { name: "Compras", slug: "compras", type: CategoryType.EXPENSE, color: "#6366F1", icon: "ShoppingBag" },
  { name: "Assinaturas", slug: "assinaturas", type: CategoryType.EXPENSE, color: "#14B8A6", icon: "ReceiptText" },
  { name: "Investimentos", slug: "investimentos", type: CategoryType.INCOME, color: "#10B981", icon: "TrendingUp" },
  { name: "Contas", slug: "contas", type: CategoryType.EXPENSE, color: "#F59E0B", icon: "FileText" },
  { name: "Outros", slug: "outros", type: CategoryType.BOTH, color: "#64748B", icon: "Circle" },
  { name: "Salário", slug: "salario", type: CategoryType.INCOME, color: "#16A34A", icon: "BadgeDollarSign" },
  { name: "Freelance", slug: "freelance", type: CategoryType.INCOME, color: "#3B82F6", icon: "BriefcaseBusiness" },
] as const;
