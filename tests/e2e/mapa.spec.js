import { test, expect } from '@playwright/test'
import { mockSupabaseRest } from './helpers/supabaseMock.js'

test.describe('Caixa Preta 2 — Mapa Interativo (mapa.html)', () => {
  test('CT-CP02: valida filtros combinados, aviso de dimensão vazia, busca sem coordenadas e toggle de mapa base', async ({
    page,
  }) => {
    await mockSupabaseRest(page)
    await page.goto('/mapa.html')

    // Aguarda carregamento dos checkboxes de bairros
    await expect(page.locator('#filtro-bairros input[type="checkbox"]')).toHaveCount(2)

    // Limpar dimensão Bairro ("Nenhum") deve exibir status de 0 ruas no mapa e badge "vazio"
    await page.getByRole('button', { name: 'Nenhum' }).first().click()
    const emptyAlert = page.locator('.map-filter-empty')
    await expect(emptyAlert).toBeVisible()
    await expect(emptyAlert).toContainText('Nenhum bairro selecionado — 0 ruas no mapa.')
    await expect(page.locator('.filter-empty-badge')).toHaveText('vazio')

    // Restaurar filtros limpa o aviso e remarca os bairros
    await page.getByRole('button', { name: 'Restaurar filtros' }).click()
    await expect(emptyAlert).toHaveCount(0)
    await expect(page.locator('#filtro-bairros input[type="checkbox"]:checked')).toHaveCount(2)

    // Buscar rua sem coordenadas ("Paineira") exibe aviso orientando consultar o Dicionário
    const mapSearch = page.getByRole('combobox', { name: 'Buscar rua no mapa' })
    await mapSearch.fill('Paineira')
    const option = page.getByRole('option', { name: /Rua Paineira/i })
    await expect(option).toBeVisible()
    await option.click()
    await expect(page.locator('.map-sidebar')).toContainText('não tem coordenadas no mapa')

    // Toggle de basemap OSM <-> CARTO atualiza estado ativo e salva preferência
    const cartoBtn = page.getByRole('button', { name: 'CARTO' })
    await cartoBtn.click()
    await expect(cartoBtn).toHaveClass(/active/)
    await expect(page.locator('.basemap-banner')).toContainText('CARTO sem chave')

    const osmBtn = page.getByRole('button', { name: 'OSM' })
    await osmBtn.click()
    await expect(osmBtn).toHaveClass(/active/)
  })
})
