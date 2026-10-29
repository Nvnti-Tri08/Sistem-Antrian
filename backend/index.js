import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { streamSSE } from 'hono/streaming'

const app = new Hono()

// Middleware CORS agar Vue di port 5173 bisa mengakses Hono
app.use('*', cors())

// Data Antrean In-Memory
let queueState = {
  currentCalling: null, // Antrean yang sedang dipanggil { id, number }
  waitingList: [],     // Daftar antrean yang menunggu [{ id, number }]
  lastNumber: 0        // Angka terakhir yang diambil
}

// Daftar client listener untuk SSE (Real-time updates)
let clients = []

// Helper untuk kirim update ke semua koneksi SSE
function broadcastUpdate() {
  const payload = JSON.stringify({
    currentCalling: queueState.currentCalling,
    totalWaiting: queueState.waitingList.length,
    lastNumber: queueState.lastNumber
  })

  clients.forEach((send) => {
    try {
      send(payload)
    } catch (e) {
      // Abaikan jika koneksi terputus
    }
  })
}

// 1. Endpoint Ambil Status Antrean Saat Ini
app.get('/status', (c) => {
  return c.json({
    currentCalling: queueState.currentCalling,
    totalWaiting: queueState.waitingList.length,
    lastNumber: queueState.lastNumber
  })
})

// 2. Endpoint Pelanggan Ambil Nomor Antrean Baru
app.post('/take-queue', (c) => {
  queueState.lastNumber += 1
  const newTicket = {
    id: Date.now(),
    number: `A-${String(queueState.lastNumber).padStart(3, '0')}`
  }

  queueState.waitingList.push(newTicket)
  broadcastUpdate()

  return c.json({
    message: 'Berhasil mengambil antrian',
    ticket: newTicket
  })
})

// 3. Endpoint Admin Panggil Antrean Berikutnya
app.post('/admin/next', (c) => {
  if (queueState.waitingList.length === 0) {
    return c.json({ message: 'Tidak ada antrian tersisa' }, 400)
  }

  const nextTicket = queueState.waitingList.shift()
  queueState.currentCalling = nextTicket
  broadcastUpdate()

  return c.json({
    message: 'Antrian berikutnya dipanggil',
    currentCalling: nextTicket
  })
})

// 4. Endpoint Admin Reset Seluruh Antrean
app.post('/admin/reset', (c) => {
  queueState = {
    currentCalling: null,
    waitingList: [],
    lastNumber: 0
  }
  broadcastUpdate()
  return c.json({ message: 'Antrian berhasil direset' })
})

// 5. Endpoint SSE (Server-Sent Events) untuk Live Update
app.get('/stream', (c) => {
  return streamSSE(c, async (stream) => {
    const send = (data) => stream.writeSSE({ data })
    clients.push(send)

    // Kirim data awal saat pertama konek
    send(JSON.stringify({
      currentCalling: queueState.currentCalling,
      totalWaiting: queueState.waitingList.length,
      lastNumber: queueState.lastNumber
    }))

    stream.onAbort(() => {
      clients = clients.filter((client) => client !== send)
    })

    // Jaga koneksi SSE tetap hidup
    while (true) {
      await stream.sleep(15000)
    }
  })
})

// Jalankan Server di Port 3000
serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`🚀 Server Hono berjalan di http://localhost:${info.port}`)
})