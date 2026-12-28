// Cubism Core is proprietary. Load the pinned official build only on demand.
let corePromise
function loadCore() {
  if (!corePromise) {
    corePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js'
      script.crossOrigin = 'anonymous'
      script.referrerPolicy = 'no-referrer'
      script.integrity = 'sha384-MeKqhuhBpq1ZqqshjOzqDOQJ/00BuDVdnNeYgPKul9hmgROzmT17WkmUeFJ9Jlrb'
      script.onload = () => resolve(window.Live2DCubismCore)
      script.onerror = () => {
        script.remove()
        corePromise = null
        reject(new Error('Could not load Cubism Core'))
      }
      document.head.append(script)
    })
  }
  return corePromise
}

async function asset(file, signal) {
  const response = await fetch(file, { signal })
  if (!response.ok) throw new Error(file + ' ' + response.status)
  return response
}

export async function loadModel(canvas, signal, folder = 'daiyousei') {
  const read = name => asset('./' + folder + '/' + name, signal)
  const { FileReferences: files } = await (await read('Daiyousei.model3.json')).json()
  const [core, data, texture] = await Promise.all([
    loadCore(),
    read(files.Moc).then(response => response.arrayBuffer()),
    read(files.Textures[0]).then(response => response.blob()),
  ])
  signal.throwIfAborted()
  const bitmap = await createImageBitmap(texture, { premultiplyAlpha: 'premultiply' })
  let moc, model, renderer
  function dispose() {
    renderer?.dispose()
    model?.release()
    moc?._release()
  }
  try {
    signal.throwIfAborted()
    moc = core.Moc.fromArrayBuffer(data)
    if (!moc) throw new Error('Invalid Daiyousei MOC3')
    model = core.Model.fromMoc(moc)
    if (!model) throw new Error('Could not create Daiyousei model')
    const params = model.parameters
    renderer = makeRenderer(canvas, model, bitmap)
    return {
      dispose,
      draw(pose, dress) {
        for (const [i, name] of params.ids.entries()) {
          params.values[i] = pose[name] ?? params.defaultValues[i]
        }
        model.update()
        renderer.draw(dress)
      },
    }
  } catch (error) {
    dispose()
    throw error
  } finally {
    bitmap.close()
  }
}

// This rig uses one atlas, normal alpha blending and a fixed back-to-front order.
// Each eye white also writes a stencil value to clip its moving iris.
function makeRenderer(canvas, model, bitmap) {
  const gl = canvas.getContext('webgl2', { stencil: true, depth: false, antialias: false })
  if (!gl || !gl.getContextAttributes().stencil) throw new Error('WebGL 2 with stencil unavailable')
  const program = gl.createProgram()
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, '#version 300 es\n' + source)
    gl.compileShader(part)
    gl.attachShader(program, part)
    gl.deleteShader(part)
  }
  shader(gl.VERTEX_SHADER, `
    layout(location=0) in vec2 position;
    layout(location=1) in vec2 uv;
    uniform float scale;
    out vec2 texCoord;
    void main(){
      gl_Position = vec4(position * scale + vec2(0., -.06), 0., 1.);
      texCoord = vec2(uv.x, 1. - uv.y);
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D atlas;
    uniform float opacity;
    uniform vec3 dress;
    in vec2 texCoord;
    out vec4 color;
    void main(){
      color = texture(atlas, texCoord, -.35) * opacity;
      if (color.a < .02) discard;
      if (dress.r > 0.) {
        // Only the indigo fabric on the body mesh. Keep white sleeves and gold trim.
        float blue = color.b - max(color.r, color.g);
        float fabric = smoothstep(.035, .16, blue / color.a);
        color.rgb = mix(color.rgb, dress * color.b, fabric);
      }
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(message)
  }
  gl.useProgram(program)
  const { PixelsPerUnit, CanvasWidth } = model.canvasinfo
  gl.uniform1f(gl.getUniformLocation(program, 'scale'), 1.88 * PixelsPerUnit / CanvasWidth)
  const opacity = gl.getUniformLocation(program, 'opacity')
  const tint = gl.getUniformLocation(program, 'dress')
  const original = [0, 0, 0]
  const atlas = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, atlas)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.enable(gl.STENCIL_TEST)
  const d = model.drawables
  const buffers = []
  function buffer(target, data, usage = gl.STATIC_DRAW) {
    const handle = gl.createBuffer()
    buffers.push(handle)
    gl.bindBuffer(target, handle)
    gl.bufferData(target, data, usage)
    return handle
  }
  const masks = new Set(d.masks.flatMap(indices => [...indices]))
  const meshes = d.ids.map((_, i) => {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const positions = buffer(gl.ARRAY_BUFFER, d.vertexPositions[i].byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    buffer(gl.ARRAY_BUFFER, d.vertexUvs[i])
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0)
    buffer(gl.ELEMENT_ARRAY_BUFFER, d.indices[i])
    return { vao, positions, mask: d.masks[i][0], writes: masks.has(i) }
  })
  return {
    draw(dress) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT)
      meshes.forEach(({ vao, positions, mask, writes }, i) => {
        if (!d.opacities[i]) return
        gl.stencilFunc(mask == null ? gl.ALWAYS : gl.EQUAL, (mask ?? i) + 1, 255)
        gl.stencilOp(gl.KEEP, gl.KEEP, writes ? gl.REPLACE : gl.KEEP)
        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, positions)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.vertexPositions[i])
        gl.uniform1f(opacity, d.opacities[i])
        gl.uniform3fv(tint, dress && d.ids[i] === 'Body' ? dress : original)
        gl.drawElements(gl.TRIANGLES, d.indexCounts[i], gl.UNSIGNED_SHORT, 0)
      })
    },
    dispose() {
      for (const { vao } of meshes) gl.deleteVertexArray(vao)
      for (const handle of buffers) gl.deleteBuffer(handle)
      gl.deleteTexture(atlas)
      gl.deleteProgram(program)
    },
  }
}
