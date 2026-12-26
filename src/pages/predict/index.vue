<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'

// Keep links saved before the two tabs were merged working.
onLoad(() => uni.redirectTo({ url: '/pages/chat/index?topic=predict' }))
</script>

<template><view /></template>
