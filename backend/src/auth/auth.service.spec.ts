import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

jest.mock('bcryptjs', () => ({
  compare: jest.fn().mockResolvedValue(false),
  hash: jest.fn(),
}));

describe('AuthService.login', () => {
  it('still runs a bcrypt comparison when the e-mail is unknown, so timing does not reveal it', async () => {
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue(null),
    } as unknown as UsersService;
    const service = new AuthService(usersService, {} as JwtService);

    await expect(
      service.login({ email: 'ghost@mail.com', password: 'Password123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(bcrypt.compare).toHaveBeenCalledWith(
      'Password123',
      expect.stringMatching(/^\$2[aby]\$10\$/),
    );
  });
});
