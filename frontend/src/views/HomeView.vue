<script setup lang="ts">
import { getCurrentUser, logout, type IUser } from '@/comms'
import router from '@/router'
import { ref } from 'vue'

// import { useRouter, type Router } from 'vue-router'

// const router: Router = useRouter()

const info = ref<IUser>({
    id: '',
    username: '',
    email: '',
})

const checkForAuthentication = async () => {
    const user = await getCurrentUser()

    const authenticated = user != null

    if (authenticated) {
        info.value = user
        return
    }

    router.push('login')
}

const signOut = async () => {
    await logout()

    router.push('login')
}

checkForAuthentication()
</script>

<template>
    <div>
        <h1>Home View</h1>

        <p>Username: {{ info.username }}</p>
        <p>Email: {{ info.email }}</p>
        <p>User ID: {{ info.id }}</p>

        <a @click="signOut">Sign Out</a>
    </div>
</template>
