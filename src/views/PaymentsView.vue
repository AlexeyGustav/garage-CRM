<template>
  <div class="payments">
    <div class="payments-header">
      <h1 class="payments-title">Платежи</h1>

      <button
        v-if="activeTab === 'income'"
        @click="paymentsStore.generateForPeriod(paymentsStore.period)"
        class="btn btn--primary"
        type="button"
      >
        Сформировать за месяц
      </button>
      <button v-else @click="showFeeForm = !showFeeForm" class="btn btn--primary" type="button">
        + Добавить взнос
      </button>
    </div>

    <!-- Вкладки -->
    <div class="payments-tabs">
      <button
        type="button"
        class="payments-tabs__btn"
        :class="{ 'payments-tabs__btn--active': activeTab === 'income' }"
        @click="activeTab = 'income'"
      >
        Доходы
      </button>
      <button
        type="button"
        class="payments-tabs__btn"
        :class="{ 'payments-tabs__btn--active': activeTab === 'expenses' }"
        @click="activeTab = 'expenses'"
      >
        Расходы
      </button>
    </div>

    <!-- ==================== ДОХОДЫ (аренда) ==================== -->
    <div v-show="activeTab === 'income'" class="payments-panel">
      <!-- Фильтр по месяцу -->
      <div class="payments-filter">
        <button @click="shiftMonth(-1)" class="payments-filter__btn" type="button">←</button>
        <span class="payments-filter__month">{{ paymentsStore.periodLabel }}</span>
        <button @click="shiftMonth(1)" class="payments-filter__btn" type="button">→</button>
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
          <p class="payments-summary__value garage-number">{{ filteredPayments.length }}</p>
        </div>
      </div>

      <!-- Список платежей -->
      <div class="payments-list">
        <div
          v-for="payment in filteredPayments"
          :key="payment.id"
          class="payment-card"
          :class="payment.status === 'paid' ? 'payment-card--paid' : 'payment-card--pending'"
        >
          <div class="payment-card__left">
            <span class="payment-card__garage garage-number"
              >Гараж № {{ storeGarages.getById(payment.garageId)?.num }}</span
            >
            <span class="payment-card__tenant">{{
              storeTenants.getById(payment.tenantId)?.name
            }}</span>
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
              @click="paymentsStore.markPaid(payment.id)"
              v-else
              type="button"
              class="payment-card__status payment-card__status--pending payment-card__pay"
            >
              Ожидает
            </button>
          </div>
        </div>

        <Loader v-if="paymentsStore.isLoading" :size="200" />
        <!-- За выбранный месяц платежей нет -->
        <div
          v-if="!paymentsStore.isLoading && filteredPayments.length === 0"
          class="payments-empty"
        >
          <p class="payments-empty__text">За этот месяц платежей нет</p>
          <p class="payments-empty__hint">Нажмите «Сформировать за месяц», чтобы создать их</p>
        </div>
      </div>
    </div>

    <!-- ==================== РАСХОДЫ (взносы + свет) ==================== -->
    <div v-show="activeTab === 'expenses'" class="payments-panel">
      <!-- Форма добавления взноса -->
      <form v-if="showFeeForm" class="expense-form" @submit.prevent="handleAddFee">
        <select v-model="feeForm.garageId" class="expense-form__input">
          <option value="" disabled>Выберите гараж</option>
          <option v-for="garage in storeGarages.garages" :key="garage.id" :value="garage.id">
            Гараж № {{ garage.num }} — {{ garage.address }}
          </option>
        </select>
        <input
          v-model="feeForm.cooperative"
          class="expense-form__input"
          type="text"
          placeholder="Кооператив (например, ГК Кипарис)"
        />
        <input
          v-model.number="feeForm.amount"
          class="expense-form__input payment-amount"
          type="number"
          min="0"
          step="0.01"
          placeholder="Сумма взноса ₽"
        />
        <input v-model="feeForm.date" class="expense-form__input rent-date" type="date" />
        <input
          v-model="feeForm.note"
          class="expense-form__input"
          type="text"
          placeholder="Примечание (за какой период)"
        />
        <div class="expense-form__actions">
          <button class="btn btn--primary" type="submit">Сохранить</button>
          <button class="btn btn--ghost" type="button" @click="showFeeForm = false">Отмена</button>
        </div>
      </form>

      <!-- Членские взносы -->
      <section class="expenses-section">
        <h2 class="expenses-section__title">Членские взносы</h2>
        <div v-if="fees.length" class="expenses-list">
          <div
            v-for="fee in fees"
            :key="fee.id"
            class="expense-card"
            :class="fee.status === 'paid' ? 'expense-card--paid' : 'expense-card--pending'"
          >
            <div class="expense-card__left">
              <span class="expense-card__title">{{ fee.cooperative }}</span>
              <span class="expense-card__meta">
                Гараж № {{ storeGarages.getById(fee.garageId)?.num }} · {{ fee.date }}
              </span>
              <span v-if="fee.note" class="expense-card__note">{{ fee.note }}</span>
            </div>
            <div class="expense-card__right">
              <span class="expense-card__amount payment-amount"
                >{{ formatPrice(fee.amount) }} ₽</span
              >
              <span
                v-if="fee.status === 'paid'"
                class="expense-card__status expense-card__status--paid"
                >Оплачено</span
              >
              <button
                v-else
                type="button"
                class="expense-card__status expense-card__status--pending expense-card__pay"
                @click="markFeePaid(fee.id)"
              >
                Ожидает
              </button>
            </div>
          </div>
        </div>
        <p v-else class="expenses-empty">Взносов пока нет</p>
      </section>

      <!-- Электроэнергия, которую платит собственник (влияет на доходность) -->
      <section class="expenses-section">
        <h2 class="expenses-section__title">Электроэнергия — платит собственник</h2>
        <div v-if="ownerElectricity.length" class="expenses-list">
          <div
            v-for="reading in ownerElectricity"
            :key="reading.id"
            class="expense-card"
            :class="reading.status === 'paid' ? 'expense-card--paid' : 'expense-card--pending'"
          >
            <div class="expense-card__left">
              <span class="expense-card__title garage-number">
                Гараж № {{ storeGarages.getById(reading.garageId)?.num }}
              </span>
              <span class="expense-card__meta">
                {{ reading.date }} · {{ reading.prevReading }} → {{ reading.newReading }} кВт·ч ({{
                  reading.kwhUsed
                }}
                кВт·ч)
              </span>
              <span class="expense-card__note">
                Тариф: {{ formatPrice(reading.rate) }} ₽/кВт·ч
              </span>
            </div>
            <div class="expense-card__right">
              <span class="expense-card__amount payment-amount"
                >{{ formatPrice(reading.amount) }} ₽</span
              >
              <span
                v-if="reading.status === 'paid'"
                class="expense-card__status expense-card__status--paid"
                >Оплачено</span
              >
              <button
                v-else
                type="button"
                class="expense-card__status expense-card__status--pending expense-card__pay"
                @click="markReadingPaid(reading.id)"
              >
                Ожидает
              </button>
            </div>
          </div>
        </div>
        <p v-else class="expenses-empty">Показаний с оплатой собственником пока нет</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { usePaymentsStore } from '@/stores/payments.js';
import { ref, computed, onMounted } from 'vue';
import { formatPrice } from '@/utils/format.js';
import { useGaragesStore } from '@/stores/garages.js';
import { useTenantsStore } from '@/stores/tenants';
import Loader from '@/components/Loader.vue';

const paymentsStore = usePaymentsStore();
const storeGarages = useGaragesStore();
const storeTenants = useTenantsStore();

onMounted(() => {
  paymentsStore.fetchPayments();
  storeGarages.fetchGarages();
  storeTenants.fetchTenants();
});

// Вкладка: 'income' — аренда (доход), 'expenses' — взносы и свет (расход)
const activeTab = ref('income');

// Фильтр периода, чтобы сделать по месяцам
const filteredPayments = computed(() =>
  paymentsStore.payments.filter((p) => p.period === paymentsStore.period),
);

// Получено
const totalPaid = computed(() =>
  filteredPayments.value.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0),
);

// Ожидается
const totalPending = computed(() =>
  filteredPayments.value
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0),
);

// Стрелки календаря вперёд и назад
function shiftMonth(delta) {
  const [year, month] = paymentsStore.period.split('-');
  const res = new Date(year, month - 1 + delta, 1);
  const newYear = res.getFullYear();
  const newMonth = String(res.getMonth() + 1).padStart(2, '0');

  paymentsStore.period = `${newYear}-${newMonth}`;
}

// ==================== РАСХОДЫ: ЗОНА ЛОГИКИ ====================
// Ожидается из сторов:
//   expensesStore.fetchExpenses(), expensesStore.fees, expensesStore.addFee(payload),
//   expensesStore.markFeePaid(id)
//   electricityStore.fetchElectricity(),
//   ownerElectricity = computed(() => electricityStore.readings.filter((r) => r.paidBy === 'owner'))
//   electricityStore.markPaid(id)

// ВРЕМЕННО: заглушки для вёрстки
const showFeeForm = ref(false);
const feeForm = ref({
  garageId: '',
  cooperative: '',
  amount: '',
  date: '',
  note: '',
});

const fees = ref([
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
    id: '3',
    garageId: '1',
    cooperative: 'ГК Кипарис',
    amount: 1800,
    date: '2026-12-10',
    note: 'Остаток за 2026 год',
    status: 'pending',
    paidAt: null,
  },
]);

const ownerElectricity = ref([
  {
    id: '4',
    garageId: '2',
    date: '2026-12-08',
    prevReading: 845,
    newReading: 880,
    kwhUsed: 35,
    rate: 5.8,
    amount: 203,
    status: 'pending',
  },
]);

function handleAddFee() {
  // TODO: expensesStore.addFee({ ...feeForm.value }), сброс feeForm, showFeeForm = false
}

function markFeePaid() {
  // TODO: expensesStore.markFeePaid(id)
}

function markReadingPaid() {
  // TODO: electricityStore.markPaid(id)
}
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

/* Кнопка в шапке одной ширины на обеих вкладках — шапка не дёргается */
.payments-header .btn {
  min-width: 200px;
  text-align: center;
  white-space: nowrap;
}

/* Панель вкладки: обе панели остаются в DOM (v-show), одинаковый ритм отступов */
.payments-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Вкладки */
.payments-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 6px;
}

.payments-tabs__btn {
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.payments-tabs__btn--active {
  background: var(--surface);
  color: var(--primary);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* Фильтр */
.payments-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--surface-muted);
  border: 1px solid var(--border);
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
  color: var(--primary);
  padding: 4px 8px;
  border-radius: 6px;
}

.payments-filter__btn:hover {
  background: var(--primary-soft);
}

/* Сводка */
.payments-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.payments-summary__card {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.payments-summary__label {
  margin: 0;
  font-size: 11px;
  color: var(--text-muted);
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
  border: 1px solid var(--border);
  background: var(--surface);
  gap: 12px;
}

.payment-card--paid {
  border-left: 4px solid var(--primary);
}

.payment-card--pending {
  border-left: 4px solid var(--warn-text);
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
  color: var(--text-muted);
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
  background: var(--primary-soft);
  color: var(--primary-soft-text);
}

.payment-card__status--pending {
  background: var(--warn-soft);
  color: var(--warn-text);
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
  background: var(--primary-btn);
  color: #fff;
}

/* Пустое состояние */
.payments-empty {
  padding: 32px 16px;
  text-align: center;
  background: var(--surface-muted);
  border: 1px dashed var(--border);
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
  color: var(--text-muted);
}

/* На узких экранах скрываем карточку «Начислений» и оставляем 2 колонки */
@media (max-width: 460px) {
  .payments-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .payments-header .btn {
    width: 100%;
    min-width: 0;
  }

  .payments-summary {
    grid-template-columns: repeat(2, 1fr);
  }

  .payments-summary__card:last-child {
    display: none;
  }
}

/* ==================== РАСХОДЫ ==================== */
.expense-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
}

.expense-form__input {
  padding: 10px 12px;
  border: 1px solid var(--border-input);
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  background: var(--surface);
  transition: border-color 0.15s;
}

.expense-form__input:focus {
  border-color: var(--primary);
}

.expense-form__actions {
  display: flex;
  gap: 10px;
}

.expenses-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.expenses-section__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.expenses-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.expense-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  gap: 12px;
}

.expense-card--paid {
  border-left: 4px solid var(--primary);
}

.expense-card--pending {
  border-left: 4px solid var(--warn-text);
}

.expense-card__left {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.expense-card__title {
  font-size: 14px;
  font-weight: 600;
}

.expense-card__meta {
  font-size: 12px;
  color: var(--text-muted);
}

.expense-card__note {
  font-size: 12px;
  color: var(--text-faint);
}

.expense-card__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.expense-card__amount {
  font-size: 15px;
  font-weight: 700;
}

.expense-card__status {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
}

.expense-card__status--paid {
  background: var(--primary-soft);
  color: var(--primary-soft-text);
}

.expense-card__status--pending {
  background: var(--warn-soft);
  color: var(--warn-text);
}

.expense-card__pay {
  border: none;
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.15s,
    color 0.15s;
}

.expense-card__pay:hover {
  background: var(--primary-btn);
  color: #fff;
}

.expenses-empty {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
}

/* Кнопки */
.btn {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

.btn--primary {
  background: var(--primary-btn);
  color: #fff;
}

.btn--ghost {
  background: transparent;
  border: 1px solid var(--border-input);
  color: var(--text);
}
</style>
