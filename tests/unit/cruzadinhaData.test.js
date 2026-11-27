import { describe, it, expect } from 'vitest'
import {
  CRUZADINHA_WORDS,
  GRID_SIZE,
  buildGrid,
  countCompleted,
  emptyGrid,
  formatTime,
  isWordComplete,
} from '@pages/Games/cruzadinhaData.js'

describe('Unidade 6 — Motor Lógico da Cruzadinha (cruzadinhaData.js)', () => {
  it('CT-U22: buildGrid posiciona palavras horizontais e verticais e conta células únicas na interseção', () => {
    const palavrasTeste = [
      { word: 'OURO', start: [2, 2], direction: 'horizontal' },
      { word: 'ROSA', start: [2, 4], direction: 'vertical' }, // cruza na letra 'R' em [2,4]
    ]
    const model = buildGrid(palavrasTeste)

    expect(model.wordEntries).toHaveLength(2)
    expect(model.totalCells).toBe(7) // 4 + 4 - 1 célula compartilhada
    expect(model.correctLetters[2][2]).toBe('O')
    expect(model.correctLetters[2][4]).toBe('R')
    expect(model.correctLetters[5][4]).toBe('A')
    expect(model.cellToWordIndices[2][4]).toEqual([0, 1])
    expect(model.positionMarkers['2,2']).toBe(1)
    expect(model.positionMarkers['2,4']).toBe(2)
  })

  it('CT-U23: countCompleted e isWordComplete verificam preenchimento correto da grade', () => {
    const palavrasTeste = [{ word: 'PIO', start: [0, 0], direction: 'horizontal' }]
    const model = buildGrid(palavrasTeste)
    const answers = emptyGrid('')

    expect(countCompleted(answers, model.correctLetters, model.cellIsPartOfWord)).toBe(0)
    expect(isWordComplete(model.wordEntries[0], answers, model.correctLetters)).toBe(false)

    answers[0][0] = 'P'
    answers[0][1] = 'I'
    answers[0][2] = 'X' // letra incorreta
    expect(countCompleted(answers, model.correctLetters, model.cellIsPartOfWord)).toBe(2)
    expect(isWordComplete(model.wordEntries[0], answers, model.correctLetters)).toBe(false)

    answers[0][2] = 'O'
    expect(countCompleted(answers, model.correctLetters, model.cellIsPartOfWord)).toBe(3)
    expect(isWordComplete(model.wordEntries[0], answers, model.correctLetters)).toBe(true)
  })

  it('CT-U24: formatTime formata segundos em MM:SS e grade oficial do jogo cabe no GRID_SIZE', () => {
    expect(formatTime(0)).toBe('00:00')
    expect(formatTime(65)).toBe('01:05')
    expect(formatTime(600)).toBe('10:00')

    const official = buildGrid(CRUZADINHA_WORDS)
    expect(official.wordEntries.length).toBe(CRUZADINHA_WORDS.length)
    expect(official.totalCells).toBeGreaterThan(0)
    expect(official.correctLetters).toHaveLength(GRID_SIZE)
  })
})
