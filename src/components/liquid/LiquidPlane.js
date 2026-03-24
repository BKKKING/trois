import { defineComponent, watch, inject, onMounted, onUnmounted } from 'vue'
import { DoubleSide, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three'
import LiquidEffect from './LiquidEffect.js'

const RendererInjectionKey = Symbol('Renderer')

export default defineComponent({
  props: {
    width: { type: Number, default: 10 },
    height: { type: Number, default: 10 },
    widthSegments: { type: Number, default: 200 },
    heightSegments: { type: Number, default: 200 },
    color: { type: [Number, String], default: '#ffffff' },
    metalness: { type: Number, default: 0.75 },
    roughness: { type: Number, default: 0.25 },
    position: { type: Object, default: () => ({ x: 0, y: 0, z: 0 }) },
    rotation: { type: Object, default: () => ({ x: 0, y: 0, z: 0 }) },
  },
  setup() {
    const renderer = inject(RendererInjectionKey)
    return { renderer }
  },
  data() {
    return {
      mesh: null,
      liquidEffect: null,
      material: null,
      geometry: null,
    }
  },
  mounted() {
    if (!this.renderer) {
      console.error('Renderer not found for LiquidPlane')
      return
    }

    this.liquidEffect = new LiquidEffect(this.renderer.renderer)
    this.renderer.onMounted(() => {
      this.liquidEffect.renderer = this.renderer.renderer
      this.renderer.onBeforeRender(this.update)
    })

    this.material = new MeshStandardMaterial({
      color: this.color, 
      side: DoubleSide, 
      metalness: this.metalness, 
      roughness: this.roughness,
      transparent: true, 
      opacity: 0.8,
      onBeforeCompile: shader => {
        shader.uniforms.hmap = { value: this.liquidEffect.hMap.texture }
        shader.vertexShader = "uniform sampler2D hmap;\n" + shader.vertexShader
        const token = '#include <begin_vertex>'
        const customTransform = `
          vec3 transformed = vec3(position);
          vec4 info = texture2D(hmap, uv);
          vNormal = vec3(info.b, sqrt(1.0 - dot(info.ba, info.ba)), info.a).xzy;
          transformed.z = 20. * info.r;
        `
        shader.vertexShader = shader.vertexShader.replace(token, customTransform)
      },
    })
    
    watch(() => this.metalness, (value) => { this.material.metalness = value })
    watch(() => this.roughness, (value) => { this.material.roughness = value })
    watch(() => this.color, (value) => { this.material.color.set(value) })

    this.geometry = new PlaneGeometry(this.width, this.height, this.widthSegments, this.heightSegments)
    this.mesh = new Mesh(this.geometry, this.material)
    
    // 设置位置和旋转
    this.mesh.position.set(this.position.x, this.position.y, this.position.z)
    this.mesh.rotation.set(this.rotation.x, this.rotation.y, this.rotation.z)
    
    // 添加到场景
    if (this.renderer.scene) {
      this.renderer.scene.add(this.mesh)
    }
  },
  beforeUnmount() {
    if (this.renderer) {
      this.renderer.offBeforeRender(this.update)
    }
    if (this.mesh && this.renderer.scene) {
      this.renderer.scene.remove(this.mesh)
      this.geometry.dispose()
      this.material.dispose()
    }
  },
  methods: {
    update() {
      if (this.liquidEffect) {
        this.liquidEffect.update()
      }
    },
  },
  render() {
    return null
  }
})
