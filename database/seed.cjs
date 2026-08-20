const { PrismaClient, CategoryType } = require("@prisma/client");

const prisma = new PrismaClient();

const defaultCategories = [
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
];

async function main() {
  const today = new Date();
  const user = await prisma.user.upsert({
    where: { email: "demo@finance.local" },
    update: {},
    create: {
      name: "Usuário Demo",
      email: "demo@finance.local",
      passwordHash: "$2a$10$9J4gqVJ5Xz5y0s6uXy6FJ.k3n9t4L4v9T2Gg0X0G6yM0cP4v1B6W3S",
      settings: {
        create: {
          onboardingCompleted: true,
          onboardingData: {
            monthlyIncome: 12000,
            hasOtherIncome: true,
            otherIncomeAverage: 1200,
            fixedExpenses: {
              rent: 2500,
              water: 90,
              electricity: 180,
              internet: 120,
              phone: 80,
              food: 1600,
              transport: 400,
              education: 300,
              health: 250,
              subscriptions: 140,
              others: 220,
            },
            variableExpenses: {
              leisure: 600,
              purchases: 700,
              restaurants: 500,
              travel: 350,
              games: 120,
              others: 160,
            },
            objectives: {
              savePerMonth: 1500,
              debtAmount: 3200,
              goalName: "Reserva de emergência",
              goalTarget: 20000,
              goalMonths: 12,
            },
          },
        },
      },
    },
  });

  await prisma.category.createMany({
    data: defaultCategories.map((category) => ({ ...category, userId: user.id, isDefault: true })),
    skipDuplicates: true,
  });

  const expenseCategory = await prisma.category.findFirst({ where: { userId: user.id, slug: "alimentacao" } });
  const salaryCategory = await prisma.category.findFirst({ where: { userId: user.id, slug: "salario" } });

  if (!expenseCategory || !salaryCategory) {
    throw new Error("Categories were not seeded correctly.");
  }

  const incomeCount = await prisma.income.count({ where: { userId: user.id } });
  const expenseCount = await prisma.expense.count({ where: { userId: user.id } });

  if (incomeCount === 0 && expenseCount === 0) {
    const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 12);

    await prisma.income.createMany({
      data: [
        {
          userId: user.id,
          categoryId: salaryCategory.id,
          description: "Salário mensal",
          amount: 12000,
          receivedAt: today,
          paymentMethod: "PIX",
          isRecurring: true,
        },
        {
          userId: user.id,
          categoryId: salaryCategory.id,
          description: "Freelance design",
          amount: 1200,
          receivedAt: previousMonth,
          paymentMethod: "BANK_TRANSFER",
          isRecurring: false,
        },
      ],
    });

    await prisma.expense.createMany({
      data: [
        {
          userId: user.id,
          categoryId: expenseCategory.id,
          description: "Supermercado",
          amount: 780,
          spentAt: today,
          paymentMethod: "DEBIT_CARD",
          isFixed: false,
        },
        {
          userId: user.id,
          categoryId: expenseCategory.id,
          description: "Plano de internet",
          amount: 120,
          spentAt: today,
          paymentMethod: "CREDIT_CARD",
          isFixed: true,
        },
      ],
    });
  }

  await prisma.financialGoal.createMany({
    data: [
      {
        userId: user.id,
        title: "Reserva de emergência",
        targetAmount: 20000,
        currentAmount: 6200,
        deadline: new Date(today.getFullYear(), today.getMonth() + 10, 1),
      },
    ],
    skipDuplicates: true,
  });

  await prisma.budget.createMany({
    data: [
      {
        userId: user.id,
        categoryId: expenseCategory.id,
        monthlyLimit: 1800,
        warningThreshold: 80,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed completed.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
