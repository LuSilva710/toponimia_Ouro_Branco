import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const { mockLimit, mockInvoke } = vi.hoisted(() => ({
  mockLimit: vi.fn(),
  mockInvoke: vi.fn(),
}))

vi.mock('@lib/supabase.js', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        or: vi.fn(() => ({
          limit: mockLimit,
        })),
      })),
      insert: vi.fn().mockResolvedValue({ error: null }),
    })),
    functions: {
      invoke: mockInvoke,
    },
  },
}))

import { OnimChatbot } from '@features/onim/OnimChatbot.jsx'

describe('Integração 3 (Bottom-up) — onimService + OnimChatbot + DOMPurify + sessionStorage', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.clearAllMocks()
  })

  it('CT-I03: resolve fluxo de ambiguidade em 2 bairros, sanitiza HTML contra XSS e persiste histórico', async () => {
    const user = userEvent.setup()

    // 1ª consulta retorna a mesma rua em dois bairros (gera pedido de esclarecimento)
    mockLimit.mockResolvedValueOnce({
      data: [
        { nome_oficial: 'Rua São José', bairros: { nome: 'Centro' } },
        { nome_oficial: 'Rua São José', bairros: { nome: 'Pioneiros' } },
      ],
      error: null,
    })

    // 2ª etapa: após esclarecimento do bairro, Edge Function responde com HTML contendo tentativa de XSS
    mockInvoke.mockResolvedValueOnce({
      data: {
        provider: 'gemini',
        html: '<p><strong>Rua São José</strong> no Centro homenageia o santo padroeiro.</p><script>window.__xss=true</script>',
      },
      error: null,
    })

    render(<OnimChatbot />)

    // Abrir janela do assistente
    await user.click(screen.getByRole('button', { name: 'Abrir assistente virtual' }))
    const input = screen.getByLabelText('Pergunte sobre uma rua ou bairro')

    // Pergunta ambígua
    await user.type(input, 'Rua São José{Enter}')

    expect(
      await screen.findByText(/em mais de um local/i),
    ).toBeInTheDocument()
    expect(screen.getByText('Centro')).toBeInTheDocument()
    expect(screen.getByText('Pioneiros')).toBeInTheDocument()

    // Usuário esclarece o bairro
    await user.type(input, 'Centro{Enter}')

    expect(
      await screen.findByText(/homenageia o santo padroeiro/i),
    ).toBeInTheDocument()

    // Verifica payload enviado à Edge Function com junção da pendingQuery + bairro
    expect(mockInvoke).toHaveBeenCalledWith('onim-chat', {
      body: expect.objectContaining({
        pergunta: 'Rua São José do bairro Centro',
      }),
    })

    // DOMPurify deve ter removido a tag <script>
    expect(document.querySelector('#newChatbotMessages script')).toBeNull()

    // Histórico salvo no sessionStorage com 4 mensagens (2 do usuário + 2 do bot)
    const historico = JSON.parse(sessionStorage.getItem('chatbot_historico'))
    expect(historico).toHaveLength(4)
  })

  it('CT-I04: exibe mensagem amigável quando a Edge Function retorna erro de rate_limited', async () => {
    const user = userEvent.setup()

    mockLimit.mockResolvedValueOnce({ data: [], error: null })
    mockInvoke.mockResolvedValueOnce({
      data: null,
      error: {
        message: 'Too Many Requests',
        context: { json: async () => ({ code: 'rate_limited' }) },
      },
    })

    render(<OnimChatbot />)
    await user.click(screen.getByRole('button', { name: 'Abrir assistente virtual' }))

    const input = screen.getByLabelText('Pergunte sobre uma rua ou bairro')
    await user.type(input, 'História da Avenida Patriótica{Enter}')

    await waitFor(() => {
      expect(screen.getByText(/limite de uso/i)).toBeInTheDocument()
    })
  })
})
