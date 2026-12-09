import { describe, expect, it } from 'vitest'
import { compareProjectsByPeriod } from '@/entities/project/lib/compare-projects-by-period'

describe('compareProjectsByPeriod', () => {
  it.each([
    {
      description:
        '진행 중 프로젝트보다 시작일이 최근인 완료 프로젝트가 먼저 온다',
      firstPeriod: { start: '2026-11', end: '2026-12' },
      secondPeriod: { start: '2026-09', end: null },
    },
    {
      description: '종료일이 더 늦어도 시작일이 이른 프로젝트는 뒤에 온다',
      firstPeriod: { start: '2026-09', end: '2026-09' },
      secondPeriod: { start: '2025-01', end: '2026-10' },
    },
    {
      description:
        '진행 중 프로젝트끼리는 시작일이 최근인 프로젝트가 먼저 온다',
      firstPeriod: { start: '2026-09', end: null },
      secondPeriod: { start: '2026-01', end: null },
    },
    {
      description: '시작일이 같으면 종료일과 관계없이 슬러그 순서를 따른다',
      firstPeriod: { start: '2026-01', end: '2026-10' },
      secondPeriod: { start: '2026-01', end: null },
    },
  ])('$description', ({ firstPeriod, secondPeriod }) => {
    const firstProject = { slug: 'alpha', period: firstPeriod }
    const secondProject = { slug: 'beta', period: secondPeriod }

    expect(compareProjectsByPeriod(firstProject, secondProject)).toBeLessThan(0)
    expect(
      compareProjectsByPeriod(secondProject, firstProject),
    ).toBeGreaterThan(0)
    expect(compareProjectsByPeriod(firstProject, firstProject)).toBe(0)
  })
})
