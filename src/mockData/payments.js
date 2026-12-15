// Мок-данные для stores/payments.js
// Два набора: шаблоны платежей (создаются один раз, привязка арендатор↔гараж)
// и ежемесячные платежи (создаются генерацией за период).

export const mockPaymentTemplates = [
  // Арендатор из mockData/tenants.js (id '1', garageId '1'), аренда 15000
  {
    id: '1',
    garageId: '1',
    tenantId: '1',
    amount: 15000,
    description: 'Аренда гаража №12',
    isActive: true,
  },
  // Арендатор id '2', garageId '2', аренда 12000
  {
    id: '2',
    garageId: '2',
    tenantId: '2',
    amount: 12000,
    description: 'Аренда гаража №5',
    isActive: true,
  },
];

export const mockPayments = [
  {
    id: '1',
    templateId: '1',
    garageId: '1',
    tenantId: '1',
    amount: 15000,
    period: '2026-10',
    status: 'paid',
    paidAt: '2026-10-04',
  },
  {
    id: '2',
    templateId: '2',
    garageId: '2',
    tenantId: '2',
    amount: 12000,
    period: '2026-10',
    status: 'paid',
    paidAt: '2026-10-11',
  },
  {
    id: '3',
    templateId: '1',
    garageId: '1',
    tenantId: '1',
    amount: 15000,
    period: '2026-11',
    status: 'pending',
    paidAt: null,
  },
  {
    id: '4',
    templateId: '2',
    garageId: '2',
    tenantId: '2',
    amount: 12000,
    period: '2026-11',
    status: 'pending',
    paidAt: null,
  },
];
