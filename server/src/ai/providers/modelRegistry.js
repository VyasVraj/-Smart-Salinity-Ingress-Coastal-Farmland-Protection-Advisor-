/**
 * Salinity Shield AI — Open-Weight Model Registry
 *
 * Documents evaluated open-source models for local/self-hosted inference.
 */

export const MODEL_REGISTRY = {
  'qwen2.5:3b': {
    id: 'qwen2.5:3b',
    family: 'Qwen 2.5',
    license: 'Apache-2.0',
    licenseVerified: false,
    contextWindow: 32768,
    minRamGb: 4,
    recommendedVramGb: 3,
    multilingual: ['en', 'hi', 'gu'],
    notes: 'Fast, low-VRAM Apache-2.0 model; strong JSON adherence and multilingual support.',
  },
  'qwen2.5:7b': {
    id: 'qwen2.5:7b',
    family: 'Qwen 2.5',
    license: 'Apache-2.0',
    licenseVerified: false,
    contextWindow: 32768,
    minRamGb: 8,
    recommendedVramGb: 6,
    multilingual: ['en', 'hi', 'gu'],
    notes: 'Higher reasoning quality for 8 GB+ VRAM GPUs; Apache-2.0.',
  },
  'gemma3:4b': {
    id: 'gemma3:4b',
    family: 'Gemma 3',
    license: 'Gemma Terms of Use',
    licenseVerified: false,
    contextWindow: 128000,
    minRamGb: 6,
    recommendedVramGb: 4,
    multilingual: ['en', 'hi', 'gu'],
    notes: 'Strong multilingual & agricultural reasoning; subject to Gemma license.',
  },
  'llama3.2:3b': {
    id: 'llama3.2:3b',
    family: 'Llama 3.2',
    license: 'Llama 3.2 Community License',
    licenseVerified: false,
    contextWindow: 128000,
    minRamGb: 4,
    recommendedVramGb: 3,
    multilingual: ['en', 'hi'],
    notes: 'Lightweight English/Hindi model; weaker Gujarati script fidelity than Qwen 2.5.',
  },
}

export function getModelInfo(modelId) {
  return MODEL_REGISTRY[modelId] || {
    id: modelId,
    family: 'Custom',
    license: 'User-configured',
    contextWindow: 8192,
    multilingual: ['en'],
    notes: 'Custom Ollama model configured via OLLAMA_MODEL.',
  }
}
