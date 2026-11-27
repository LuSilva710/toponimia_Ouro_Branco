import { describe, it, expect } from 'vitest'
import {
  IDS_TAXES,
  OUTRO,
  TAXES,
  corTaxe,
  normalizarTaxe,
  rotuloTaxe,
  taxe,
  taxesPorNatureza,
} from '@lib/taxonomiaDick.js'

describe('Unidade 1 — Taxonomia Toponímica de Dick (taxonomiaDick.js)', () => {
  it('CT-U01: normaliza variações de acento, caixa, espaços e plurais para o id da taxe', () => {
    expect(normalizarTaxe('Corotopônimo')).toBe('corotoponimo')
    expect(normalizarTaxe('  ANTROPOTOPÔNIMOS \n')).toBe('antropotoponimo')
    expect(normalizarTaxe('fito-topônimo')).toBe('fitotoponimo')
    expect(normalizarTaxe('hagiotoponimo')).toBe('hagiotoponimo')
  })

  it('CT-U02: converte sinônimos históricos da taxonomia de Dick', () => {
    expect(normalizarTaxe('Nootopônimo')).toBe('animotoponimo')
    expect(normalizarTaxe('Odotopônimo')).toBe('hodotoponimo')
  })

  it('CT-U03: retorna "outro" para valores nulos, vazios ou fora da taxonomia', () => {
    expect(normalizarTaxe(null)).toBe(OUTRO.id)
    expect(normalizarTaxe(undefined)).toBe(OUTRO.id)
    expect(normalizarTaxe('')).toBe(OUTRO.id)
    expect(normalizarTaxe('categoria_inexistente')).toBe(OUTRO.id)
  })

  it('CT-U04: retorna rótulo acentuado, cor padrão e cor sobrescrita por paleta', () => {
    expect(rotuloTaxe('fitotoponimo')).toBe('Fitotopônimo')
    expect(rotuloTaxe('outro')).toBe(OUTRO.nome)
    expect(rotuloTaxe('')).toBe(OUTRO.nome)
    expect(rotuloTaxe('custom')).toBe('Custom')

    expect(corTaxe('fitotoponimo')).toBe('#109655')
    expect(corTaxe('fitotoponimo', { fitotoponimo: '#16a34a' })).toBe('#16a34a')
    expect(corTaxe('desconhecida')).toBe(OUTRO.cor)
  })

  it('CT-U05: consulta taxe por id e agrupa corretamente por natureza física e antropocultural', () => {
    expect(taxe('hidrotoponimo')?.natureza).toBe('fisica')
    expect(taxe('inexistente')).toBeNull()
    expect(IDS_TAXES.at(-1)).toBe(OUTRO.id)

    const grupos = taxesPorNatureza()
    expect(grupos).toHaveLength(2)
    expect(grupos[0].natureza).toBe('fisica')
    expect(grupos[0].taxes).toHaveLength(11)
    expect(grupos[1].natureza).toBe('antropocultural')
    expect(grupos[1].taxes).toHaveLength(18)
    expect(grupos[0].taxes.length + grupos[1].taxes.length).toBe(TAXES.length)
  })
})
