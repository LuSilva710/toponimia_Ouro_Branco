export const BAIRROS_E2E = [
  {
    id: 1,
    slug: 'centro',
    nome: 'Centro',
    titulo: 'Centro Histórico',
    imagem_capa: '',
    descricao: 'Região central e núcleo histórico de Ouro Branco.',
  },
  {
    id: 2,
    slug: 'belvedere',
    nome: 'Belvedere',
    titulo: 'Bairro Belvedere',
    imagem_capa: '',
    descricao: 'Bairro residencial arborizado de Ouro Branco.',
  },
]

export const RUAS_E2E = [
  {
    id: 101,
    bairro_id: 1,
    slug: 'rua-amaro-lanari',
    nome_oficial: 'Rua Amaro Lanari',
    imagemhomenageado: '',
    significado: 'Engenheiro mineiro ligado à história da siderurgia em Ouro Branco.',
    localizacao: 'Centro',
    legislacao: 'Lei Municipal nº 412/1987',
    codigo: 'OB-001',
    regional: 'Sede',
    mapa: '',
    imagem: '',
    created_at: '2025-01-01T00:00:00Z',
    lat: -20.5185,
    lng: -43.692,
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'masculino',
    tipo_homenageado: 'engenheiro',
    decada_nomeacao: 1980,
  },
  {
    id: 102,
    bairro_id: 1,
    slug: 'rua-maria-auxiliadora',
    nome_oficial: 'Rua Maria Auxiliadora',
    imagemhomenageado: '',
    significado: 'Educadora ouro-branquense dedicada à formação de jovens.',
    localizacao: 'Centro',
    legislacao: 'Lei Municipal nº 510/1991',
    codigo: 'OB-002',
    regional: 'Sede',
    mapa: '',
    imagem: '',
    created_at: '2025-01-02T00:00:00Z',
    lat: -20.5192,
    lng: -43.6931,
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'feminino',
    tipo_homenageado: 'educadora',
    decada_nomeacao: 1990,
  },
  {
    id: 103,
    bairro_id: 2,
    slug: 'rua-paineira',
    nome_oficial: 'Rua Paineira',
    imagemhomenageado: '',
    significado: 'Árvore brasileira de flores rosadas presente na flora regional.',
    localizacao: 'Belvedere',
    legislacao: 'Lei Municipal nº 620/1995',
    codigo: 'OB-003',
    regional: 'Sede',
    mapa: '',
    imagem: '',
    created_at: '2025-01-03T00:00:00Z',
    lat: null,
    lng: null,
    categoria_toponimica: 'fitotoponimo',
    genero_homenageado: 'neutro',
    tipo_homenageado: null,
    decada_nomeacao: 1990,
  },
]

/**
 * Intercepta chamadas REST e Auth do Supabase para tornar os testes caixa-preta
 * determinísticos e sem efeitos colaterais no banco de produção.
 */
export async function mockSupabaseRest(page) {
  await page.route('**/rest/v1/bairros*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(BAIRROS_E2E),
    })
  })

  await page.route('**/rest/v1/ruas*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(RUAS_E2E),
    })
  })
}
