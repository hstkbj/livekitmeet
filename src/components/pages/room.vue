<template>
    <div class="d-flex flex-column">
      <!-- Barre supérieure -->
      <header class="top-bar d-flex align-items-center px-3">
        <span class="fw-bold">Salon : {{ roomName }}</span>
        <div class="ms-auto">
          <button class="btn btn-sm btn-danger">Quitter <i class="fa-solid fa-phone-slash"></i></button>
        </div>
      </header>

      <!-- Zone vidéo + chat -->
      <main class="flex-fill d-flex overflow-hidden">
        <!-- Vidéos -->
        <section class="video-row flex-fill d-flex flex-column flex-md-row gap-3 p-3">
          <!-- Vidéo locale -->
          <div class="video-tile shadow flex-fill">
            <video ref="localVideoRef" autoplay playsinline muted></video>
            <span class="name-tag">Vous</span>
          </div>

          <!-- Vidéos des participants distants -->
          <div
            v-for="participant in remoteParticipants"
            :key="participant.sid"
            class="video-tile shadow flex-fill"
          >
            <video ref="el => attachTrack(el, participant)" autoplay playsinline></video>
            <span class="name-tag">{{ participant.identity }}</span>
          </div>
        </section>

        <!-- Chat latéral -->
        <aside id="chatPanel" class="d-flex flex-column p-3">
          <h6 class="mb-2">Chat</h6>
          <div id="messages" class="flex-fill bg-dark rounded p-2 mb-2 small" style="overflow-y:auto;"></div>
          <div class="input-group input-group-sm">
            <input id="msgInput" class="form-control" placeholder="Écrire…">
            <button class="btn btn-primary" onclick="sendMsg()"><i class="fa-solid fa-paper-plane"></i></button>
          </div>
        </aside>
      </main>

      <!-- Barre de contrôle -->
      <footer class="bottom-bar d-flex align-items-center justify-content-center gap-3">
        <button class="ctrl-btn primary"><i class="fa-solid fa-microphone"></i></button>
        <button class="ctrl-btn primary"><i class="fa-solid fa-video"></i></button>
        <button class="ctrl-btn"><i class="fa-solid fa-shield-halved"></i></button>
        <button class="ctrl-btn"><i class="fa-solid fa-up-right-and-down-left-from-center"></i></button>
        <button class="ctrl-btn d-md-none" onclick="toggleChat()"><i class="fa-solid fa-comment"></i></button>
        <button class="ctrl-btn danger"><i class="fa-solid fa-phone-slash"></i></button>
      </footer>
    </div>
  
  <!-- <div style="max-width:600px;margin:auto">
    <h2>Salon : {{ roomName }}</h2>
    <p>Utilisateur : {{ userName }}</p>
    
    <video ref="localVideoRef" autoplay playsinline muted></video>
  </div> -->

</template>

<script setup>
  import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
  import { Room, createLocalTracks } from 'livekit-client'
  import { createToken } from '@/utils/livekitToken'
  import { useRoute } from 'vue-router'
  
  const localVideoRef = ref(null)
  const remoteParticipants = reactive([]) // participants distants
  let livekitRoom = null
  const route = useRoute()
  
  const roomName = route.params.roomName
  const userName = route.query.query
  
  // Fonction pour attacher une track vidéo à un élément <video>
  function attachTrack(el, participant) {
    const videoTrack = participant.getTrack('camera') || participant.getTracks().find(t => t.kind === 'video')
    if (videoTrack) videoTrack.attach(el)
  }
  
  onMounted(async () => {
    const token = createToken(roomName, userName)
    const room = new Room({ videoCaptureDefaults: { resolution: 'vga' } })
    livekitRoom = room
  
    try {
      await room.connect('ws://localhost:7880', token)
    } catch (err) {
      console.error('Erreur de connexion à la room:', err)
      alert('Impossible de se connecter à la room LiveKit')
      return
    }
  
    // 🔹 1️⃣ Créer et publier les tracks locaux avec try/catch pour éviter le NotReadableError
    try {
      const tracks = await createLocalTracks({ audio: true, video: true })
      for (const track of tracks) {
        await room.localParticipant.publishTrack(track)
      }
  
      const videoTrack = tracks.find(t => t.kind === 'video')
      if (videoTrack && localVideoRef.value) videoTrack.attach(localVideoRef.value)
    } catch (err) {
      console.warn('Impossible d’accéder à la caméra/micro:', err)
      alert('Veuillez fermer d’autres onglets ou applications utilisant la caméra/micro.')
    }
  
    // 🔹 2️⃣ Ajouter les participants déjà présents (sûr même si undefined)
    if (room.participants && room.participants.size > 0) {
      room.participants.forEach((participant) => {
        remoteParticipants.push(participant)
      })
    }
  
    // 🔹 3️⃣ Nouveaux participants
    room.on('participantConnected', (participant) => {
      if (!remoteParticipants.find(p => p.sid === participant.sid)) {
        remoteParticipants.push(participant)
      }
    })
  
    // 🔹 4️⃣ Déconnexions
    room.on('participantDisconnected', (participant) => {
      const index = remoteParticipants.findIndex(p => p.sid === participant.sid)
      if (index !== -1) remoteParticipants.splice(index, 1)
    })
  
    // 🔹 5️⃣ Attachement automatique des tracks publiées
    room.on('trackSubscribed', (track, participant) => {
      // le v-for avec attachTrack gère déjà l’attachement
    })
  })
  
  onBeforeUnmount(() => {
    if (livekitRoom) livekitRoom.disconnect()
  })
  </script>

<style scoped>

  .video-tile{
    width: 50%;
    height:700px;
  }

</style>