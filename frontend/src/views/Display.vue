<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:3000'

const status = ref({
  currentCalling: null,
  totalWaiting: 0
})

let eventSource = null

const speakNumber = (ticketNumber) => {
  if (!('speechSynthesis' in window)) return

  window.speechSynthesis.cancel()

  const parts = ticketNumber.split('-')
  const prefix = parts[0]
  const numberPart = parts[1] ? parseInt(parts[1], 10) : ''

  const textToSpeak = `Nomor antrean, ${prefix}, ${numberPart}, silakan menuju loket.`
  
  const utterance = new SpeechSynthesisUtterance(textToSpeak)
  utterance.lang = 'id-ID'
  utterance.rate = 0.9

  window.speechSynthesis.speak(utterance)
}

watch(() => status.value.currentCalling, (newCalling, oldCalling) => {
  if (newCalling && (!oldCalling || newCalling.id !== oldCalling.id)) {
    speakNumber(newCalling.number)
  }
})

onMounted(async () => {
  try {
    const res = await axios.get(`${API_URL}/status`)
    status.value = res.data
  } catch (err) {
    console.error('Gagal mengambil status:', err)
  }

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
  <div class="tv-container">
    <header class="tv-header">
      <h1>🛎️ INFORMASI ANTREAN PELAYANAN</h1>
    </header>

    <main class="tv-main">
      <div class="call-box">
        <p class="label-calling">NOMOR DIPANGGIL SAAT INI</p>
        <div class="big-number">
          {{ status.currentCalling ? status.currentCalling.number : '---' }}
        </div>
        <div class="loket-badge">Silakan Menuju Loket Utama</div>
      </div>

      <div class="stats-panel">
        <div class="stat-card">
          <p>Total Antrean Menunggu</p>
          <h2>{{ status.totalWaiting }}</h2>
          <span>Orang</span>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.tv-container {
  min-height: 100vh;
  min-height: 100dvh;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
  color: white;
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-sizing: border-box;
  font-family: system-ui, -apple-system, sans-serif;
  justify-content: center;
}

.tv-header {
  text-align: center;
  margin-bottom: 20px;
}

.tv-header h1 {
  font-size: clamp(1.5rem, 4vw, 2.5rem); /* Menyesuaikan ukuran TV vs HP */
  letter-spacing: 2px;
  font-weight: 800;
  color: #93c5fd;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
}

.tv-main {
  flex: 1;
  display: flex;
  gap: 20px;
  align-items: stretch;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.call-box {
  flex: 2;
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(147, 197, 253, 0.3);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 30px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.label-calling {
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  font-weight: 700;
  letter-spacing: 2px;
  color: #93c5fd;
  margin: 0 0 10px 0;
  text-align: center;
}

.big-number {
  font-size: clamp(5rem, 18vw, 9rem); /* Angka super besar dan responsif */
  font-weight: 900;
  color: #ffffff;
  line-height: 1;
  margin: 10px 0 20px 0;
  text-shadow: 0 4px 15px rgba(59, 130, 246, 0.5);
}

.loket-badge {
  background: #3b82f6;
  color: white;
  padding: 8px 20px;
  border-radius: 50px;
  font-size: clamp(0.9rem, 2vw, 1.2rem);
  font-weight: 600;
  text-align: center;
}

.stats-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-card {
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(147, 197, 253, 0.3);
  border-radius: 20px;
  padding: 30px;
  text-align: center;
  backdrop-filter: blur(10px);
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-card p {
  font-size: clamp(1rem, 2vw, 1.2rem);
  color: #cbd5e1;
  margin: 0 0 10px 0;
}

.stat-card h2 {
  font-size: clamp(4rem, 12vw, 6rem);
  font-weight: 900;
  color: #60a5fa;
  margin: 0;
  line-height: 1;
}

.stat-card span {
  font-size: clamp(1rem, 2vw, 1.2rem);
  color: #94a3b8;
  display: block;
  margin-top: 10px;
}

/* Otomatis turun ke bawah kalau dibuka di layar portrait / HP */
@media (max-width: 768px) {
  .tv-main {
    flex-direction: column;
  }
}
</style>