import { PrismaCourseRepository, PrismaChapterRepository } from './prisma/course.repository'
import { PrismaQuizRepository } from './prisma/quiz.repository'
import { PrismaFlashcardRepository } from './prisma/flashcard.repository'
import { PrismaLabRepository } from './prisma/lab.repository'
import { PrismaTPRepository } from './prisma/tp.repository'
import { PrismaCheatRepository } from './prisma/cheat.repository'
import { PrismaResourceRepository } from './prisma/chapter-content.repository'
import { PrismaStatsRepository } from './prisma/stats.repository'
import { PrismaUserRepository } from './prisma/user.repository'
import { PrismaMediaRepository } from './prisma/media.repository'
import { PrismaSearchRepository } from './prisma/search.repository'
import { PrismaCommandLogRepository } from './prisma/command-log.repository'
import { PrismaExamRepository } from './prisma/exam.repository'
import { PrismaAdminProgressRepository } from './prisma/admin-progress.repository'
import { PrismaCompetencyInsightsRepository } from './prisma/competency-insights.repository'

export const courseRepo = new PrismaCourseRepository()
export const chapterRepo = new PrismaChapterRepository()
export const quizRepo = new PrismaQuizRepository()
export const flashcardRepo = new PrismaFlashcardRepository()
export const labRepo = new PrismaLabRepository()
export const tpRepo = new PrismaTPRepository()
export const cheatRepo = new PrismaCheatRepository()
export const resourceRepo = new PrismaResourceRepository()
export const statsRepo = new PrismaStatsRepository()
export const userRepo = new PrismaUserRepository()
export const mediaRepo = new PrismaMediaRepository()
export const searchRepo = new PrismaSearchRepository()
export const commandLogRepo = new PrismaCommandLogRepository()
export const examRepo = new PrismaExamRepository()
export const adminProgressRepo = new PrismaAdminProgressRepository()
export const competencyInsightsRepo = new PrismaCompetencyInsightsRepository()

export type {
  ICourseRepository,
  IChapterRepository,
  IQuizRepository,
  IFlashcardRepository,
  ILabRepository,
  ITPRepository,
  ICheatRepository,
  IResourceRepository,
  IStatsRepository,
  IUserRepository,
  IMediaRepository,
  AppUser,
  ISearchRepository,
  ICommandLogRepository,
  IExamRepository,
  IAdminProgressRepository,
  ICompetencyInsightsRepository,
} from './interfaces'
