<script setup lang="ts">
export type ButtonVariant='primary' | 'secondary' | 'outline' | 'danger'
export type ButtonSize='sm' | 'md' | 'lg'
interface Props{
    variant?: ButtonVariant
    type?:'button' | 'submit' | 'reset'
    disabled?:boolean
    fullwidth?:boolean
    size?:ButtonSize
}
const props = withDefaults(defineProps<Props>(),{
    variant:'primary',
    type:'button',
    disabled:false,
    fullwidth:false,
    

})
const variantClasses: Record<ButtonVariant,string>={
    primary:'bg-blue-950 text-white hover:bg-blue-900 active:bg-blue-700 focus:ring-blue-300/40 rounded-sm',
    secondary:'bg-green-700 text-white hover:bg-green-600 active:bg-green-700 focus:ring-green-300/40 rounded-sm',
    outline:'border bg-gray-200 border-gray-500  text-gray-700 hover:bg-gray-100 active:bg-gray-200 focus:ring-gray-300/30 rounded-sm',
    danger:'bg-red-500 text-white hover:bg-red-600 focus:ring-red-300/40 rounded-sm'
}
const SizeButtonClasses:Record<ButtonSize,string>={
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-base',
}   
</script>
<template>
    <button 
    :type='props.type'
    :disabled='props.disabled'
    :fullwidth="props.fullwidth"
    :class="[variantClasses[props.variant],
            props.disabled ? 'pointer-events-none cursor-not-allowed opacity-50':'cursor-pointer'
]"
    >
    <slot />
    </button>
</template>
