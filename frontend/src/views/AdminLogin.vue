<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const password = ref('')
const errorMessage = ref('')

const handleLogin = () => {
  // Contoh login sederhana (bisa disesuaikan)
  // Username: admin, Password: 123
  if (username.value === 'admin' && password.value === '123') {
    localStorage.setItem('isAdminLoggedIn', 'true')
    router.push('/admin/dashboard')
  } else {
    errorMessage.value = 'Username atau password salah!'
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>🔐 Login Admin</h2>
      <p class="subtitle">Masuk untuk mengelola sistem antrean</p>

      <form @submit.prevent="handleLogin">
        <div v-if="errorMessage" class="error-alert">
          {{ errorMessage }}
        </div>

        <div class="input-group">
          <label>Username</label>
          <input 
            type="text" 
            v-model="username" 
            placeholder="Masukkan username" 
            required 
          />
        </div>

        <div class="input-group">
          <label>Password</label>
          <input 
            type="password" 
            v-model="password" 
            placeholder="Masukkan password" 
            required 
          />
        </div>

        <button type="submit" class="btn-login">Masuk</button>
      </form>

      <div class="back-link">
        <router-link to="/">← Kembali ke Halaman Utama</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #f7fafc;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.login-card {
  background: white;
  width: 100%;
  max-width: 400px;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

h2 {
  margin: 0 0 5px;
  color: #1a202c;
  font-size: 1.5rem;
}

.subtitle {
  color: #718096;
  font-size: 0.9rem;
  margin-bottom: 25px;
}

.error-alert {
  background: #fff5f5;
  color: #c53030;
  padding: 10px;
  border-radius: 8px;
  font-size: 0.85rem;
  margin-bottom: 15px;
  border: 1px solid #feb2b2;
}

.input-group {
  margin-bottom: 20px;
  text-align: left;
}

.input-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 8px;
}

.input-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #cbd5e0;
  border-radius: 8px;
  font-size: 1rem;
  box-sizing: border-box;
}

.input-group input:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
}

.btn-login {
  width: 100%;
  padding: 12px;
  border: none;
  background: #3182ce;
  color: white;
  font-size: 1rem;
  font-weight: 700;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-login:hover {
  background: #2b6cb0;
}

.back-link {
  margin-top: 20px;
  text-align: center;
}

.back-link a {
  color: #718096;
  font-size: 0.85rem;
  text-decoration: none;
}

.back-link a:hover {
  color: #3182ce;
  text-decoration: underline;
}
</style>