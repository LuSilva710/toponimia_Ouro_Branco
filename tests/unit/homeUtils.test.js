import { describe, it, expect } from 'vitest'
import {
  adaptRua,
  agruparRuasPorLetra,
  assetUrl,
  filtrarRuasPorQuery,
  idDetalhesRua,
  normalizePath,
  removerAcentos,
} from '@pages/Home/homeUtils.js'

const RUAS_FIXTURE = [
  {
    nome: 'Rua Amaro Lanari',
    detalhes: {
      bairro_id: 1,
      significado: 'Engenheiro e figura histórica ligada à siderurgia em Minas Gerais.',
      localizacao: 'Centro de Ouro Branco',
    },
  },
  {
    nome: 'Rua Paineira',
    detalhes: {
      bairro_id: 2,
      significado: 'Árvore nativa brasileira de flores rosadas.',
      localizacao: 'Bairro Belvedere',
    },
  },
  {
    nome: 'Avenida Patriótica',
    detalhes: {
      bairro_id: 1,
      significado: 'Referência ao sentimento cívico e histórico.',
      localizacao: 'Região Central',
    },
  },
]

describe('Unidade 2 — Utilitários do Dicionário de Ruas (homeUtils.js)', () => {
  it('CT-U06: filtrarRuasPorQuery retorna null para consultas vazias ou com menos de 2 caracteres (valor limite)', () => {
    expect(filtrarRuasPorQuery(RUAS_FIXTURE, '')).toBeNull()
    expect(filtrarRuasPorQuery(RUAS_FIXTURE, '   ')).toBeNull()
    expect(filtrarRuasPorQuery(RUAS_FIXTURE, 'a')).toBeNull()
  })

  it('CT-U07: filtrarRuasPorQuery encontra ruas ignorando acentos e caixa por nome, significado ou localização', () => {
    const porNome = filtrarRuasPorQuery(RUAS_FIXTURE, 'patriotica')
    expect(Object.keys(porNome)).toEqual(['Avenida Patriótica'])

    const porSignificado = filtrarRuasPorQuery(RUAS_FIXTURE, 'arvore')
    expect(Object.keys(porSignificado)).toEqual(['Rua Paineira'])

    const porLocalizacao = filtrarRuasPorQuery(RUAS_FIXTURE, 'belvedere')
    expect(Object.keys(porLocalizacao)).toEqual(['Rua Paineira'])

    const semMatch = filtrarRuasPorQuery(RUAS_FIXTURE, 'inexistente123')
    expect(semMatch).toEqual({})
  })

  it('CT-U08: agruparRuasPorLetra remove prefixo "Rua " e agrupa pela inicial maiúscula', () => {
    const mapa = {
      'Rua Amaro Lanari': { id: 1 },
      'Rua Paineira': { id: 2 },
      'Avenida Patriótica': { id: 3 },
    }
    const agrupado = agruparRuasPorLetra(mapa)
    expect(Object.keys(agrupado).sort()).toEqual(['A', 'P'])
    expect(agrupado.A.map((r) => r.nome)).toEqual(['Rua Amaro Lanari', 'Avenida Patriótica'])
    expect(agrupado.P.map((r) => r.nome)).toEqual(['Rua Paineira'])
  })

  it('CT-U09: normalizePath, assetUrl, idDetalhesRua, removerAcentos e adaptRua formatam dados corretamente', () => {
    expect(removerAcentos('Toponímia de Ouro Branco — Praça São José')).toBe(
      'Toponimia de Ouro Branco — Praca Sao Jose',
    )
    expect(normalizePath('  ./assets/img/centro.jpg  ')).toBe('img/centro.jpg')
    expect(normalizePath('')).toBe('')
    expect(assetUrl('https://exemplo.com/foto.png')).toBe('https://exemplo.com/foto.png')
    expect(assetUrl('/assets/foto.png')).toBe('/foto.png')
    expect(assetUrl('')).toBe('')
    expect(idDetalhesRua('Rua São José nº 10')).toBe('detalhes-rua-s-o-jos-n-10')

    const adaptada = adaptRua({
      id: 7,
      nome_oficial: 'Rua Ouro Preto',
      imagemhomenageado: 'img/op.jpg',
    })
    expect(adaptada.nome).toBe('Rua Ouro Preto')
    expect(adaptada.detalhes.imagemHomenageado).toBe('img/op.jpg')
    expect('imagemhomenageado' in adaptada.detalhes).toBe(false)
  })
})
