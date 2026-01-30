<template>
  <div class="slider-captcha" v-if="visible">
    <div class="mask" @click="close"></div>
    <div class="captcha-box">
      <div class="header">
        <span>请完成安全验证</span>
        <span class="close-btn" @click="close">×</span>
      </div>
      <div class="canvas-area">
        <canvas ref="bgCanvas" :width="width" :height="height"></canvas>
        <canvas ref="puzzleCanvas" :width="width" :height="height" class="puzzle-block"></canvas>
        <div class="refresh-icon" @click="reset">↻</div>
      </div>
      <div class="slider-area">
        <div class="slider-track">
          <div class="slider-mask" :style="{ width: sliderLeft + 'px' }"></div>
        </div>
        <div 
          class="slider-knob" 
          :style="{ left: sliderLeft + 'px' }"
          @mousedown="onMouseDown"
          @touchstart="onMouseDown"
        >
          <span>→</span>
        </div>
        <div class="slider-text" v-if="sliderLeft === 0">向右滑动填充拼图</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SliderCaptcha',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: Number,
      default: 320
    },
    height: {
      type: Number,
      default: 160
    },
    tolerance: {
      type: Number,
      default: 5
    }
  },
  emits: ['success', 'fail', 'close'],
  data() {
    return {
      sliderLeft: 0,
      isDragging: false,
      originX: 0,
      originY: 0,
      targetX: 0,
      img: null
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.$nextTick(() => {
          this.reset()
        })
      }
    }
  },
  methods: {
    initImg() {
      const img = new Image()
      img.crossOrigin = "Anonymous"
      img.src = `https://picsum.photos/${this.width}/${this.height}?random=${Math.random()}`
      img.onload = () => {
        this.img = img
        this.draw()
      }
      img.onerror = () => {
        // Fallback to gradient if image fails
        this.img = null
        this.draw()
      }
    },
    draw() {
      const bgCanvas = this.$refs.bgCanvas
      const puzzleCanvas = this.$refs.puzzleCanvas
      if (!bgCanvas || !puzzleCanvas) return
      const bgCtx = bgCanvas.getContext('2d')
      const puzzleCtx = puzzleCanvas.getContext('2d')
      
      // Clear
      bgCtx.clearRect(0, 0, this.width, this.height)
      puzzleCtx.clearRect(0, 0, this.width, this.height)
      
      // Random position
      // Piece size approx 40x40
      const pieceSize = 40
      const padding = 20
      
      // Target X must be in right half
      this.targetX = Math.floor(Math.random() * (this.width - pieceSize * 2 - padding)) + pieceSize + padding
      // Target Y
      const targetY = Math.floor(Math.random() * (this.height - pieceSize - padding * 2)) + padding
      
      this.originY = targetY

      // Draw Image to BG
      if (this.img) {
        bgCtx.drawImage(this.img, 0, 0, this.width, this.height)
      } else {
        bgCtx.fillStyle = '#f0f0f0'
        bgCtx.fillRect(0, 0, this.width, this.height)
        bgCtx.font = '20px Arial'
        bgCtx.fillStyle = '#999'
        bgCtx.fillText('Loading...', 20, 30)
      }

      // Draw Hole
      this.drawPuzzleShape(bgCtx, this.targetX, targetY, pieceSize, true)
      
      // Draw Piece
      // Clip the puzzle shape on puzzle canvas
      this.drawPuzzleShape(puzzleCtx, this.targetX, targetY, pieceSize, false)
      
      // We want the piece to be at x=0 initially for the "sliding" effect visual? 
      // Actually usually we draw the piece at x=0 and move the canvas?
      // Or we copy the image data from targetX to 0?
      
      // Better approach:
      // 1. Draw full image on hidden canvas or just use source image.
      // 2. On puzzleCanvas, clear rect.
      // 3. Clip path at (0, targetY) or (targetX, targetY)?
      // Standard way: The "piece" is an image chunk. 
      // We need to extract the image data from (targetX, targetY) and draw it at (0, targetY) or just standard "slide" is moving the piece horizontally.
      // Let's say the piece starts at Left=0.
      
      // Redo Puzzle Canvas:
      puzzleCtx.clearRect(0, 0, this.width, this.height)
      puzzleCtx.save()
      // Move to where we want the piece to START (x=0, y=targetY)
      // But we need to draw the shape path relative to 0
      this.drawPuzzlePath(puzzleCtx, 0, targetY, pieceSize)
      puzzleCtx.clip()
      
      // Draw the image shifted so that the content matches targetX
      // We want the content at (0, targetY) to be the content from (targetX, targetY)
      // So we draw image at (-targetX, 0)
      if (this.img) {
        puzzleCtx.drawImage(this.img, -this.targetX, 0, this.width, this.height)
      } else {
        puzzleCtx.fillStyle = '#ccc'
        puzzleCtx.fillRect(-this.targetX, 0, this.width, this.height)
      }
      puzzleCtx.restore()
      
      // Style the piece
      puzzleCtx.beginPath()
      this.drawPuzzlePath(puzzleCtx, 0, targetY, pieceSize)
      puzzleCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
      puzzleCtx.lineWidth = 2
      puzzleCtx.stroke()
      puzzleCtx.shadowColor = "black"
      puzzleCtx.shadowBlur = 10
    },
    drawPuzzleShape(ctx, x, y, size, isHole) {
      ctx.save()
      ctx.beginPath()
      this.drawPuzzlePath(ctx, x, y, size)
      
      if (isHole) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
        ctx.lineWidth = 1
        ctx.stroke()
      } else {
        // Just clipping usually
      }
      ctx.restore()
    },
    drawPuzzlePath(ctx, x, y, size) {
      ctx.moveTo(x, y)
      // Top bump
      ctx.lineTo(x + size / 2 - 5, y)
      ctx.arc(x + size / 2, y - 5, 5, 0.8 * Math.PI, 2.2 * Math.PI) // bump up
      ctx.lineTo(x + size, y)
      
      // Right bump
      ctx.lineTo(x + size, y + size / 2 - 5)
      ctx.arc(x + size + 5, y + size / 2, 5, 1.3 * Math.PI, 0.7 * Math.PI) // bump right
      ctx.lineTo(x + size, y + size)
      
      // Bottom
      ctx.lineTo(x, y + size)
      
      // Left
      ctx.lineTo(x, y)
    },
    reset() {
      this.sliderLeft = 0
      this.isDragging = false
      this.$refs.puzzleCanvas.style.left = '0px'
      this.initImg()
    },
    close() {
      this.$emit('close')
    },
    onMouseDown(e) {
      this.isDragging = true
      this.originX = e.clientX || e.touches[0].clientX
    },
    onMouseMove(e) {
      if (!this.isDragging) return
      const clientX = e.clientX || e.touches[0].clientX
      const moveX = clientX - this.originX
      if (moveX < 0 || moveX > this.width - 40) return
      
      this.sliderLeft = moveX
      this.$refs.puzzleCanvas.style.left = moveX + 'px'
    },
    onMouseUp() {
      if (!this.isDragging) return
      this.isDragging = false
      
      // Check
      if (Math.abs(this.sliderLeft - this.targetX) < this.tolerance) {
        this.$emit('success')
        this.close()
      } else {
        this.$emit('fail')
        // Animate back? or just reset
        setTimeout(() => {
          this.sliderLeft = 0
          this.$refs.puzzleCanvas.style.left = '0px'
        }, 500)
      }
    }
  },
  created() {
    window.addEventListener('mousemove', this.onMouseMove)
    window.addEventListener('mouseup', this.onMouseUp)
    window.addEventListener('touchmove', this.onMouseMove)
    window.addEventListener('touchend', this.onMouseUp)
  },
  beforeUnmount() {
    window.removeEventListener('mousemove', this.onMouseMove)
    window.removeEventListener('mouseup', this.onMouseUp)
    window.removeEventListener('touchmove', this.onMouseMove)
    window.removeEventListener('touchend', this.onMouseUp)
  }
}
</script>

<style scoped>
.slider-captcha {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mask {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0, 0, 0, 0.5);
}
.captcha-box {
  position: relative;
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  width: 352px; /* 320 + 32 */
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  user-select: none;
}
.header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  color: #333;
}
.close-btn {
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.canvas-area {
  position: relative;
  width: 320px;
  height: 160px;
  background: #f5f5f5;
  border-radius: 2px;
  overflow: hidden;
}
.puzzle-block {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
}
.refresh-icon {
  position: absolute;
  top: 5px;
  right: 5px;
  cursor: pointer;
  z-index: 3;
  color: #fff;
  font-size: 18px;
  text-shadow: 0 0 2px #000;
}
.slider-area {
  position: relative;
  margin-top: 10px;
  height: 40px;
  background: #f7f9fa;
  border: 1px solid #e4e7eb;
  border-radius: 2px;
}
.slider-track {
  height: 100%;
  background: #f7f9fa;
  position: relative;
}
.slider-mask {
  height: 100%;
  background: #d1e9fe;
  border: 1px solid #1991fa;
  border-right: 0;
}
.slider-knob {
  position: absolute;
  top: 0;
  left: 0;
  width: 40px;
  height: 38px;
  background: #fff;
  box-shadow: 0 0 3px rgba(0,0,0,0.3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #666;
  transition: background 0.2s;
}
.slider-knob:hover {
  background: #1991fa;
  color: #fff;
}
.slider-text {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
  pointer-events: none;
}
</style>
