<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import '../assets/components.css'

import { type LucideIcon } from 'lucide-vue-next'

interface Props {
    inputId: string
    icon: LucideIcon
    name?: string | undefined
    type?: 'text' | 'password'
    autocomplete: string
    required?: boolean
    validation?: ((value: string) => string | null) | undefined
    placeholder?: string | undefined
}

const props = defineProps<Props>()

const isValid = defineModel<boolean>('valid', { default: true })
const overrideValidation = defineModel<string>('valid-override', { default: '' })
const errorMessage = ref('')

const inputRef = useTemplateRef('input')
const valueModel = defineModel<string>({ required: true })

function validateValue(val: string) {
    if (overrideValidation.value != '') {
        isValid.value = false
        errorMessage.value = overrideValidation.value
        return
    }
    if (props.validation) {
        const error = props.validation(val)
        if (error != null) {
            isValid.value = false
            errorMessage.value = error
        } else {
            isValid.value = true
        }
        return
    }

    isValid.value = true
}

watch(() => overrideValidation.value, validateValue)
watch(() => valueModel.value, validateValue)

const toSpacedPascalCase = (str: string) =>
    str
        .replace(/[^a-zA-Z0-9 ]/g, ' ') // Replace non-alphanumeric characters (except spaces) with spaces
        .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
        .trim() // Remove leading/trailing spaces
        .split(' ') // Split the string into an array of words
        .map((word) => {
            if (word.length === 0) {
                return ''
            }
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() // Capitalize first letter, lowercase rest
        })
        .join(' ') // Join the words back with spaces
</script>

<template>
    <fieldset class="form-input" :class="`${isValid ? '' : 'error'}`">
        <legend>{{ props.name ?? toSpacedPascalCase(inputId) }}</legend>
        <component :is="props.icon" class="input-icon" @click="inputRef?.select()" />
        <input
            :type="props.type"
            :name="props.inputId"
            :id="props.inputId"
            :autocomplete="props.autocomplete"
            v-model="valueModel"
            ref="input"
            :placeholder="props.placeholder ?? `Insert your ${props.inputId} here...`"
            @input="(_) => (overrideValidation = '')"
        />
        <span v-if="!isValid" class="error-message">{{ errorMessage }}</span>
    </fieldset>
</template>
