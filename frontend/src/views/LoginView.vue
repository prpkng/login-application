<script setup lang="ts">
import '../assets/components.css'
import { CircleUserRound, Mail, KeyRound } from 'lucide-vue-next'
import FormInput from '../components/FormInput.vue'
import { onMounted, reactive, ref } from 'vue'
import { getCurrentUser, sendLoginCredentials, type LoginError } from '@/comms'
import router from '@/router'

const usernameEmail = ref('')
const password = ref('')

const isUsername = ref(true)

const validStates = ref([true, true])

const serverValidations = reactive({
    usernameEmail: '',
    password: '',
})

const checkValid = () =>
    validStates.value.every((v) => v) && usernameEmail.value != '' && password.value != ''

const validateUsernameEmail = (value: string) => {
    isUsername.value = !value.includes('@')

    if (isUsername.value) {
        if (value.length > 16) {
            return 'Username should not be longer than 16 characters!'
        }
    } /** It's an email!! */ else {
        if (!value.split('@')[1]?.includes('.')) {
            return "The inserted email hasn't a valid domain"
        }
    }

    return null
}

function updateServerValidations(error: LoginError) {
    switch (error.context) {
        case 'username':
        case 'email':
            serverValidations.usernameEmail = error.message
            break
        case 'password':
            serverValidations.password = error.message
            break
        default:
            throw new Error(`Unexpected error context: ${error.context}`)
    }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const onSubmitClick = async (_payload: PointerEvent) => {
    if (!checkValid()) return

    serverValidations.usernameEmail = ''
    serverValidations.password = ''

    const result = await sendLoginCredentials({
        username: isUsername.value ? usernameEmail.value : null,
        email: !isUsername.value ? usernameEmail.value : null,
        password: password.value,
    })

    if (result.success) {
        router.push('/home')
        return
    }

    updateServerValidations(result.error!)
}

onMounted(async () => {
    if ((await getCurrentUser()) != null) {
        console.log('Already logged in!')
        router.push('/home')
    }
})
</script>

<template>
    <div class="cascade-form">
        <h1>Log in</h1>

        <FormInput
            inputId="username-email"
            name="Username or Email"
            :icon="isUsername ? CircleUserRound : Mail"
            autocomplete="username-email"
            v-model="usernameEmail"
            v-model:valid="validStates[0]"
            v-model:validOverride="serverValidations.usernameEmail"
            :validation="validateUsernameEmail"
        />
        <FormInput
            inputId="password"
            :icon="KeyRound"
            autocomplete="new-password"
            type="password"
            v-model="password"
            v-model:valid="validStates[1]"
            v-model:validOverride="serverValidations.password"
        />
        <p>Doesn't have an account? <RouterLink to="/signup">Sign-up</RouterLink></p>

        <button
            type="submit"
            class="submit-button"
            :class="checkValid() ? 'valid' : ''"
            @click="onSubmitClick"
        >
            Log In
        </button>
    </div>
</template>
