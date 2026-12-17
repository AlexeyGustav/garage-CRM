// Мок-данные для stores/expenses.js
// mockFees — фактические платежи по членским взносам (создаются вручную, периодичность любая).
// mockMembershipTargets — годовая сумма взносов по гаражу (история по годам).

export const mockFees = [
  {
    id: '1',
    garageId: '1',
    cooperative: 'ГК Кипарис',
    amount: 3600,
    date: '2026-01-15',
    note: 'За 2026 год',
    status: 'paid',
    paidAt: '2026-01-15',
  },
  {
    id: '2',
    garageId: '2',
    cooperative: 'ГК Кипарис',
    amount: 3600,
    date: '2026-02-10',
    note: 'За 2026 год',
    status: 'paid',
    paidAt: '2026-02-10',
  },
  {
    id: '3',
    garageId: '1',
    cooperative: 'ГК Кипарис',
    amount: 1800,
    date: '2026-12-10',
    note: 'Остаток за 2026 год',
    status: 'pending',
    paidAt: null,
  },
];

export const mockMembershipTargets = [
  {
    id: '1',
    garageId: '1',
    year: 2026,
    annualAmount: 7200,
    createdAt: '2026-01-01',
  },
  {
    id: '2',
    garageId: '2',
    year: 2026,
    annualAmount: 7200,
    createdAt: '2026-01-01',
  },
];
