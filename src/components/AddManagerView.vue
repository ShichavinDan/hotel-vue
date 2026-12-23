<script>
import { adminRequest } from '../adminApi'

export default {
  data() {
    return { saving: false, error: '' }
  },
  methods: {
    async saveManager(event) {
      if (this.saving) return
      const form = new FormData(event.currentTarget)
      this.error = ''
      if (!form.get('name').trim() || !form.get('login').trim()) {
        this.error = 'Укажите имя и логин.'
        return
      }
      this.saving = true
      try {
        await adminRequest('/user', 'POST', form)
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
          <h2>Добавление менеджера</h2>
      </div>
      <form @submit.prevent="saveManager" class="rounded-3">
          <div class="mb-3">
              <label>Фамилия</label>
              <input type="text" class="form-control" name="surname" placeholder="Фамилия">
          </div>
          <div class="mb-3">
              <label>Имя*</label>
              <input type="text" class="form-control" name="name" placeholder="Имя" required>
          </div>
          <div class="mb-3">
              <label>Отчество</label>
              <input type="text" class="form-control" name="patronymic" placeholder="Отчество">
          </div>
          <div class="mb-3">
              <label>Логин*</label>
              <input type="text" class="form-control" name="login" placeholder="Логин" required>
          </div>
          <div class="mb-3">
              <label>Пароль</label>
              <input type="password" class="form-control" name="password" placeholder="Пароль" required>
          </div>
          <div class="mb-3">
              <label>Фото*</label>
              <input type="file" name="photo_file" accept="image/*" required class="form-control">
          </div>
          <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
          <button type="submit" class="btn btn-success mt-3" :disabled="saving">Добавить</button>
      </form>
  </section>
</template>
