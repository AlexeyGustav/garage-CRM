<template>
  <div class="garage-detail">
    <router-link :to="{ name: 'garages' }" class="back-btn">← Назад</router-link>

    <div v-if="garage">
      <div class="garage-detail__header">
        <h1 class="garage-detail__title">
          Гараж № <span class="garage-number">{{ garage.num }}</span>
        </h1>
        <span
          class="garage-detail__status"
          :class="store.isGarageOccupied(garage.id) ? 'busy' : 'free'"
          >{{ store.isGarageOccupied(garage.id) ? 'В работе' : 'Свободен' }}</span
        >
      </div>

      <!-- Вкладки -->
      <div class="garage-detail__tabs">
        <button
          type="button"
          class="garage-detail__tab"
          :class="{ 'garage-detail__tab--active': activeTab === 'garage' }"
          @click="activeTab = 'garage'"
        >
          Данные
        </button>
        <button
          type="button"
          class="garage-detail__tab"
          :class="{ 'garage-detail__tab--active': activeTab === 'meter' }"
          @click="activeTab = 'meter'"
        >
          Счётчик
        </button>
      </div>

      <!-- ==================== ДАННЫЕ ГАРАЖА ==================== -->
      <template v-if="activeTab === 'garage'">
        <div class="garage-detail__grid">
          <div class="garage-detail__card">
            <label class="garage-detail__label" for="num">Номер</label>
            <input
              v-model="form.num"
              id="num"
              type="number"
              class="garage-detail__input"
              :disabled="!isEditing"
            />
          </div>
          <div class="garage-detail__card">
            <label class="garage-detail__label" for="address">Адрес</label>
            <input
              v-model="form.address"
              id="address"
              type="text"
              class="garage-detail__input"
              :disabled="!isEditing"
            />
          </div>
          <div class="garage-detail__card">
            <label class="garage-detail__label" for="area">Площадь</label>
            <input
              v-model="form.area_m2"
              id="area"
              type="number"
              step="0.01"
              class="garage-detail__input"
              :disabled="!isEditing"
            />
          </div>
          <div class="garage-detail__card">
            <label class="garage-detail__label" for="purchase">Цена покупки</label>
            <input
              v-model="form.purchase_price"
              id="purchase"
              type="number"
              step="0.01"
              class="garage-detail__input"
              :disabled="!isEditing"
            />
          </div>
        </div>

        <div class="garage-detail__actions">
          <template v-if="!isEditing">
            <button @click="handleDelete" class="btn btn--danger">Удалить</button>
            <button @click="startEdit" class="btn btn--primary">Редактировать</button>
          </template>
          <template v-else>
            <Transition name="expand">
              <button v-if="isEditing" @click="saveEdit" class="btn btn--primary">Сохранить</button>
            </Transition>
          </template>
        </div>
      </template>

      <!-- ==================== СЧЁТЧИК ==================== -->
      <template v-else>
        <div class="meter">
          <button
            class="btn btn--primary meter__add"
            type="button"
            @click="showMeterForm = !showMeterForm"
          >
            {{ showMeterForm ? 'Скрыть форму' : '+ Снять показания' }}
          </button>

          <!-- Форма снятия показаний -->
          <form v-if="showMeterForm" class="meter-form" @submit.prevent="handleAddReading">
            <div class="meter-form__field">
              <label class="meter-form__label" for="meter-date">Дата снятия</label>
              <input
                id="meter-date"
                v-model="meterForm.date"
                class="meter-form__input rent-date"
                type="date"
              />
            </div>

            <div class="meter-form__field">
              <label class="meter-form__label" for="meter-new">Показания счётчика, кВт·ч</label>
              <input
                id="meter-new"
                v-model.number="meterForm.newReading"
                class="meter-form__input garage-number"
                type="number"
                min="0"
                step="0.01"
                :placeholder="lastReading?.newReading ?? 0"
              />
            </div>

            <div class="meter-form__field">
              <label class="meter-form__label" for="meter-rate">Тариф, ₽/кВт·ч</label>
              <input
                id="meter-rate"
                v-model.number="meterForm.rate"
                class="meter-form__input payment-amount"
                type="number"
                min="0"
                step="0.01"
                :placeholder="lastReading?.rate ?? 'Тариф'"
              />
            </div>

            <div class="meter-form__field">
              <span class="meter-form__label">Кто платит за свет</span>
              <div class="meter-form__payers">
                <label class="meter-form__payer">
                  <input v-model="meterForm.paidBy" type="radio" value="tenant" />
                  Арендатор
                </label>
                <label class="meter-form__payer">
                  <input v-model="meterForm.paidBy" type="radio" value="owner" />
                  Собственник
                </label>
              </div>
              <p class="meter-form__hint">
                Если платит арендатор — на доходность гаража не влияет. Если собственник — расход
                учитывается в калькуляторе доходности.
              </p>
            </div>

            <div class="garage-detail__actions">
              <button class="btn btn--primary" type="submit">Сохранить</button>
              <button class="btn btn--ghost" type="button" @click="showMeterForm = false">
                Отмена
              </button>
            </div>
          </form>

          <!-- История показаний -->
          <div v-if="readings.length" class="meter-list">
            <div
              v-for="reading in readings"
              :key="reading.id"
              class="meter-card"
              :class="reading.status === 'paid' ? 'meter-card--paid' : 'meter-card--pending'"
            >
              <div class="meter-card__top">
                <span class="rent-date meter-card__date">{{ reading.date }}</span>
                <span
                  class="meter-card__payer"
                  :class="
                    reading.paidBy === 'owner'
                      ? 'meter-card__payer--owner'
                      : 'meter-card__payer--tenant'
                  "
                >
                  {{ reading.paidBy === 'owner' ? 'Платит собственник' : 'Платит арендатор' }}
                </span>
              </div>

              <div class="meter-card__values">
                <span class="garage-number">
                  {{ reading.prevReading }} → {{ reading.newReading }} кВт·ч
                </span>
                <span class="meter-card__used">Расход: {{ reading.kwhUsed }} кВт·ч</span>
                <span class="payment-amount">{{ formatPrice(reading.rate) }} ₽/кВт·ч</span>
              </div>

              <div class="meter-card__bottom">
                <span class="payment-amount meter-card__amount">
                  {{ formatPrice(reading.amount) }} ₽
                </span>
                <span
                  v-if="reading.status === 'paid'"
                  class="meter-card__status meter-card__status--paid"
                  >Оплачено</span
                >
                <button
                  v-else
                  type="button"
                  class="meter-card__status meter-card__status--pending meter-card__pay"
                  @click="markReadingPaid(reading.id)"
                >
                  Ожидает
                </button>
              </div>
            </div>
          </div>
          <p v-else class="meter-empty">Показаний пока нет</p>
        </div>
      </template>
    </div>

    <div v-else>
      <p>Гараж не найден</p>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { useGaragesStore } from '../stores/garages.js';
import { ref, computed, watch } from 'vue';
import { formatPrice } from '@/utils/format.js';

const route = useRoute();
const router = useRouter();
const store = useGaragesStore();

// Вкладка: 'garage' — данные гаража, 'meter' — показания счётчика
// Начальная вкладка берётся из query (?tab=meter) — так ведёт кнопка «Счётчик» в списке гаражей
const activeTab = ref(route.query.tab === 'meter' ? 'meter' : 'garage');

// Редактировать (если пришли по кнопке «Редактировать» — ?edit=1, сразу режим правки)
const isEditing = ref(route.query.edit === '1');
const form = ref({});

const garageID = computed(() => route.params.id);
const garage = computed(() => store.getById(garageID.value));

watch(
  garage,
  (value) => {
    if (value) form.value = { ...value };
  },
  { immediate: true },
);

function startEdit() {
  form.value = { ...garage.value };
  isEditing.value = true;
}

// Сохранить изменения
function saveEdit() {
  store.update(garageID.value, { ...form.value });
  isEditing.value = false;
}

// Удалить
function handleDelete() {
  store.remove(garageID.value);
  router.push({ name: 'garages' });
}

// ==================== СЧЁТЧИК: ЗОНА ЛОГИКИ ====================
// Ожидается из стора electricity:
//   import { useElectricityStore } from '@/stores/electricity.js';
//   const electricityStore = useElectricityStore();
//   в onMounted: electricityStore.fetchElectricity();
//   readings = computed(() => electricityStore.getByGarage(garageID.value))
//   lastReading = computed(() => electricityStore.getLastReading(garageID.value))
//   handleAddReading() → electricityStore.addReading(garageID.value, { ...meterForm.value })
//   markReadingPaid(id) → electricityStore.markPaid(id)
//   prevReading форма не отправляет — стор берёт newReading последнего снятия сам

const showMeterForm = ref(false);
const meterForm = ref({
  date: '',
  newReading: '',
  rate: '',
  paidBy: '',
});

// ВРЕМЕННО: заглушки для вёрстки
const lastReading = ref({ newReading: 1310, rate: 5.8 });

const readings = ref([
  {
    id: '3',
    garageId: '1',
    date: '2026-12-05',
    prevReading: 1268,
    newReading: 1310,
    kwhUsed: 42,
    rate: 5.8,
    amount: 243.6,
    paidBy: 'tenant',
    status: 'pending',
    paidAt: null,
  },
  {
    id: '1',
    garageId: '1',
    date: '2026-11-03',
    prevReading: 1200,
    newReading: 1268,
    kwhUsed: 68,
    rate: 5.5,
    amount: 374,
    paidBy: 'tenant',
    status: 'paid',
    paidAt: '2026-11-05',
  },
]);

function handleAddReading() {
  // TODO: electricityStore.addReading(garageID.value, { ...meterForm.value }), сброс формы
}

function markReadingPaid() {
  // TODO: electricityStore.markPaid(id)
}
</script>

<style scoped>
/* Этот стиль не выносить в глобальные стили */
.btn {
  flex: 1;
}

.garage-detail {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.back-btn {
  align-self: flex-start;
  font-size: 14px;
  color: var(--primary);
  text-decoration: none;
}

.garage-detail__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.garage-detail__title {
  margin: 0;
  font-size: 24px;
}

.garage-detail__status {
  font-size: 13px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
}

.free {
  background: var(--primary-soft);
  color: var(--primary-soft-text);
}

.busy {
  background: var(--warn-soft);
  color: var(--warn-text);
}

/* Вкладки */
.garage-detail__tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 6px;
  margin-bottom: 20px;
}

.garage-detail__tab {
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

.garage-detail__tab--active {
  background: var(--surface);
  color: var(--primary);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.garage-detail__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.garage-detail__card {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.garage-detail__label {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.garage-detail__value {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.garage-detail__input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 15px;
  font-family: inherit;
  color: var(--text);
  background: var(--surface);
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.garage-detail__input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(45, 106, 79, 0.12);
}

.garage-detail__actions {
  position: relative;
  display: flex;
  gap: 12px;
}

.garage-detail__actions .btn {
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

.btn--primary {
  background: var(--primary-btn);
  color: #fff;
}

.btn--danger {
  background: var(--surface);
  border: 1px solid var(--danger);
  color: var(--danger);
}

.btn--ghost {
  background: transparent;
  border: 1px solid var(--border-input);
  color: var(--text);
}

/* ==================== СЧЁТЧИК ==================== */
.meter {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.meter__add {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

.meter-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
}

.meter-form__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meter-form__label {
  font-size: 12px;
  color: var(--text-muted);
}

.meter-form__input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid var(--border-input);
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  background: var(--surface);
  outline: none;
  transition: border-color 0.15s;
}

.meter-form__input:focus {
  border-color: var(--primary);
}

.meter-form__payers {
  display: flex;
  gap: 16px;
}

.meter-form__payer {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  cursor: pointer;
}

.meter-form__payer input {
  accent-color: var(--primary);
}

.meter-form__hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.4;
}

.meter-form .garage-detail__actions .btn {
  padding: 10px 16px;
  font-size: 14px;
}

.meter-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meter-card {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meter-card--paid {
  border-left: 4px solid var(--primary);
}

.meter-card--pending {
  border-left: 4px solid var(--warn-text);
}

.meter-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.meter-card__date {
  font-size: 13px;
  color: var(--text-secondary);
}

.meter-card__payer {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
}

.meter-card__payer--tenant {
  background: var(--tenant-soft);
  color: var(--tenant-text);
}

.meter-card__payer--owner {
  background: var(--warn-soft);
  color: var(--warn-text);
}

.meter-card__values {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.meter-card__used {
  color: var(--text-muted);
}

.meter-card__bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}

.meter-card__amount {
  font-size: 16px;
  font-weight: 700;
}

.meter-card__status {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
}

.meter-card__status--paid {
  background: var(--primary-soft);
  color: var(--primary-soft-text);
}

.meter-card__status--pending {
  background: var(--warn-soft);
  color: var(--warn-text);
}

.meter-card__pay {
  border: none;
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.15s,
    color 0.15s;
}

.meter-card__pay:hover {
  background: var(--primary-btn);
  color: #fff;
}

.meter-empty {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
  text-align: center;
  padding: 24px 0;
}

.expand-enter-active,
.expand-leave-active {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease,
    flex-grow 0.3s ease;
  transform-origin: left center;
}

.expand-enter-from {
  transform: scaleX(0);
  opacity: 0;
}

.expand-leave-to {
  transform: scaleX(0);
  opacity: 0;
}

.expand-leave-active {
  position: absolute;
  width: 48%;
}
.garage-detail__input:disabled {
  background: var(--surface-muted);
  color: var(--text-muted);
}
</style>
