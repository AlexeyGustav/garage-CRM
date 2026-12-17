<template>
  <div class="garages">
    <div class="garages-header">
      <h1 class="garages-title">Гаражи</h1>
      <button class="btn btn--primary" @click="showForm = !showForm">+ Добавить</button>
    </div>

    <!-- Форма добавления -->
    <form v-if="showForm" class="garages-form" @submit.prevent="handleAdd">
      <input class="garages-form__input" v-model="form.address" placeholder="Адрес" required />
      <input
        class="garages-form__input"
        v-model="form.num"
        type="number"
        placeholder="Номер гаража"
        required
      />
      <input
        class="garages-form__input"
        v-model="form.area_m2"
        type="number"
        placeholder="Площадь м²"
      />
      <input
        class="garages-form__input"
        v-model="form.purchase_price"
        type="number"
        placeholder="Цена покупки ₽"
        required
      />
      <div class="garages-form__actions">
        <button class="btn btn--primary" type="submit">Сохранить</button>
        <button class="btn btn--ghost" type="button" @click="showForm = false">Отмена</button>
      </div>
    </form>

    <Loader v-if="storeGarages.isLoading" :size="200" />
    <!-- Пусто -->
    <p v-else-if="storeGarages.garages.length === 0" class="garages-empty">Гаражей пока нет</p>

    <!-- Список -->
    <div v-else class="garages-list">
      <div v-for="garage in storeGarages.garages" :key="garage.id" class="garage-card">
        <span class="garage-number garage-card__address">{{ garage.address }}</span>
        <div class="garage-card__side">
          <span
            :class="[
              'garage-card__status',
              isGarageOccupied(garage.id)
                ? 'garage-card__status--free'
                : 'garage-card__status--occupied',
            ]"
          >
            {{ isGarageOccupied(garage.id) ? 'В работе' : 'Свободен' }}
          </span>
          <div class="garage-card__actions">
            <router-link
              class="garage-card__action"
              :to="{ name: 'garage', params: { id: garage.id }, query: { edit: 1 } }"
            >
              Редактировать
            </router-link>
            <router-link
              class="garage-card__action"
              :to="{ name: 'garage', params: { id: garage.id }, query: { tab: 'meter' } }"
            >
              Счётчик
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useGaragesStore } from '../stores/garages.js';
import Loader from '@/components/Loader.vue';

const storeGarages = useGaragesStore();

// Статус занят или свободен — вычисляется из списка арендаторов
function isGarageOccupied(garageId) {
  return storeGarages.isGarageOccupied(garageId);
}
const showForm = ref(false);

onMounted(() => {
  storeGarages.fetchGarages();
});

const form = ref({
  address: '',
  area_m2: '',
  purchase_price: '',
  num: '',
});

function handleAdd() {
  storeGarages.add({ ...form.value });
  form.value = {
    address: '',
    area_m2: '',
    purchase_price: '',
    num: '',
  };
  showForm.value = false;
}
</script>

<style scoped>
.garages {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.garages-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.garages-title {
  margin: 0;
  font-size: 24px;
}

.garages-empty {
  color: var(--text-muted);
  text-align: center;
  padding: 40px 0;
}

/* Форма */
.garages-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
}

.garages-form__input {
  padding: 10px 12px;
  border: 1px solid var(--border-input);
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.garages-form__input:focus {
  border-color: var(--primary);
}

.garages-form__actions {
  display: flex;
  gap: 10px;
}

/* Список */
.garages-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Карточка */
.garage-card {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.garage-card__address {
  font-size: 15px;
  font-weight: 600;
  min-width: 0;
}

/* Статус и «Открыть» — правой колонкой, прижаты к верху */
.garage-card__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.garage-card__status {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
  /* статус не переносится по строкам и не сжимается */
  white-space: nowrap;
  flex-shrink: 0;
}

.garage-card__status--free {
  background: var(--primary-soft);
  color: var(--primary-soft-text);
}

.garage-card__status--occupied {
  background: var(--warn-soft);
  color: var(--warn-text);
}

.garage-card__bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.garage-card__area {
  font-size: 13px;
  color: var(--text-muted);
}

.garage-card__rent {
  font-size: 15px;
}

.garage-card__actions {
  display: flex;
  gap: 12px;
}

.garage-card__action {
  font-size: 13px;
  color: var(--primary);
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.garage-card__action:hover {
  text-decoration: underline;
}

@media (max-width: 460px) {
  .garages-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .garages-header .btn {
    width: 100%;
  }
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
