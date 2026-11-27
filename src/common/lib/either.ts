import { type Either, isLeft } from 'fp-ts/Either'
import { AppException, type TAppException } from '@/core/handler/exception'

export function unwrap<T>(result: Either<TAppException, T>): T {
  if (isLeft(result)) throw new AppException(result.left)
  return result.right
}
