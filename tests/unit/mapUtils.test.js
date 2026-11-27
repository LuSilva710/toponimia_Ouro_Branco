import { describe, it, expect, beforeEach } from 'vitest'
import {
  BASEMAP_STORAGE_KEY,
  buildBasemapOptions,
  buscarRuasPorQuery,
  categoriasPresentes,
  contarPorCategoria,
  contarPorGenero,
  filtrarRuas,
  filtrosComRuaVisivel,
  loadSavedBasemapId,
  mensagemFiltrosVazios,
  normalizarNomeRua,
  popupHtml,
  saveBasemapId,
} from '@pages/Mapa/mapUtils.js'

const RUAS_MAPA = [
  {
    id: 1,
    bairro_id: 10,
    nome_oficial: 'Rua Amaro Lanari',
    categoria_toponimica: 'Antropotopônimo',
    genero_homenageado: 'masculino',
    significado: 'Engenheiro responsável pela implantação da siderurgia.',
    localizacao: 'Centro',
  },
  {
    id: 2,
    bairro_id: 20,
    nome_oficial: 'Rua Paineira',
    categoria_toponimica: 'fitotoponimo',
    genero_homenageado: 'neutro',
    significado: 'Espécie arbórea ornamental comum em praças.',
    localizacao: 'Belvedere',
  },
  {
    id: 3,
    bairro_id: 10,
    nome_oficial: 'Avenida Maria Firmina',
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'feminino',
    significado: 'Homenagem à professora e mãe de ex-prefeito. Referência à Rua Amaro.',
    localizacao: 'Luzia Augusta',
  },
  {
    id: 4,
    bairro_id: 30,
    nome_oficial: 'Rua Santo Amaro',
    categoria_toponimica: 'Hagiotopônimo',
    genero_homenageado: 'masculino',
    significado: 'Referência religiosa católica.',
    localizacao: 'Pioneiros',
  },
]

describe('Unidade 3 — Regras do Mapa Interativo (mapUtils.js)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('CT-U10: buscarRuasPorQuery aplica valor limite (< 2 chars) e ranqueia por relevância (prefixo > contém > significado)', () => {
    expect(buscarRuasPorQuery(RUAS_MAPA, '')).toEqual([])
    expect(buscarRuasPorQuery(RUAS_MAPA, 'a')).toEqual([])

    const res = buscarRuasPorQuery(RUAS_MAPA, 'amaro')
    // Score 3: "Rua Amaro Lanari" (nomeCurto inicia com "amaro")
    // Score 2: "Rua Santo Amaro" (contém "amaro" no nome)
    // Score 1: "Avenida Maria Firmina" (contém "amaro" apenas no significado)
    expect(res.map((r) => r.nome_oficial)).toEqual([
      'Rua Amaro Lanari',
      'Rua Santo Amaro',
      'Avenida Maria Firmina',
    ])

    // Respeita o parâmetro limit
    expect(buscarRuasPorQuery(RUAS_MAPA, 'amaro', 2)).toHaveLength(2)
  })

  it('CT-U11: filtrarRuas aplica conjunção lógica (AND) entre categorias, gêneros e bairros', () => {
    const filtradas = filtrarRuas(RUAS_MAPA, {
      categorias: ['antropotoponimo'],
      generos: ['feminino'],
      bairros: ['10'],
    })
    expect(filtradas.map((r) => r.id)).toEqual([3])

    // Dimensão vazia deve retornar 0 resultados
    expect(
      filtrarRuas(RUAS_MAPA, { categorias: [], generos: ['masculino'], bairros: ['10'] }),
    ).toEqual([])
    expect(
      filtrarRuas(RUAS_MAPA, { categorias: ['fitotoponimo'], generos: [], bairros: ['20'] }),
    ).toEqual([])
    expect(
      filtrarRuas(RUAS_MAPA, { categorias: ['fitotoponimo'], generos: ['neutro'], bairros: [] }),
    ).toEqual([])
  })

  it('CT-U12: filtrosComRuaVisivel amplia apenas as dimensões faltantes e mensagemFiltrosVazios formata avisos', () => {
    const atual = { categorias: ['antropotoponimo'], generos: ['masculino'], bairros: ['10'] }
    const ampliado = filtrosComRuaVisivel(atual, RUAS_MAPA[1]) // fitotoponimo, neutro, bairro 20
    expect(ampliado.categorias).toContain('fitotoponimo')
    expect(ampliado.generos).toContain('neutro')
    expect(ampliado.bairros).toContain('20')

    expect(mensagemFiltrosVazios([])).toBe('')
    expect(mensagemFiltrosVazios(['bairro'])).toBe('Nenhum bairro selecionado — 0 ruas no mapa.')
    expect(mensagemFiltrosVazios(['bairro', 'gênero'])).toBe(
      'Filtros vazios (bairro, gênero) — 0 ruas no mapa.',
    )
  })

  it('CT-U13: contarPorCategoria, contarPorGenero, categoriasPresentes e normalizarNomeRua agregam corretamente', () => {
    expect(normalizarNomeRua('Avenida São José')).toBe('sao jose')
    expect(normalizarNomeRua('')).toBe('')

    const presentes = categoriasPresentes(RUAS_MAPA)
    expect(presentes).toEqual(['fitotoponimo', 'antropotoponimo', 'hagiotoponimo'])

    const porCat = contarPorCategoria(RUAS_MAPA)
    expect(porCat.antropotoponimo).toBe(2)
    expect(porCat.fitotoponimo).toBe(1)
    expect(porCat.hagiotoponimo).toBe(1)

    const porGen = contarPorGenero(RUAS_MAPA)
    expect(porGen).toEqual({ masculino: 2, feminino: 1, neutro: 1 })
  })

  it('CT-U14: popupHtml alterna badge entre gênero e categoria, trunca texto >150 chars e persiste basemap', () => {
    const longa = {
      ...RUAS_MAPA[0],
      significado: 'A'.repeat(200),
    }
    const htmlGenero = popupHtml(longa, 'Centro', 'genero')
    expect(htmlGenero).toContain('Masculino')
    expect(htmlGenero).toContain('Centro')
    expect(htmlGenero).toContain(`${'A'.repeat(150)}...`)

    const htmlCat = popupHtml(RUAS_MAPA[1], 'Belvedere', 'categoria')
    expect(htmlCat).toContain('Fitotopônimo')

    expect(loadSavedBasemapId()).toBe('osm')
    saveBasemapId('carto')
    expect(localStorage.getItem(BASEMAP_STORAGE_KEY)).toBe('carto')
    expect(loadSavedBasemapId()).toBe('carto')

    const opts = buildBasemapOptions()
    expect(opts.osm.ready).toBe(true)
    expect(opts.carto.id).toBe('carto')
  })
})
