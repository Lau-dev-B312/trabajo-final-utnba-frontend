const BLOCKED_WORDS = [
  'puto', 'puta', 'pelotudo', 'pelotuda', 'boludo', 'boluda',
  'forro', 'forra', 'garca', 'cagon', 'cagona', 'mierda',
  'concha', 'pija', 'verga', 'chota', 'ortiva', 'idiota',
  'imbecil', 'estupido', 'estupida', 'tarado', 'tarada',
  'hdp', 'hijodeputa', 'malparido', 'bastardo', 'culo',
  'maricon', 'mogolico', 'retrasado', 'fuck', 'shit', 'bitch', 'asshole'
]

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function containsProfanity(text) {
  const normalized = normalizeText(text)
  const words = normalized.split(/[^a-z0-9]+/).filter(Boolean)
  return words.some((word) => BLOCKED_WORDS.includes(word))
}

export function validateTitleFrontend(title) {
  const trimmed = String(title || '').trim()
  if (trimmed.length < 2) {
    return 'El nombre del material debe tener al menos 2 caracteres.'
  }
  if (/\d/.test(trimmed)) {
    return 'El nombre del material no puede contener números.'
  }
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s.,-]+$/.test(trimmed)) {
    return 'El nombre no puede contener caracteres especiales (solo letras, espacios, puntos, comas o guiones).'
  }
  if (containsProfanity(trimmed)) {
    return 'El nombre contiene palabras inapropiadas o insultos.'
  }
  return null
}

export function validateTextFrontend(text, label = 'La descripción') {
  if (!text) return null
  if (containsProfanity(text)) {
    return `${label} contiene palabras inapropiadas o insultos.`
  }
  return null
}

/**
 * Valida tipo, peso, resolución, nombre de archivo y heurística básica de contenido
 * sobre el canvas antes de devolver un Data URL comprimido en JPEG.
 */
export function processAndModerateImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No se seleccionó ningún archivo.'))
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      reject(new Error('Formato no permitido. Subí una imagen JPG, PNG o WebP.'))
      return
    }

    if (file.size > 4 * 1024 * 1024) {
      reject(new Error('La imagen supera los 4 MB permitidos.'))
      return
    }

    if (containsProfanity(file.name)) {
      reject(new Error('El nombre del archivo contiene palabras inapropiadas.'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('El archivo no es una imagen válida o está dañado.'))
      img.onload = () => {
        if (img.width < 100 || img.height < 100) {
          reject(new Error('La imagen es demasiado pequeña (mínimo 100x100 píxeles).'))
          return
        }

        const maxDim = 800
        let targetW = img.width
        let targetH = img.height
        if (targetW > maxDim || targetH > maxDim) {
          const ratio = Math.min(maxDim / targetW, maxDim / targetH)
          targetW = Math.round(targetW * ratio)
          targetH = Math.round(targetH * ratio)
        }

        const canvas = document.createElement('canvas')
        canvas.width = targetW
        canvas.height = targetH
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, targetW, targetH)

        // Moderación automática básica: porcentaje de píxeles en rango piel (YCbCr)
        const { data } = ctx.getImageData(0, 0, targetW, targetH)
        let sampled = 0
        let skinPixels = 0
        const step = 4 * 8 // muestreo rápido cada 8 píxeles
        for (let i = 0; i < data.length; i += step) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b
          if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && r > 95 && g > 40 && b > 20) {
            skinPixels += 1
          }
          sampled += 1
        }

        const skinRatio = sampled > 0 ? skinPixels / sampled : 0
        if (skinRatio > 0.52) {
          reject(
            new Error(
              'La imagen fue rechazada por la moderación automática. Subí una foto clara del metal o lote.'
            )
          )
          return
        }

        const dataUrl = canvas.toDataURL('image/jpeg', 0.78)
        if (dataUrl.length > 340000) {
          resolve(canvas.toDataURL('image/jpeg', 0.55))
          return
        }
        resolve(dataUrl)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
