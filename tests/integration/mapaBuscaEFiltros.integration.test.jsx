import { useEffect, useState } from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MapSearch } from '@pages/Mapa/MapSearch.jsx'
import { useMapFilters } from '@pages/Mapa/useMapFilters.js'

const BAIRROS_BY_ID = {
  1: { id: 1, nome: 'Centro' },
  2: { id: 2, nome: 'Belvedere' },
}

const RUAS = [
  {
    id: 1,
    bairro_id: 1,
    nome_oficial: 'Rua Amaro Lanari',
    categoria_toponimica: 'antropotoponimo',
    genero_homenageado: 'masculino',
    lat: -20.518,
    lng: -43.692,
  },
  {
    id: 2,
    bairro_id: 2,
    nome_oficial: 'Rua Paineira',
    categoria_toponimica: 'fitotoponimo',
    genero_homenageado: 'neutro',
    lat: -20.525,
    lng: -43.701,
  },
]

/**
 * Driver Bottom-up: integra mapUtils.buscarRuasPorQuery + filtrosComRuaVisivel -> useMapFilters.revealRua -> MapSearch
 */
function BuscaComRevelacaoDriver() {
  const { ruasFiltradas, syncBairros, revealRua } = useMapFilters(RUAS)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    // Inicia filtrando apenas o bairro 1 (Centro), ocultando a Rua Paineira (bairro 2)
    syncBairros([1])
  }, [syncBairros])

  function handleSelect(rua) {
    const { adjusted, added } = revealRua(rua)
    if (adjusted) setNotice(`Filtros ampliados (${added.join(', ')})`)
  }

  return (
    <div>
      <MapSearch ruas={RUAS} bairrosById={BAIRROS_BY_ID} onSelect={handleSelect} />
      <output data-testid="ruas-no-mapa">{ruasFiltradas.map((r) => r.nome_oficial).join('|')}</output>
      {notice && <p data-testid="aviso-busca">{notice}</p>}
    </div>
  )
}

describe('Integração 2 (Bottom-up) — MapSearch + buscarRuasPorQuery + useMapFilters.revealRua', () => {
  it('CT-I02: buscar e selecionar rua oculta pelos filtros amplia automaticamente o bairro correspondente', async () => {
    const user = userEvent.setup()
    render(<BuscaComRevelacaoDriver />)

    // Inicialmente apenas a rua do Centro está visível no mapa
    expect(screen.getByTestId('ruas-no-mapa')).toHaveTextContent('Rua Amaro Lanari')
    expect(screen.getByTestId('ruas-no-mapa')).not.toHaveTextContent('Rua Paineira')

    // Usuário digita "Paineira" no combobox e confirma com Enter
    const input = screen.getByRole('combobox', { name: 'Buscar rua no mapa' })
    await user.type(input, 'Paineira')

    const listbox = screen.getByRole('listbox', { name: 'Sugestões de ruas' })
    expect(listbox).toHaveTextContent('Rua Paineira')
    expect(listbox).toHaveTextContent('Belvedere')

    await user.keyboard('{Enter}')

    // A rua antes oculta passa a constar em ruasFiltradas e o aviso informa ampliação de bairro
    expect(screen.getByTestId('ruas-no-mapa')).toHaveTextContent('Rua Amaro Lanari|Rua Paineira')
    expect(screen.getByTestId('aviso-busca')).toHaveTextContent('Filtros ampliados (bairro)')
  })
})
