<template>
    <div class="container py-5">
        <div class="row g-4 align-items-stretch">
            <div class="col-lg-5">
                <div class="card shadow-sm h-100">
                    <div class="card-body p-4">
                        <h1 class="h4 mb-3">Rejoindre un salon</h1>
                        <p class="text-muted mb-4">Configurez votre nom et choisissez un salon.</p>

                        <form class="needs-validation" novalidate @submit.prevent="submit">
                            <div class="mb-3">
                                <label class="form-label fw-semibold">Nom du salon</label>
                                <input v-model="roomName" type="text" class="form-control"
                                    placeholder="Ex: daily-meeting" required />
                                <div class="form-text">Doit être identique à celui partagé par l'hôte.</div>
                            </div>

                            <div class="mb-4">
                                <label class="form-label fw-semibold">Votre nom</label>
                                <input v-model="userName" type="text" class="form-control"
                                    placeholder="Ex: Marie Dupont" />
                                <div class="form-text">Optionnel. Un invité sera généré si laissé vide.</div>
                            </div>

                            <button type="submit" class="btn btn-primary w-100">
                                <i class="bi bi-camera-video me-2"></i>
                                Rejoindre le salon
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <div class="col-lg-7">
                <div class="card shadow-sm h-100">
                    <div class="card-body p-4 d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h2 class="h5 mb-1">Prévisualisation</h2>
                                <p class="text-muted mb-0">Vérifiez caméra et micro avant d'entrer.</p>
                            </div>
                            <span class="badge"
                                :class="cameraOn ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'">
                                {{ cameraOn ? 'Caméra prête' : 'Caméra coupée' }}
                            </span>
                        </div>

                        <div class="position-relative rounded overflow-hidden flex-fill bg-light mb-3">
                            <video id="preview-video" ref="videoRef" class="w-100 h-100 object-fit-cover" autoplay
                                playsinline muted></video>
                            <div class="position-absolute top-0 start-0 w-100 h-100 bg-gradient"></div>
                        </div>

                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-outline-secondary flex-fill" :disabled="micTesting"
                                @click="testMic">
                                <i class="bi bi-mic-fill me-2"></i>
                                {{ micTesting ? 'Test en cours...' : 'Tester micro' }}
                            </button>
                            <button type="button" class="btn btn-outline-secondary flex-fill" @click="toggleCamera">
                                <i class="bi bi-camera-video-fill me-2"></i>
                                {{ cameraOn ? 'Couper caméra' : 'Activer caméra' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const roomName = ref('')
const userName = ref('')

const videoRef = ref(null)
const stream = ref(null)
const micTesting = ref(false)
const cameraOn = ref(true)

const router = useRouter()

const emit = defineEmits(['join'])

const submit = () => {
    if (!roomName.value) {
        alert('Le nom du salon est obligatoire')
        return
    }

    const user = userName.value || 'Guest-' + Math.floor(Math.random() * 1000)

    // 🔹 Navigation vers Room.vue avec paramètre et query
    router.push(`/room/${roomName.value}?query=${user}`)
}

const startPreview = async () => {
    try {
        stream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        if (videoRef.value) {
            videoRef.value.srcObject = stream.value
        }
        cameraOn.value = stream.value.getVideoTracks().some(track => track.enabled)
    } catch (err) {
        console.error(err)
        alert("Impossible d'accéder à la caméra/micro : " + (err?.message || err))
        cameraOn.value = false
    }
}

const toggleCamera = () => {
    if (!stream.value) {
        startPreview()
        return
    }

    cameraOn.value = !cameraOn.value
    stream.value.getVideoTracks().forEach(track => {
        track.enabled = cameraOn.value
    })
}

const testMic = async () => {
    if (micTesting.value) return
    micTesting.value = true

    let micStream
    try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        alert('Micro détecté et actif.')
    } catch (err) {
        console.error(err)
        alert("Test micro impossible : " + (err?.message || err))
    } finally {
        if (micStream) {
            micStream.getTracks().forEach(t => t.stop())
        }
        micTesting.value = false
    }
}

const stopStream = () => {
    if (stream.value) {
        stream.value.getTracks().forEach(t => t.stop())
        stream.value = null
    }
}

onMounted(() => {
    startPreview()
})

onBeforeUnmount(() => {
    stopStream()
})

</script>

<style>
.object-fit-cover {
    object-fit: cover;
}

.bg-gradient {
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.15), transparent 35%);
}
</style>