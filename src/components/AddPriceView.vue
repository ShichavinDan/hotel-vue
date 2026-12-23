<script>
import { guestRequest } from '../guestApi'
import { adminRequest } from '../adminApi'

export default {
  data() {
    return { categories: [], categoryId: '', amount: '', startDate: '', saving: false, error: '' }
  },
  async mounted() {
    try {
      const categories = await guestRequest('/category')
      this.categories = Array.isArray(categories) ? categories : categories.data ?? categories.items ?? []
      if (!this.categories.length) this.error = 'Нет доступных категорий номеров.'
    } catch (error) {
      this.error = error.message
    }
  },
  methods: {
    async savePrice() {
      if (this.saving || !this.categoryId || !this.startDate || !(this.amount > 0)) return
      this.error = ''
      this.saving = true
      try {
        await adminRequest('/price', 'POST', {
          room_category_id: String(this.categoryId),
          value: String(this.amount),
          start_date: this.startDate,
        })
        await this.$router.push({ name: 'manage' })
      } catch (error) {
        this.error = error.message
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<template>
  <section class=" container p-5 border bg-light col-4 mt-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Добавление прайса</h2>
      </div>
      <form @submit.prevent="savePrice" class="rounded-3">
          <div class="mb-3">
              <label>Категория номера</label>
              <select v-model="categoryId" class="form-select" aria-label="Категория номера" required>
                  <option disabled value="">Выбор категории номера</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                      {{ category.name }}
                  </option>
              </select>
          </div>
          <div class="mb-3">
              <label>Сумма</label>
              <input v-model="amount" type="number" min="0.01" step="0.01" required class="form-control" placeholder="Введите сумму">
          </div>
          <div class="mb-3">
              <label>Дата начала действия</label>
              <input v-model="startDate" type="date" required class="form-control">
          </div>
          <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
          <button type="submit" class="btn btn-success mt-3" :disabled="saving || !categories.length">Добавить</button>
      </form>
  </section>
</template>
