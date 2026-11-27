import { test, expect } from '@playwright/test'

test.describe('Caixa Preta 5 — Autenticação do Painel Administrativo (admin.html)', () => {
  test('CT-CP05: bloqueia acesso sem sessão e exibe erro claro para credenciais inválidas', async ({
    page,
  }) => {
    // Intercepta autenticação do Supabase simulando credenciais inválidas
    await page.route('**/auth/v1/token*', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'invalid_grant',
          error_description: 'Invalid login credentials',
          msg: 'Invalid login credentials',
        }),
      })
    })

    await page.goto('/admin.html')

    // Sem sessão ativa, exibe apenas o formulário de login (controle de acesso)
    await expect(page.getByRole('heading', { name: 'Painel Administrativo' })).toBeVisible()
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()

    // Submete credenciais inválidas (partição inválida)
    await page.locator('#email').fill('invasor@exemplo.com')
    await page.locator('#password').fill('senha-errada-123')
    await page.getByRole('button', { name: 'Entrar' }).click()

    // Deve exibir alerta de erro e não liberar o painel
    const alerta = page.locator('.alert.alert-danger')
    await expect(alerta).toBeVisible()
    await expect(alerta).toContainText('Erro: Invalid login credentials')
    await expect(page.locator('#email')).toBeVisible()
  })
})
