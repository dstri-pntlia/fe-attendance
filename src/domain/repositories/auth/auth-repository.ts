import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { AuthSessionModel } from '@/data/models/auth.model'
import type { SessionUser } from '@/data/models/session-user.model'
import type { ChangePasswordDto, LoginDto } from '@/domain/dto/auth.dto'

export default interface IAuthRepository {
  login(payload: LoginDto): Promise<Either<TAppException, AuthSessionModel>>
  refresh(): Promise<Either<TAppException, AuthSessionModel>>
  logout(): Promise<Either<TAppException, void>>
  me(): Promise<Either<TAppException, SessionUser>>
  changePassword(payload: ChangePasswordDto): Promise<Either<TAppException, void>>
}
