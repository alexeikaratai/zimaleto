<script setup lang="ts">
import { crystal, dot, drift, Snowfall } from "@zimaleto/zima-vue";
import { ref } from "vue";

const shapes = [dot, { shape: crystal, weight: 0.3 }];
const isPaused = ref(false);
</script>

<template>
    <!-- Snow inside the header: the canvas fills it, and the snow piles up at its bottom. -->
    <header class="hero">
        <h1>Let it snow</h1>
        <button
            type="button"
            @click="isPaused = !isPaused"
        >
            {{ isPaused ? "Start" : "Stop" }}
        </button>
        <Snowfall
            :density="0.4"
            :shapes="shapes"
            :ground="drift({ depth: 32 })"
            :paused="isPaused"
        />
    </header>
</template>
