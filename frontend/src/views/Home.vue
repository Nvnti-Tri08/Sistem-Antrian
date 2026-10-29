<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:3000'

const status = ref({
  totalWaiting: 0,
  currentCalling: null
})
const myTicket = ref(null)
let eventSource = null

const fetchStatus = async () => {
  try {
    const res = await axios.get(`${API_URL}/status`)
    status.value = res.data
  } catch (err) {
    console.error('Gagal mengambil status:', err)
  }
}

const takeQueue = async () => {
  try {
    const res = await axios.post(`${API_URL}/take-queue`)
    myTicket.value = res.data.ticket
    fetchStatus() // Update status langsung setelah ambil tiket
  } catch (err) {
    alert('Gagal mengambil antrean')
  }
}

onMounted(() => {
  fetchStatus()
  // Tambahkan real-time update juga di halaman HP
  eventSource = new EventSource(`${API_URL}/stream`)
  eventSource.onmessage = (event) => {
    status.value = JSON.parse(event.data)
  }
})

onUnmounted(() => {
  if (eventSource) eventSource.close()
})
</script>

<template>
  <div class="page-container">
    <div class="card">
      <header>
        <h1>📱 Selamat Datang</h1>
        <p>Silakan ambil nomor antrean Anda</p>
      </header>

      <div class="ticket-status" v-if="myTicket">
        <p>Nomor Tiket Anda:</p>
        <div class="ticket-number">{{ myTicket.number }}</div>
        <p class="hint">Simpan nomor ini dan tunggu panggilan Anda.</p>
      </div>

      <div class="info-box">
        <p>Antrean Menunggu Saat Ini:</p>
        <h3>{{ status.totalWaiting }} Orang</h3>
      </div>

      <button class="btn-take" @click="takeQueue">
        🎟️ Ambil Nomor Antrean
      </button>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  min-height: 100vh;
  min-height: 100dvh; /* Menyesuaikan layar HP yang ada address bar-nya */
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  background: #f7fafc;
  box-sizing: border-box;
}

.card {
  background: white;
  width: 100%;
  max-width: 400px;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  text-align: center;
  box-sizing: border-box;
}

header h1 {
  font-size: clamp(1.3rem, 5vw, 1.6rem); /* Ukuran teks menyesuaikan layar */
  margin-bottom: 5px;
  color: #1a202c;
}

header p {
  color: #718096;
  font-size: clamp(0.85rem, 3vw, 0.95rem);
  margin-bottom: 20px;
}

.ticket-status {
  background: #ebf8ff;
  border: 2px dashed #3182ce;
  padding: 15px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.ticket-number {
  font-size: clamp(2.5rem, 10vw, 3.2rem); /* Angka tiket menyesuaikan lebar layar */
  font-weight: 800;
  color: #2b6cb0;
  margin: 5px 0;
}

.hint {
  font-size: 0.8rem;
  color: #4a5568;
  margin: 0;
}

.info-box {
  background: #edf2f7;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.info-box p {
  margin: 0;
  font-size: 0.85rem;
  color: #4a5568;
}

.info-box h3 {
  margin: 5px 0 0;
  font-size: clamp(1.2rem, 4vw, 1.4rem);
  color: #2d3748;
}

.btn-take {
  width: 100%;
  padding: 14px;
  border: none;
  background: #3182ce;
  color: white;
  font-size: 1rem;
  font-weight: 700;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-take:hover {
  background: #2b6cb0;
}
</style>