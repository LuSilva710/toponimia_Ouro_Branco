import { test, expect } from '@playwright/test'
import { mockSupabaseRest } from './helpers/supabaseMock.js'

test.describe('Caixa Preta 1 — Dicionário de Ruas (index.html)', () => {
  test('CT-CP01: valida valor limite na busca, pesquisa sem acento, abertura da ficha e termo inexistente', async ({
    page,
  }) => {
    await mockSupabaseRest(page)
    await page.goto('/index.html')

    const searchInput = page.locator('#searchInput')
    await expect(searchInput).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ver detalhes de Rua Amaro Lanari' })).toBeVisible()

    // Análise de Valor Limite (< 2 caracteres não dispara busca)
    await searchInput.fill('a')
    await page.waitForTimeout(500)
    await expect(page.locator('.search-results-info')).toHaveCount(0)

    // Partição Válida (termo sem acento encontrando rua pelo significado)
    await searchInput.fill('arvore')
    await expect(page.locator('.search-results-count')).toContainText('1 resultado para "arvore"')

    // Seleciona resultado e verifica troca de bairro + abertura automática da ficha toponímica
    await page.getByRole('button', { name: /Ir para Rua Paineira no bairro Belvedere/i }).click()
    const cardPaineira = page.getByRole('button', { name: 'Ver detalhes de Rua Paineira' })
    await expect(cardPaineira).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.detalhes-rua')).toContainText('Lei Municipal nº 620/1995')
    await expect(page.locator('#selected-bairro')).toHaveText('Belvedere')

    // Partição Inválida (termo inexistente) + Limpar busca
    await searchInput.fill('ruaInexistenteXYZ')
    await expect(page.locator('.search-results-count')).toContainText(
      'Nenhum resultado encontrado para "ruaInexistenteXYZ"',
    )
    await page.getByRole('button', { name: 'Limpar busca' }).click()
    await expect(searchInput).toHaveValue('')
    await expect(page.locator('.search-results-info')).toHaveCount(0)
  })
})
