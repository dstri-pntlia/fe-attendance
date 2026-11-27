import { type Either, left } from 'fp-ts/Either'
import { isAppException, type TAppException, UNKNOWN_EXCEPTION } from '@/core/handler/exception'

export default abstract class BaseRepository {
  protected handleError<T>(error: unknown): Either<TAppException, T> {
    if (isAppException(error)) return left(error.toJSON())

    if (import.meta.env.DEV) {
      console.error('[repository] unhandled error', error)
    }

    return left(UNKNOWN_EXCEPTION)
  }
}
