import { useMutation } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { ChangePasswordDto } from '@/domain/dto/auth.dto'
import type IAuthRepository from '@/domain/repositories/auth/auth-repository'

const repository = () => container.resolve<IAuthRepository>(TOKENS.AuthRepository)

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload: ChangePasswordDto) => unwrap(await repository().changePassword(payload)),
  })
}
