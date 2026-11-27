import { useEffect } from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MapFilterPanel } from '@pages/Mapa/MapFilterPanel.jsx'
import { useMapFilters } from '@pages/Mapa/useMapFilters.js'
import { mensagemFiltrosVazios } from '@pages/Mapa/mapUtils.js'

const BAIRROS = [
  { id: 1, nome: 'Centro' },
  { id: 2, nome: 'Belvedere' },
]

const RUAS = [
  {
    id: 101,
    bairro_id: 1,
    nome_oficial: 'Rua Amaro Lanari',
    categoria_toponimica: 'Antropotopônimo',
    genero_homenageado: 'masculino',
  },
  {
    id: 102,
    bairro_id: 1,
    nome_oficial: 'Rua Maria Auxiliadora',
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'feminino',
  },
  {
    id: 103,
    bairro_id: 2,
    nome_oficial: 'Rua Paineira',
    categoria_toponimica: 'Fitotopônimo',
    genero_homenageado: 'neutro',
  },
]

/**
 * Driver Bottom-up: integra taxonomiaDick.js -> mapUtils.js -> useMapFilters.js -> MapFilterPanel.jsx
 */
function MapaFiltrosDriver() {
  const {
    filtros,
    ruasFiltradas,
    emptyDimensions,
    syncBairros,
    toggle,
    selectAll,
    selectNone,
    resetAll,
  } = useMapFilters(RUAS)

  useEffect(() => {
    syncBairros(BAIRROS.map((b) => b.id))
  }, [syncBairros])

  return (
    <div>
      <div data-testid="ruas-visiveis">{ruasFiltradas.map((r) => r.nome_oficial).join('|')}</div>
      <MapFilterPanel
        ruas={RUAS}
        bairros={BAIRROS}
        filtros={filtros}
        onToggle={toggle}
        onSelectAll={selectAll}
        onSelectNone={selectNone}
        emptyDimensions={emptyDimensions}
        emptyMessage={mensagemFiltrosVazios(emptyDimensions)}
        onResetAll={() => resetAll(BAIRROS.map((b) => b.id))}
      />
    </div>
  )
}

describe('Integração 1 (Bottom-up) — Taxonomia + mapUtils + useMapFilters + MapFilterPanel', () => {
  it('CT-I01: exibe apenas categorias presentes no acervo, filtra por gênero e trata dimensão vazia com restauração', async () => {
    const user = userEvent.setup()
    render(<MapaFiltrosDriver />)

    // Todas as 3 ruas visíveis inicialmente
    expect(screen.getByTestId('ruas-visiveis')).toHaveTextContent(
      'Rua Amaro Lanari|Rua Maria Auxiliadora|Rua Paineira',
    )

    // Apenas categorias presentes no acervo (Fitotopônimo e Antropotopônimo)
    const containerCategorias = document.getElementById('filtro-categorias')
    expect(within(containerCategorias).getByLabelText('Antropotopônimo')).toBeInTheDocument()
    expect(within(containerCategorias).getByLabelText('Fitotopônimo')).toBeInTheDocument()
    expect(within(containerCategorias).queryByLabelText('Zootopônimo')).not.toBeInTheDocument()

    // Desmarcar gênero Feminino remove "Rua Maria Auxiliadora"
    await user.click(screen.getByLabelText('Feminino'))
    expect(screen.getByTestId('ruas-visiveis')).toHaveTextContent('Rua Amaro Lanari|Rua Paineira')

    // Clicar em "Nenhum" no grupo Bairro zera resultados e exibe status de aviso
    const botoesNenhum = screen.getAllByRole('button', { name: 'Nenhum' })
    await user.click(botoesNenhum[0])
    expect(screen.getByTestId('ruas-visiveis')).toHaveTextContent('')
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhum bairro selecionado — 0 ruas no mapa.',
    )

    // Restaurar filtros recupera todas as ruas e limpa o aviso
    await user.click(screen.getByRole('button', { name: 'Restaurar filtros' }))
    expect(screen.getByTestId('ruas-visiveis')).toHaveTextContent(
      'Rua Amaro Lanari|Rua Maria Auxiliadora|Rua Paineira',
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
