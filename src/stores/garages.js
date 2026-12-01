import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useTenantsStore } from './tenants';
import dataGarages from '../mockData/garages.js';

export const useGaragesStore = defineStore('garages', () => {
  const garages = ref([]);
  const tenantsStore = useTenantsStore();

  const isLoading = ref(false);
  // мок Данные
  function fetchGarages() {
    isLoading.value = true;
    setTimeout(() => {
      try {
        garages.value = dataGarages;
      } finally {
        isLoading.value = false;
      }
    }, 500);
  }

  // Всего гаражей
  const total = computed(() => garages.value.length);
  // Свободные гаражи — для селекта формы арендатора
  const availableGarages = computed(() => garages.value.filter((g) => !isGarageOccupied(g.id)));
  // Проверка свободен ли гараж
  function isGarageOccupied(garageId) {
    return tenantsStore.activeTenants.some((t) => t.garageId === garageId);
  }

  // Добавление гаража
  function add(garage) {
    garages.value.push({
      id: Date.now().toString(),
      ...garage,
    });
  }

  // Обновление
  function update(id, data) {
    const index = garages.value.findIndex((g) => g.id === id);
    if (index !== -1) {
      garages.value[index] = { ...garages.value[index], ...data };
    }
  }

  // Удаление
  function remove(id) {
    garages.value = garages.value.filter((item) => item.id !== id);
  }

  // Поиск
  function getById(id) {
    return garages.value.find((item) => item.id === id);
  }

  return {
    garages,
    total,
    availableGarages,
    add,
    update,
    remove,
    getById,
    isGarageOccupied,
    isLoading,
    fetchGarages,
  };
});
