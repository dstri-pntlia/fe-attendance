import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import type { Schemas } from '@/core/types/api'
import type { AuthSessionModel } from '@/data/models/auth.model'
import type { SessionUser } from '@/data/models/session-user.model'
import type { ChangePasswordDto, LoginDto } from '@/domain/dto/auth.dto'

export interface IAuthDataSource {
  login(payload: LoginDto): Promise<AuthSessionModel>
  refresh(): Promise<AuthSessionModel>
  logout(): Promise<void>
  me(): Promise<SessionUser>
  changePassword(payload: ChangePasswordDto): Promise<void>
}

const toSession = (body: Schemas['LoginResponseDto']): AuthSessionModel => ({
  accessToken: body.accessToken,
  expiresIn: body.expiresIn,
  user: toUser(body.user),
})

const toUser = (user: Schemas['UserResponseDto']): SessionUser => ({
  id: user.id,
  email: user.email,
  role: user.role,
  employee: user.employee,
})

@injectable()
export class AuthDataSource implements IAuthDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async login(payload: LoginDto): Promise<AuthSessionModel> {
    const response = await this.http.post<Schemas['LoginResponseDto']>('/auth/login', payload)
    return toSession(response.data)
  }

  async refresh(): Promise<AuthSessionModel> {
    const response = await this.http.post<Schemas['LoginResponseDto']>('/auth/refresh')
    return toSession(response.data)
  }

  async logout(): Promise<void> {
    await this.http.post('/auth/logout')
  }

  async me(): Promise<SessionUser> {
    const response = await this.http.get<Schemas['UserResponseDto']>('/auth/me')
    return toUser(response.data)
  }

  async changePassword(payload: ChangePasswordDto): Promise<void> {
    await this.http.patch('/auth/me/password', payload)
  }
}
