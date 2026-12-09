import type { Project } from '@/entities/project/model/types'

export function compareProjectsByPeriod(
  firstProject: Pick<Project, 'period' | 'slug'>,
  secondProject: Pick<Project, 'period' | 'slug'>,
): number {
  // YYYY-MM dates sort chronologically with string comparison.
  const startComparison = secondProject.period.start.localeCompare(
    firstProject.period.start,
  )

  return startComparison || firstProject.slug.localeCompare(secondProject.slug)
}
