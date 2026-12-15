<template>
  <div class="payments">
    <div class="payments-header">
      <h1 class="payments-title">Платежи</h1>

      <button class="btn btn--primary" type="button">Сформировать за месяц</button>
    </div>

    <!-- Фильтр по месяцу -->
    <div class="payments-filter">
      <button class="payments-filter__btn" type="button">←</button>
      <span class="payments-filter__month">{{ period }}</span>
      <button class="payments-filter__btn" type="button">→</button>
    </div>

    <!-- Сводка месяца -->
    <div class="payments-summary">
      <div class="payments-summary__card">
        <p class="payments-summary__label">Получено</p>
        <p class="payments-summary__value payment-amount">{{ formatPrice(totalPaid) }} ₽</p>
      </div>
      <div class="payments-summary__card">
        <p class="payments-summary__label">Ожидается</p>
        <p class="payments-summary__value payment-amount">{{ formatPrice(totalPending) }} ₽</p>
      </div>
      <div class="payments-summary__card">
        <p class="payments-summary__label">Начислений</p>
        <p class="payments-summary__value garage-number">{{ paymentsStore.payments.length }}</p>
      </div>
    </div>

    <!-- Список платежей -->
    <div class="payments-list">
      <div
        v-for="payment in paymentsStore.templates"
        :key="payment.id"
        class="payment-card"
        :class="payment.status === 'paid' ? 'payment-card--paid' : 'payment-card--pending'"
      >
        <div class="payment-card__left">
          <span class="payment-card__garage garage-number">Гараж № {{ payment.garageNum }}</span>
          <span class="payment-card__tenant">{{ payment.tenantName }}</span>
        </div>
        <div class="payment-card__right">
          <span class="payment-card__amount payment-amount"
            >{{ formatPrice(payment.amount) }} ₽</span
          >
          <!-- Оплачено — бейдж; Ожидает — кнопка действия -->
          <span
            v-if="payment.status === 'paid'"
            class="payment-card__status payment-card__status--paid"
            >Оплачено</span
          >
          <button
            v-else
            type="button"
            class="payment-card__status payment-card__status--pending payment-card__pay"
          >
            Ожидает
          </button>
        </div>
      </div>

      <!-- Пустое состояние: за выбранный месяц платежей нет -->
      <div v-if="paymentsStore.payments.length === 0" class="payments-empty">
        <p class="payments-empty__text">За этот месяц платежей нет</p>
        <p class="payments-empty__hint">Нажмите «Сформировать за месяц», чтобы создать их</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { usePaymentsStore } from '@/stores/payments.js';
import { computed, onMounted } from 'vue';
import { formatPrice } from '@/utils/format.js';

const paymentsStore = usePaymentsStore();

onMounted(() => {
  paymentsStore.fetchPayments();
});

// Получено
const totalPaid = computed(() =>
  paymentsStore.payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0),
);

// Ожидается
const totalPending = computed(() =>
  paymentsStore.payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0),
);

// const period = computed();

// TODO: generateForPeriod — кнопка «Сформировать за месяц»
// TODO: обработчики стрелок ← → — менять period и перезапрашивать/фильтровать платежи
</script>

<style scoped>
.payments {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.payments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.payments-title {
  margin: 0;
  font-size: 24px;
}

/* Фильтр */
.payments-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f9f9f7;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  padding: 10px 16px;
}

.payments-filter__month {
  font-size: 15px;
  font-weight: 600;
}

.payments-filter__btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #2d6a4f;
  padding: 4px 8px;
  border-radius: 6px;
}

.payments-filter__btn:hover {
  background: #e8f5e9;
}

/* Сводка */
.payments-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.payments-summary__card {
  background: #f9f9f7;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.payments-summary__label {
  margin: 0;
  font-size: 11px;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.payments-summary__value {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}

/* Список */
.payments-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Карточка */
.payment-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  background: #fff;
  gap: 12px;
}

.payment-card--paid {
  border-left: 4px solid #2d6a4f;
}

.payment-card--pending {
  border-left: 4px solid #e65100;
}

.payment-card__left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.payment-card__garage {
  font-size: 14px;
  font-weight: 600;
}

.payment-card__tenant {
  font-size: 12px;
  color: #888;
}

.payment-card__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.payment-card__amount {
  font-size: 15px;
  font-weight: 700;
}

.payment-card__status {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
}

.payment-card__status--paid {
  background: #d8f3dc;
  color: #2d6a4f;
}

.payment-card__status--pending {
  background: #fff3e0;
  color: #e65100;
}

/* «Ожидает» — это кнопка действия */
.payment-card__pay {
  border: none;
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.15s,
    color 0.15s;
}

.payment-card__pay:hover {
  background: #2d6a4f;
  color: #fff;
}

/* Пустое состояние */
.payments-empty {
  padding: 32px 16px;
  text-align: center;
  background: #f9f9f7;
  border: 1px dashed #e0e0e0;
  border-radius: 12px;
}

.payments-empty__text {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
}

.payments-empty__hint {
  margin: 0;
  font-size: 13px;
  color: #888;
}
</style>
