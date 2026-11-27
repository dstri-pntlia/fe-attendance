import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { IAuthDataSource } from '@/data/data-sources/auth/auth.data-source'
import type { AuthSessionModel } from '@/data/models/auth.model'
import type { SessionUser } from '@/data/models/session-user.model'
import BaseRepository from '@/data/repositories/base-repository'
import type { ChangePasswordDto, LoginDto } from '@/domain/dto/auth.dto'
import type IAuthRepository from '@/domain/repositories/auth/auth-repository'

@injectable()
export class AuthRepository extends BaseRepository implements IAuthRepository {
  constructor(
    @inject(TOKENS.AuthDataSource)
    private readonly dataSource: IAuthDataSource,
  ) {
    super()
  }

  async login(payload: LoginDto): Promise<Either<TAppException, AuthSessionModel>> {
    try {
      return right(await this.dataSource.login(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async refresh(): Promise<Either<TAppException, AuthSessionModel>> {
    try {
      return right(await this.dataSource.refresh())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async logout(): Promise<Either<TAppException, void>> {
    try {
      return right(await this.dataSource.logout())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async me(): Promise<Either<TAppException, SessionUser>> {
    try {
      return right(await this.dataSource.me())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async changePassword(payload: ChangePasswordDto): Promise<Either<TAppException, void>> {
    try {
      return right(await this.dataSource.changePassword(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }
}
