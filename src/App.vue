<template>
  <div>
    <Renderer ref="renderer" antialias resize="window" @ready="onReady">
      <Camera :position="{ z: 15 }" />
      <Scene background="#0f0f23">
        <AmbientLight intensity="0.2" />
        <PointLight :position="{ x: 10, y: 10, z: 10 }" intensity="1" />
        <PointLight :position="{ x: -10, y: 5, z: -10 }" intensity="0.5" color="#64b5f6" />
        
        <!-- Box -->
        <Box :size="2" :position="{ z: -5 }" ref="boxRef">
          <StandardMaterial color="#ff6b6b" :props="{ metalness: 0.5, roughness: 0.3 }" />
        </Box>
        
        <!-- Green Box -->
        <Box :size="1" :position="{ x: 3, y: 1 }" ref="boxRef2">
          <StandardMaterial color="#42b883" :props="{ metalness: 0.3, roughness: 0.4 }" />
        </Box>
      </Scene>
    </Renderer>
    
    <div class="controls">
      <h3>3D Scene</h3>
      <div class="control-group">
        <p>✅ 核心渲染已修复!</p>
        <p>你应该能看到3D物体了</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { AmbientLight, Box, Camera, StandardMaterial, PointLight, Renderer, Scene } from './export'

export default defineComponent({
  components: {
    AmbientLight,
    Box,
    Camera,
    StandardMaterial,
    PointLight,
    Renderer,
    Scene,
  },
  setup() {
    const boxRef = ref<any>(null)
    const boxRef2 = ref<any>(null)
    
    const onReady = (renderer: any) => {
      console.log('Renderer ready!')
      renderer.onBeforeRender(() => {
        if (boxRef.value && boxRef.value.mesh) {
          boxRef.value.mesh.rotation.y += 0.01
        }
        if (boxRef2.value && boxRef2.value.mesh) {
          boxRef2.value.mesh.rotation.x += 0.015
          boxRef2.value.mesh.rotation.y += 0.01
        }
      })
    }
    
    return { boxRef, boxRef2, onReady }
  }
})
</script>

<style>
body, html {
  margin: 0;
  padding: 0;
  overflow: hidden;
  font-family: Arial, sans-serif;
}
canvas {
  display: block;
}
.controls {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 20px;
  border-radius: 10px;
  min-width: 300px;
  z-index: 100;
}
.controls h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
}
.control-group {
  margin-bottom: 15px;
}
.control-group p {
  margin: 3px 0;
  font-size: 12px;
  line-height: 1.4;
}
</style>
