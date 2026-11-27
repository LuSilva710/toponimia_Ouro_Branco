import { test, expect } from '@playwright/test'
import { mockSupabaseRest } from './helpers/supabaseMock.js'

test.describe('Caixa Preta 3 — Assistente Virtual ONIM (index.html)', () => {
  test('CT-CP03: abre diálogo do chatbot, aciona sugestão rápida, retorna ao início e fecha com Escape', async ({
    page,
  }) => {
    await mockSupabaseRest(page)
    await page.goto('/index.html')

    const toggleBtn = page.locator('#newChatbotButton')
    const chatWindow = page.locator('#newChatbotWindow')

    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    await toggleBtn.click()

    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(chatWindow).toHaveClass(/chatbot-visible/)
    await expect(page.locator('.welcome-screen')).toContainText('Como posso ajudar?')

    // Clicar em sugestão pronta ("O que é toponímia?")
    await page.getByRole('button', { name: 'O que é toponímia?' }).click()

    const messages = page.locator('#newChatbotMessages')
    await expect(messages).toContainText('O que é toponímia?')
    await expect(messages).toContainText('estudo dos nomes próprios de lugares', { timeout: 5000 })

    // Voltar para a tela inicial do chat
    await page.locator('#backToHome').click()
    await expect(page.locator('.welcome-screen')).toBeVisible()

    // Fechar com tecla Escape (requisito de acessibilidade)
    await page.keyboard.press('Escape')
    await expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    await expect(chatWindow).toHaveClass(/chatbot-hidden/)
  })
})
