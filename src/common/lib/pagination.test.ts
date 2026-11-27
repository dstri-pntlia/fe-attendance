import { describe, expect, it } from 'vitest'
import { pageWindow } from '@/common/lib/pagination'

describe('pageWindow', () => {
  it('lists every page when there are few', () => {
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('collapses distant pages into gaps', () => {
    expect(pageWindow(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12])
    expect(pageWindow(1, 12)).toEqual([1, 2, 3, 4, 'gap', 12])
    expect(pageWindow(12, 12)).toEqual([1, 'gap', 9, 10, 11, 12])
  })
})
