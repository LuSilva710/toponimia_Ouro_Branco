import { describe, it, expect } from 'vitest'
import {
  buildBairroStats,
  buildGeneroData,
  buildProgressoPesquisa,
  buildTimelineData,
  buildWaffleData,
  buildWordCloudItems,
  computeSummary,
  nomeCurtoBairro,
  normalizarGenero,
  resolverDecada,
} from '@pages/Estatisticas/statsUtils.js'

const RUAS_STATS = [
  {
    id: 1,
    bairro_id: 1,
    bairros: { nome: 'Bairro Centro' },
    nome_oficial: 'Rua Amaro Lanari',
    categoria_toponimica: 'Antropotopônimo',
    genero_homenageado: 'Masculino',
    decada_nomeacao: 1987,
    legislacao: 'Lei 412/1987',
    significado: 'Engenheiro histórico da implantação siderúrgica em Ouro Branco.',
    lat: -20.518,
    lng: -43.692,
    imagem: 'img/amaro.jpg',
  },
  {
    id: 2,
    bairro_id: 1,
    bairros: { nome: 'Bairro Centro' },
    nome_oficial: 'Rua Maria Auxiliadora',
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'Feminina',
    decada_nomeacao: null,
    legislacao: 'Lei Municipal nº 220 de 1984',
    significado: 'Educadora ouro-branquense dedicada à alfabetização.',
    lat: -20.519,
    lng: -43.693,
    imagemhomenageado: 'img/maria.jpg',
  },
  {
    id: 3,
    bairro_id: 2,
    bairros: { nome: 'Bairro Belvedere' },
    nome_oficial: 'Rua Paineira',
    categoria_toponimica: 'Fitotopônimo',
    genero_homenageado: 'neutro',
    decada_nomeacao: 1995,
    legislacao: '',
    significado: 'Árvore ornamental típica da flora brasileira.',
    lat: null,
    lng: null,
  },
  {
    id: 4,
    bairro_id: 2,
    bairros: { nome: 'Bairro Belvedere' },
    nome_oficial: 'Rua Sem Dados',
    categoria_toponimica: '',
    genero_homenageado: '',
    decada_nomeacao: 2050,
    legislacao: '',
    significado: 'Curto',
    lat: null,
    lng: null,
  },
]

describe('Unidade 4 — Cálculos Estatísticos Toponímicos (statsUtils.js)', () => {
  it('CT-U15: resolverDecada converte ano direto, extrai ano da legislação e rejeita anos > 2020', () => {
    expect(resolverDecada({ decada_nomeacao: 1987 })).toBe(1980)
    expect(resolverDecada({ decada_nomeacao: 2020 })).toBe(2020)
    expect(resolverDecada({ decada_nomeacao: 2021 })).toBeNull()
    expect(resolverDecada({ decada_nomeacao: 2050 })).toBeNull()
    expect(resolverDecada({ decada_nomeacao: 1750 })).toBe(1750)
    expect(resolverDecada({ decada_nomeacao: '', legislacao: 'Lei 102/1975' })).toBe(1970)
    expect(resolverDecada({ decada_nomeacao: null, legislacao: 'Decreto de 2025' })).toBeNull()
    expect(resolverDecada({ decada_nomeacao: 'invalido', legislacao: 'Sem ano' })).toBeNull()
  })

  it('CT-U16: normalizarGenero classifica masculino, feminino, neutro e retorna null para vazio', () => {
    expect(normalizarGenero('Feminina')).toBe('feminino')
    expect(normalizarGenero('  MASCULINO ')).toBe('masculino')
    expect(normalizarGenero('não se aplica')).toBe('neutro')
    expect(normalizarGenero('')).toBeNull()
    expect(normalizarGenero(null)).toBeNull()
  })

  it('CT-U17: buildGeneroData contabiliza gêneros, exclui neutros das décadas e calcula percentuais', () => {
    const res = buildGeneroData(RUAS_STATS)
    expect(res.contagem).toEqual({
      masculino: 1,
      feminino: 1,
      neutro: 1,
      naoClassificado: 1,
    })
    expect(res.pessoas).toBe(2)
    expect(res.pctFeminino).toBe(50)
    expect(res.mulheresEm10).toBe(5)
    expect(res.decadas).toEqual([1980])
    expect(res.porDecada[1980]).toEqual({ masculino: 1, feminino: 1 })
    expect(res.pessoasComAno).toBe(2)
  })

  it('CT-U18: computeSummary, buildTimelineData, buildWaffleData, buildBairroStats e buildProgressoPesquisa geram métricas consistentes', () => {
    const summary = computeSummary(RUAS_STATS)
    expect(summary.totalRuas).toBe(4)
    expect(summary.totalBairros).toBe(2)
    expect(summary.comCategoria).toBe(3)
    expect(summary.homenageados).toBe(3)
    expect(summary.incompletas).toBe(1)
    expect(summary.coberturaBaixa).toBe(false)

    const timeline = buildTimelineData(RUAS_STATS)
    expect(timeline.decadas).toEqual([1980, 1990])
    expect(timeline.totaisPorDecada).toEqual([2, 1])
    expect(timeline.dadosAcumulados).toEqual([2, 3])
    expect(timeline.insight.decPico).toBe(1980)
    expect(timeline.insight.catDominantePico).toBe('antropotoponimo')
    expect(buildTimelineData([{ id: 9, decada_nomeacao: null, legislacao: '' }])).toBeNull()

    const waffle = buildWaffleData(RUAS_STATS)
    expect(waffle.ruasOrdenadas).toHaveLength(4)
    expect(waffle.ruasOrdenadas[0].cat).toBe('antropotoponimo')

    const bairros = buildBairroStats(RUAS_STATS)
    const centro = bairros.find((b) => b.nome === 'Centro')
    expect(centro.total).toBe(2)
    expect(centro.catDominante).toBe('antropotoponimo')
    expect(centro.pctFeminino).toBe(50)

    const progresso = buildProgressoPesquisa(RUAS_STATS)
    expect(progresso.completas).toBe(2)
    expect(progresso.porBairro).toHaveLength(2)

    expect(nomeCurtoBairro({ bairros: { nome: 'Bairro Pioneiros' } })).toBe('Pioneiros')
    expect(nomeCurtoBairro({})).toBe('Sem bairro')

    const nuvem = buildWordCloudItems(RUAS_STATS)
    expect(nuvem.some((item) => item.word === 'engenheiro')).toBe(true)
    expect(buildWordCloudItems([])).toEqual([])
  })
})
