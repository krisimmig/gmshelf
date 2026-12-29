<template>
  <div ref="rootRef" class="multi-select">
    <button
      :id="id"
      ref="triggerRef"
      type="button"
      class="control-select multi-select-trigger"
      :class="{ active: modelValue.length > 0 }"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <span class="multi-select-label">{{ summaryText }}</span>
      <span class="multi-select-caret" aria-hidden="true">▾</span>
    </button>

    <div v-if="open" class="multi-select-menu" role="listbox" aria-multiselectable="true">
      <label
        v-for="opt in normalizedOptions"
        :key="opt.value"
        class="multi-select-option"
      >
        <input
          type="checkbox"
          :checked="modelValue.includes(opt.value)"
          @change="toggle(opt.value)"
        />
        <span>{{ opt.label }}</span>
      </label>

      <div v-if="modelValue.length > 0" class="multi-select-footer">
        <button type="button" class="text-link" @click="$emit('update:modelValue', [])">
          Clear
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  id: { type: String, default: undefined },
  options: { type: Array, default: () => [] },
  modelValue: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'Any' },
});

const emit = defineEmits(['update:modelValue']);

const open = ref(false);
const rootRef = ref(null);
const triggerRef = ref(null);

const normalizedOptions = computed(() =>
  props.options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : { value: o.value, label: o.label }
  )
);

const summaryText = computed(() => {
  if (!props.modelValue.length) return props.placeholder;
  const firstVal = props.modelValue[0];
  const firstOpt = normalizedOptions.value.find((o) => o.value === firstVal);
  const firstLabel = firstOpt ? firstOpt.label : firstVal;
  if (props.modelValue.length === 1) return firstLabel;
  return `${firstLabel} +${props.modelValue.length - 1}`;
});

function toggle(value) {
  const next = props.modelValue.includes(value)
    ? props.modelValue.filter((v) => v !== value)
    : [...props.modelValue, value];
  emit('update:modelValue', next);
}

function handleDocumentClick(e) {
  if (open.value && rootRef.value && !rootRef.value.contains(e.target)) {
    open.value = false;
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && open.value) {
    open.value = false;
    triggerRef.value?.focus();
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick);
  document.removeEventListener('keydown', handleKeydown);
});
</script>
