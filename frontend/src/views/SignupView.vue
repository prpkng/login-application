<script setup lang="ts">
import '../assets/components.css'
import { CircleUserRound, Mail, KeyRound } from 'lucide-vue-next'
import FormInput from '../components/FormInput.vue'
import { onMounted, reactive, ref } from 'vue'
import { getCurrentUser, sendRegisterCredentials, type RegistrationError } from '@/comms'
import router from '@/router'

const username = ref('')
const email = ref('')
const password = ref('')
const confirm_password = ref('')

const validStates = ref([true, true, true, true])

const serverValidations = reactive({
    username: '',
    email: '',
    password: '',
})

const checkValid = () =>
    validStates.value.every((v) => v) &&
    username.value != '' &&
    email.value != '' &&
    password.value != '' &&
    confirm_password.value != ''

const validateUsername = (value: string) => {
    if (value.length > 16) {
        return 'Usernames should not be longer than 16 characters!'
    }

    if (value.includes('@')) {
        return "Usernames can't contain '@'!"
    }

    return null
}

const validateEmail = (value: string) => {
    if (!value.includes('@')) {
        return 'The inserted email is not valid!'
    } else if (!value.split('@')[1]?.includes('.')) {
        return "The inserted email hasn't a valid domain"
    }

    return null
}

const validatePassword = (value: string) => {
    if (value.length < 6 || value.length > 20) {
        return 'The password length must be between 6-20 characters!'
    }
    return null
}

const validateConfirmPassword = (value: string) => {
    if (value !== password.value) {
        return "The passwords don't match!"
    }

    return null
}

function updateServerValidations(error: RegistrationError) {
    if (!['username', 'email', 'password'].includes(error.context)) {
        throw new Error(`Unexpected error context: ${error.context}`)
    }

    serverValidations[error.context] = error.message
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const onSubmitClick = async (_payload: PointerEvent) => {
    if (!checkValid()) return

    serverValidations.username = ''
    serverValidations.email = ''
    serverValidations.password = ''

    const result = await sendRegisterCredentials({
        username: username.value,
        email: email.value,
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
        <h1>Sign up</h1>

        <FormInput
            inputId="username"
            :icon="CircleUserRound"
            autocomplete="username"
            v-model="username"
            v-model:valid="validStates[0]"
            v-model:validOverride="serverValidations.username"
            :validation="validateUsername"
        />
        <FormInput
            inputId="email"
            :icon="Mail"
            autocomplete="email"
            v-model="email"
            v-model:valid="validStates[1]"
            v-model:validOverride="serverValidations.email"
            :validation="validateEmail"
        />
        <FormInput
            inputId="password"
            :icon="KeyRound"
            autocomplete="new-password"
            type="password"
            v-model="password"
            v-model:valid="validStates[2]"
            v-model:validOverride="serverValidations.password"
            :validation="validatePassword"
        />
        <FormInput
            inputId="password"
            :icon="KeyRound"
            autocomplete="new-password"
            type="password"
            v-model:valid="validStates[3]"
            v-model="confirm_password"
            placeholder="Confirm your password..."
            :validation="validateConfirmPassword"
        />

        <p>Already have an account? <RouterLink to="/login">Log-in</RouterLink></p>

        <button
            type="submit"
            class="submit-button"
            :class="checkValid() ? 'valid' : ''"
            @click="onSubmitClick"
        >
            Sign Up
        </button>

        <!-- <p>Don't have an account? <RouterLink to="/signup">Sign-up</RouterLink></p> -->
    </div>
</template>
