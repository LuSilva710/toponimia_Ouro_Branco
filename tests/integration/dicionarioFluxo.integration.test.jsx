import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const BAIRROS_MOCK = [
  {
    id: 1,
    slug: 'centro',
    nome: 'Centro',
    titulo: 'Centro Histórico',
    imagem_capa: '',
    descricao: 'Região central de Ouro Branco.',
  },
  {
    id: 2,
    slug: 'belvedere',
    nome: 'Belvedere',
    titulo: 'Bairro Belvedere',
    imagem_capa: '',
    descricao: 'Bairro residencial arborizado.',
  },
]

const RUAS_MOCK = [
  {
    id: 10,
    bairro_id: 1,
    slug: 'rua-amaro-lanari',
    nome_oficial: 'Rua Amaro Lanari',
    significado: 'Engenheiro ligado à história da siderurgia em Ouro Branco.',
    localizacao: 'Centro',
    legislacao: 'Lei Municipal nº 412/1987',
    codigo: 'OB-001',
    regional: 'Sede',
    lat: null,
    lng: null,
    mapa: '',
    imagem: '',
    imagemhomenageado: '',
  },
  {
    id: 20,
    bairro_id: 2,
    slug: 'rua-paineira',
    nome_oficial: 'Rua Paineira',
    significado: 'Árvore brasileira de flores rosadas presente na região.',
    localizacao: 'Belvedere',
    legislacao: 'Lei Municipal nº 518/1992',
    codigo: 'OB-002',
    regional: 'Sede',
    lat: null,
    lng: null,
    mapa: '',
    imagem: '',
    imagemhomenageado: '',
  },
]

vi.mock('@lib/supabase.js', () => ({
  supabaseConfigError: null,
  supabase: {
    from: vi.fn((table) => ({
      select: vi.fn(() => ({
        order: vi.fn().mockResolvedValue({
          data: table === 'bairros' ? BAIRROS_MOCK : RUAS_MOCK,
          error: null,
        }),
      })),
    })),
  },
}))

import HomePage from '@pages/Home/HomePage.jsx'

describe('Integração 4 (Bottom-up) — homeUtils + BairroCombobox + SearchResults + RuaCard em HomePage', () => {
  beforeEach(() => {
    sessionStorage.clear()
    window.history.replaceState({}, '', '/index.html')
  })

  it('CT-I05: carrega bairros, busca rua de outro bairro via SearchResults e abre a ficha toponímica no bairro correspondente', async () => {
    const user = userEvent.setup()
    render(<HomePage />)

    // Aguarda carregamento inicial do primeiro bairro (Centro) e sua rua
    expect(await screen.findByRole('button', { name: 'Ver detalhes de Rua Amaro Lanari' })).toBeInTheDocument()

    // Busca por termo de uma rua pertencente ao bairro Belvedere (ignorando acento)
    const searchInput = screen.getByLabelText('Buscar rua, bairro ou homenageado')
    await user.type(searchInput, 'arvore')

    // Aguarda debounce de 400ms e exibição do painel SearchResults
    const resultadoBtn = await screen.findByRole(
      'button',
      { name: /Ir para Rua Paineira no bairro Belvedere/i },
      { timeout: 2000 },
    )
    expect(resultadoBtn).toBeInTheDocument()

    // Clicar no resultado muda o bairro ativo para Belvedere e expande a ficha da Rua Paineira
    await user.click(resultadoBtn)

    await waitFor(() => {
      const card = screen.getByRole('button', { name: 'Ver detalhes de Rua Paineira' })
      expect(card).toHaveAttribute('aria-expanded', 'true')
    })

    expect(screen.getByText('Lei Municipal nº 518/1992')).toBeInTheDocument()
    expect(document.getElementById('selected-bairro')).toHaveTextContent('Belvedere')
  })
})
