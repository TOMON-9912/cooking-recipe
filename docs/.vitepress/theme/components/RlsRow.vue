<script setup lang="ts">
import { computed, useSlots } from "vue";

const props = defineProps<{
  operation: "SELECT" | "INSERT" | "UPDATE" | "DELETE";
}>();

const slots = useSlots();
const hasSql = computed(() => Boolean(slots.sql));
const badgeClass = computed(() => `rls-op-badge--${props.operation.toLowerCase()}`);
</script>

<template>
  <div class="rls-row" role="row">
    <div class="rls-col-op" role="cell">
      <span class="rls-op-badge" :class="badgeClass">{{ operation }}</span>
    </div>
    <div class="rls-col-cond" role="cell">
      <slot name="condition" />
    </div>
    <div class="rls-col-sql" role="cell">
      <slot v-if="hasSql" name="sql" />
      <span v-else class="rls-no-policy">ポリシーなし</span>
    </div>
  </div>
</template>
