<template>
  <section class="container">
    <div class="filters-box">
      <div class="search-row">
        <div class="search-input-wrap">
          <input
            :value="search"
            type="text"
            class="search-input"
            placeholder="Search tools..."
            @input="$emit('update:search', $event.target.value)"
          />
          <button
            v-if="search"
            type="button"
            class="search-clear"
            aria-label="Clear search"
            @click="$emit('update:search', '')"
          >
            ×
          </button>
        </div>

        <select
          class="control-select"
          aria-label="Game system"
          :value="system"
          @change="$emit('update:system', $event.target.value)"
        >
          <option value="all">All systems</option>
          <option v-for="sys in systems" :key="sys.name" :value="sys.name">
            {{ sys.name }}
          </option>
        </select>

        <select
          class="control-select"
          aria-label="Project stage"
          :value="stage"
          @change="$emit('update:stage', $event.target.value)"
        >
          <option value="all">Any stage</option>
          <option v-for="s in PROJECT_STAGES" :key="s.value" :value="s.value">{{ s.label }}</option>
          <option value="undetermined">{{ UNDETERMINED_LABEL }}</option>
        </select>

        <select
          class="control-select"
          aria-label="Sort by"
          :value="sort"
          @change="$emit('update:sort', $event.target.value)"
        >
          <option value="most_upvoted">Most upvoted</option>
          <option value="newest">Newest</option>
          <option value="name_asc">A–Z</option>
        </select>
      </div>

      <div class="checkbox-row">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="verifiedOnly"
            @change="$emit('update:verifiedOnly', $event.target.checked)"
          />
          <span>Verified listings only</span>
        </label>
        <label v-if="showAgnosticToggle" class="checkbox-label">
          <input
            type="checkbox"
            :checked="includeAgnostic"
            @change="$emit('update:includeAgnostic', $event.target.checked)"
          />
          <span>Include system-agnostic &amp; multi-system tools</span>
        </label>
      </div>

      <div class="filter-line">
        <button
          type="button"
          class="filter-tag"
          :class="{ active: selectedCategories.length === 0 }"
          @click="$emit('clear-categories')"
        >
          All
        </button>
        <button
          v-for="cat in categories"
          :key="cat.slug"
          type="button"
          class="filter-tag"
          :class="{ active: selectedCategories.includes(cat.slug) }"
          @click="$emit('toggle-category', cat.slug)"
        >
          {{ cat.name }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { PROJECT_STAGES, UNDETERMINED_LABEL } from '../projectStages.js';

const props = defineProps({
  categories: { type: Array, default: () => [] },
  systems: { type: Array, default: () => [] },
  search: { type: String, default: '' },
  selectedCategories: { type: Array, default: () => [] },
  system: { type: String, default: 'all' },
  stage: { type: String, default: 'all' },
  verifiedOnly: { type: Boolean, default: false },
  includeAgnostic: { type: Boolean, default: true },
  sort: { type: String, default: 'most_upvoted' },
});

defineEmits([
  'update:search',
  'toggle-category',
  'clear-categories',
  'update:system',
  'update:stage',
  'update:verifiedOnly',
  'update:includeAgnostic',
  'update:sort',
]);

const showAgnosticToggle = computed(
  () =>
    props.system !== 'all' &&
    props.system !== 'System-Agnostic' &&
    props.system !== 'Multi-System'
);
</script>
