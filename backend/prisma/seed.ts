import { PrismaClient, TransactionType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@fintech.dev';
const DEMO_PASSWORD = 'Demo@1234';

const CATEGORIES = [
  { name: 'Alimentação', description: 'Refeições e mercado' },
  { name: 'Transporte', description: 'Combustível, apps e passagens' },
  { name: 'Fornecedor', description: 'Pagamentos a fornecedores' },
  { name: 'Receita de Cliente', description: 'Recebimentos de clientes' },
  { name: 'Reembolso', description: 'Reembolsos de despesas' },
] as const;

type CategoryName = (typeof CATEGORIES)[number]['name'];

interface SeedTransaction {
  description: string;
  amount: string;
  type: TransactionType;
  category: CategoryName;
  monthOffset: number;
  day: number;
}

const TRANSACTIONS: SeedTransaction[] = [
  {
    description: 'Contrato mensal - Cliente Alfa',
    amount: '12000.00',
    type: 'INCOME',
    category: 'Receita de Cliente',
    monthOffset: 0,
    day: 5,
  },
  {
    description: 'Projeto pontual - Cliente Beta',
    amount: '4500.00',
    type: 'INCOME',
    category: 'Receita de Cliente',
    monthOffset: 0,
    day: 12,
  },
  {
    description: 'Reembolso de viagem',
    amount: '380.40',
    type: 'INCOME',
    category: 'Reembolso',
    monthOffset: 0,
    day: 8,
  },
  {
    description: 'Licenças de software',
    amount: '2300.00',
    type: 'EXPENSE',
    category: 'Fornecedor',
    monthOffset: 0,
    day: 3,
  },
  {
    description: 'Almoço com cliente',
    amount: '186.90',
    type: 'EXPENSE',
    category: 'Alimentação',
    monthOffset: 0,
    day: 6,
  },
  {
    description: 'Corridas por aplicativo',
    amount: '142.35',
    type: 'EXPENSE',
    category: 'Transporte',
    monthOffset: 0,
    day: 9,
  },
  {
    description: 'Mercado do escritório',
    amount: '410.00',
    type: 'EXPENSE',
    category: 'Alimentação',
    monthOffset: 0,
    day: 1,
  },
  {
    description: 'Contrato mensal - Cliente Alfa',
    amount: '12000.00',
    type: 'INCOME',
    category: 'Receita de Cliente',
    monthOffset: -1,
    day: 5,
  },
  {
    description: 'Hospedagem cloud',
    amount: '1850.75',
    type: 'EXPENSE',
    category: 'Fornecedor',
    monthOffset: -1,
    day: 10,
  },
  {
    description: 'Passagens aéreas',
    amount: '1290.00',
    type: 'EXPENSE',
    category: 'Transporte',
    monthOffset: -1,
    day: 14,
  },
  {
    description: 'Coffee break evento',
    amount: '620.00',
    type: 'EXPENSE',
    category: 'Alimentação',
    monthOffset: -1,
    day: 18,
  },
  {
    description: 'Reembolso de combustível',
    amount: '210.00',
    type: 'INCOME',
    category: 'Reembolso',
    monthOffset: -1,
    day: 20,
  },
  {
    description: 'Consultoria - Cliente Gama',
    amount: '7800.00',
    type: 'INCOME',
    category: 'Receita de Cliente',
    monthOffset: -1,
    day: 22,
  },
  {
    description: 'Manutenção de equipamentos',
    amount: '980.00',
    type: 'EXPENSE',
    category: 'Fornecedor',
    monthOffset: -1,
    day: 25,
  },
  {
    description: 'Contrato mensal - Cliente Alfa',
    amount: '12000.00',
    type: 'INCOME',
    category: 'Receita de Cliente',
    monthOffset: -2,
    day: 5,
  },
  {
    description: 'Material de escritório',
    amount: '540.20',
    type: 'EXPENSE',
    category: 'Fornecedor',
    monthOffset: -2,
    day: 7,
  },
  {
    description: 'Combustível frota',
    amount: '890.60',
    type: 'EXPENSE',
    category: 'Transporte',
    monthOffset: -2,
    day: 11,
  },
  {
    description: 'Refeições da equipe',
    amount: '730.00',
    type: 'EXPENSE',
    category: 'Alimentação',
    monthOffset: -2,
    day: 15,
  },
  {
    description: 'Estacionamento',
    amount: '96.00',
    type: 'EXPENSE',
    category: 'Transporte',
    monthOffset: -2,
    day: 19,
  },
  {
    description: 'Reembolso de hospedagem',
    amount: '450.00',
    type: 'INCOME',
    category: 'Reembolso',
    monthOffset: -2,
    day: 23,
  },
];

/** Date relative to the current month; current-month dates never land in the future. */
function dateFor(monthOffset: number, day: number): Date {
  const now = new Date();
  const safeDay = monthOffset === 0 ? Math.min(day, now.getUTCDate()) : day;
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthOffset, safeDay),
  );
}

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      name: 'Demo User',
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
    },
  });

  if ((await prisma.category.count({ where: { userId: user.id } })) > 0) {
    console.log('Seed already applied, skipping.');
    return;
  }

  const categoryIds = new Map<CategoryName, string>();
  for (const category of CATEGORIES) {
    const created = await prisma.category.create({
      data: { ...category, userId: user.id },
    });
    categoryIds.set(category.name, created.id);
  }

  await prisma.transaction.createMany({
    data: TRANSACTIONS.map(
      ({ category, monthOffset, day, ...transaction }) => ({
        ...transaction,
        date: dateFor(monthOffset, day),
        categoryId: categoryIds.get(category)!,
        userId: user.id,
      }),
    ),
  });

  console.log(`Seeded ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
