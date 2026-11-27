import { test, expect } from '@playwright/test'

test.describe('Caixa Preta 4 — Jogo da Cruzadinha (games/cruzadinha.html)', () => {
  test('CT-CP04: renderiza grade e dicas, revela letra com Dica, verifica respostas e reinicia partida', async ({
    page,
  }) => {
    await page.goto('/games/cruzadinha.html')

    await expect(page.locator('.game-title')).toContainText('Palavras Cruzadas')
    await expect(page.locator('#crossword .grid-cell').first()).toBeVisible()
    await expect(page.locator('#clues-list li').first()).toBeVisible()
    await expect(page.locator('#status-message')).toContainText('Complete a cruzadinha!')

    // Preencher nome do jogador
    const nomeInput = page.locator('#jogador-nome')
    await nomeInput.fill('Estudante IFMG')
    await expect(nomeInput).toHaveValue('Estudante IFMG')

    // Selecionar a primeira dica na lista e acionar o botão Dica
    await page.locator('#clues-list li').first().click()
    await expect(page.locator('#clues-list li').first()).toHaveClass(/clue-active/)

    await page.locator('button.game-button.hint').click()

    // Pelo menos uma célula de entrada deve ter sido preenchida pela dica
    const filledInputs = page.locator('#crossword input').evaluateAll((els) =>
      els.filter((el) => el.value.trim().length > 0).length,
    )
    expect(await filledInputs).toBeGreaterThan(0)

    // Verificar respostas parciais deve atualizar a mensagem de status
    await page.locator('button.game-button.check').click()
    await expect(page.locator('#status-message')).not.toHaveText('Complete a cruzadinha!')

    // Reiniciar limpa o tabuleiro e exibe confirmação de reinício
    await page.locator('button.game-button.restart').click()
    await expect(page.locator('#status-message')).toContainText(
      /Jogo reiniciado!|Preencha o jogo de palavras cruzadas/i,
    )
    const filledAfterReset = page.locator('#crossword input').evaluateAll((els) =>
      els.filter((el) => el.value.trim().length > 0).length,
    )
    expect(await filledAfterReset).toBe(0)
  })
})
