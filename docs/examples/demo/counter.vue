<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div class="demo-counter">
    <button type="button" class="primary" @click="count++">
      count: {{ count }}
    </button>
    <button type="button" class="ghost" @click="count = 0">重置</button>
  </div>
</template>

<style scoped>
.demo-counter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.primary,
.ghost {
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.primary {
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.ghost {
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
}
</style>
