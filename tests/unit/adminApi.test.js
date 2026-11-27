import { describe, it, expect, vi } from 'vitest'

vi.mock('@lib/supabase.js', () => ({
  supabase: {
    from: vi.fn(),
    storage: { from: vi.fn() },
    rpc: vi.fn(),
    functions: { invoke: vi.fn() },
  },
}))

import { encontrarRuaPorNome, gerarSlug, normalizarNomeRua } from '@pages/Admin/adminApi.js'

describe('Unidade 5 — Utilitários do Painel Administrativo (adminApi.js)', () => {
  it('CT-U19: gerarSlug remove acentos, pontuações, hífens nas pontas e limita a 80 caracteres', () => {
    expect(gerarSlug('Rua São José do Operário!')).toBe('rua-sao-jose-do-operario')
    expect(gerarSlug('   ---Bairro 1º de Maio---  ')).toBe('bairro-1-de-maio')
    expect(gerarSlug('')).toBe('')

    const textoLongo = 'a'.repeat(120)
    expect(gerarSlug(textoLongo)).toHaveLength(80)
  })

  it('CT-U20: normalizarNomeRua padroniza espaços múltiplos, caixa e acentuação', () => {
    expect(normalizarNomeRua('  Rua   São   Sebastião  ')).toBe('rua sao sebastiao')
    expect(normalizarNomeRua(null)).toBe('')
  })

  it('CT-U21: encontrarRuaPorNome prioriza correspondência exata antes da parcial e trata vazio', () => {
    const ruas = [
      { id: 1, nome_oficial: 'Rua Amaro Lanari Júnior' },
      { id: 2, nome_oficial: 'Rua Amaro Lanari' },
      { id: 3, nome_oficial: 'Rua Paineira' },
    ]

    expect(encontrarRuaPorNome(ruas, '')).toBeNull()
    expect(encontrarRuaPorNome(ruas, 'rua amaro lanari')?.id).toBe(2)
    expect(encontrarRuaPorNome(ruas, 'Paineira')?.id).toBe(3)
    expect(encontrarRuaPorNome(ruas, 'Inexistente')).toBeNull()
  })
})
