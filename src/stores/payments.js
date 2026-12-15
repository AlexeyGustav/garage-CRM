import { mockPaymentTemplates, mockPayments } from '@/mockData/payments';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const usePaymentsStore = defineStore('payments', () => {
  const payments = ref([]);
  const templates = ref([]);

  const isLoading = ref(false);

  // мок Данные
  function fetchPayments() {
    isLoading.value = true;
    setTimeout(() => {
      try {
        payments.value = mockPayments;
        templates.value = mockPaymentTemplates;
      } finally {
        isLoading.value = false;
      }
    }, 500);
  }

  // Генерация платежей за месяц: по активным шаблонам, без дублей
  function generateForPeriod(period) {
    const activeTemplates = templates.value.filter((t) => t.isActive);
    let created = 0;

    activeTemplates.forEach((template) => {
      // Платёж из этого шаблона за этот период уже есть?
      const exists = payments.value.some(
        (p) => p.templateId === template.id && p.period === period,
      );

      if (!exists) {
        payments.value.push({
          id: `${Date.now()}-${template.id}`,
          templateId: template.id,
          garageId: template.garageId,
          tenantId: template.tenantId,
          amount: template.amount,
          period,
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
    templates,
    isLoading,
    fetchPayments,
    generateForPeriod,
    markPaid,
  };
});
