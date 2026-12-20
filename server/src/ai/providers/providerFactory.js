/**
 * Salinity Shield AI — Provider Factory
 */

import { aiConfig, validateAIConfig } from './aiConfig.js'
import { OllamaProvider } from './OllamaProvider.js'
import { MockAIProvider } from './MockAIProvider.js'

let _cachedProvider = null

export function getAIProvider(forceReload = false) {
  if (_cachedProvider && !forceReload) return _cachedProvider
  validateAIConfig()
  if (aiConfig.provider === 'mock') {
    _cachedProvider = new MockAIProvider()
  } else {
    _cachedProvider = new OllamaProvider(aiConfig)
  }
  return _cachedProvider
}

export function getFallbackAIProvider() {
  validateAIConfig()
  if (!aiConfig.fallbackProvider || aiConfig.fallbackProvider === 'none') return null
  if (aiConfig.fallbackProvider === 'mock') return new MockAIProvider()
  if (aiConfig.fallbackProvider === 'ollama') return new OllamaProvider(aiConfig)
  return null
}

export function setAIProviderForTest(provider) {
  _cachedProvider = provider
}
