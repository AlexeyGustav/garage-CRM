import { mockPayments } from '@/mockData/payments';
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useTenantsStore } from './tenants';

export const usePaymentsStore = defineStore('payments', () => {
  const payments = ref([]);
  const tenantsStore = useTenantsStore();

  const isLoading = ref(false);

  // Выбранный месяц для экрана платежей
  const period = ref(new Date().toISOString().slice(0, 7));

  // Подпись месяца: '2026-12' -> 'Декабрь 2026'
  const periodLabel = computed(() => {
    const [year, month] = period.value.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    const monthName = date.toLocaleString('ru-RU', { month: 'long' });
    return monthName.charAt(0).toUpperCase() + monthName.slice(1) + ' ' + year;
  });

  // мок Данные
  function fetchPayments() {
    isLoading.value = true;
    try {
      payments.value = mockPayments;
    } finally {
      isLoading.value = false;
    }
  }

  // Генерация платежей за месяц: по активным арендаторам, без дублей
  function generateForPeriod(targetPeriod) {
    let created = 0;

    tenantsStore.activeTenants.forEach((tenant) => {
      const exists = payments.value.some(
        (p) => p.tenantId === tenant.id && p.period === targetPeriod,
      );

      if (!exists) {
        payments.value.push({
          id: `${Date.now()}-${tenant.id}`,
          garageId: tenant.garageId,
          tenantId: tenant.id,
          amount: tenant.rentAmount,
          period: targetPeriod,
          status: 'pending',
          paidAt: null,
        });
        created += 1;
      }
    });

    return created;
  }

  // экшен из «Ожидает» в «Оплачено».
  function markPaid(id) {
    const payment = payments.value.find((p) => p.id === id);

    if (!payment) return null;

    payment.status = 'paid';
    payment.paidAt = new Date().toISOString().slice(0, 10);
    return payment;
  }

  return {
    payments,
    isLoading,
    period,
    periodLabel,
    fetchPayments,
    generateForPeriod,
    markPaid,
  };
});
