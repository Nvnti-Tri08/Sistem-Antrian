<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const API_URL = 'http://localhost:3000'
const router = useRouter()

const status = ref({
  currentCalling: null,
  totalWaiting: 0,
  lastNumber: 0
})

let eventSource = null

onMounted(() => {
  fetchStatus()

  eventSource = new EventSource(`${API_URL}/stream`)
  eventSource.onmessage = (event) => {
    status.value = JSON.parse(event.data)
  }
})

onUnmounted(() => {
  if (eventSource) eventSource.close()
})

const fetchStatus = async () => {
  try {
    const res = await axios.get(`${API_URL}/status`)
    status.value = res.data
  } catch (err) {
    console.error('Gagal mengambil status:', err)
  }
}

const callNext = async () => {
  try {
    await axios.post(`${API_URL}/admin/next`)
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal memanggil antrean')
  }
}

const resetQueue = async () => {
  if (confirm('Yakin ingin mereset seluruh antrean hari ini?')) {
    await axios.post(`${API_URL}/admin/reset`)
  }
}

const logout = () => {
  localStorage.removeItem('isAdminLoggedIn')
  router.push('/admin/login')
}
</script>

<template>
  <div class="admin-container">
    <div class="admin-card">
      <header class="admin-header">
        <h2>⚙️ Dashboard Admin</h2>
        <button class="btn-logout" @click="logout">Keluar</button>
      </header>

      <div class="display-box">
        <p>Sedang Melayani:</p>
        <div class="queue-number">
          {{ status.currentCalling ? status.currentCalling.number : 'Kosong' }}
        </div>
        <p class="waiting-info">Sisa Antrean Menunggu: <strong>{{ status.totalWaiting }} Orang</strong></p>
      </div>

      <div class="admin-controls">
        <button class="btn btn-success" @click="callNext">
          📢 Panggil Antrean Berikutnya
        </button>
        <button class="btn btn-danger" @click="resetQueue">
          🔄 Reset Antrean Hari Ini
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-container {
  min-height: 100vh;
  min-height: 100dvh;
  background: #f1f5f9;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  box-sizing: border-box;
}

.admin-card {
  background: white;
  width: 100%;
  max-width: 480px;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 15px;
}

.admin-header h2 {
  margin: 0;
  font-size: clamp(1.1rem, 4vw, 1.3rem);
  color: #1e293b;
}

.btn-logout {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
}

.btn-logout:hover {
  background: #e2e8f0;
}

.display-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  margin-bottom: 20px;
}

.display-box p {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.queue-number {
  font-size: clamp(3rem, 12vw, 4rem);
  font-weight: 900;
  color: #2563eb;
  margin: 8px 0;
  line-height: 1;
}

.waiting-info {
  font-size: 0.9rem;
  color: #334155;
}

.admin-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.1s, background 0.2s;
  box-sizing: border-box;
}

.btn:active {
  transform: scale(0.98);
}

.btn-success { background: #16a34a; color: white; }
.btn-success:hover { background: #15803d; }

.btn-danger { background: #dc2626; color: white; }
.btn-danger:hover { background: #b91c1c; }

</style>