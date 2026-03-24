import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../../../users/users.service';
import { TENANT_A, USER_LAWYER } from '../../mocks/factories';

describe('UsersService', () => {
  let service: UsersService;
  let supabaseClientMock: any;
  let supabaseAdminMock: any;

  beforeEach(() => {
    supabaseClientMock = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      order: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
    };

    supabaseAdminMock = {
      auth: {
        admin: {
          createUser: jest.fn(),
          updateUserById: jest.fn(),
        },
      },
    };

    service = new UsersService(supabaseClientMock, supabaseAdminMock);
  });

  describe('createUser', () => {
    const input = {
      email: 'new@user.com',
      password: 'password123',
      full_name: 'New User',
      role: 'lawyer',
    };

    it('creates a user with password_reset_required flag', async () => {
      supabaseAdminMock.auth.admin.createUser.mockResolvedValue({
        data: { user: { id: 'new-id' } },
        error: null,
      });

      // Mock getProfile call that happens after createUser
      supabaseClientMock.single.mockResolvedValue({
        data: { ...USER_LAWYER, id: 'new-id', password_reset_required: true },
        error: null,
      });

      const result = await service.createUser(input, TENANT_A, true);

      expect(supabaseAdminMock.auth.admin.createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          user_metadata: expect.objectContaining({
            password_reset_required: true,
          }),
        }),
      );
      expect(result.password_reset_required).toBe(true);
    });
  });

  describe('changePassword', () => {
    it('updates password and clears reset flag', async () => {
      supabaseAdminMock.auth.admin.updateUserById.mockResolvedValue({
        data: { user: {} },
        error: null,
      });

      supabaseClientMock.single.mockResolvedValue({
        data: { ...USER_LAWYER, password_reset_required: false },
        error: null,
      });

      const result = await service.changePassword(USER_LAWYER.id, TENANT_A, 'new-password-123');

      expect(supabaseAdminMock.auth.admin.updateUserById).toHaveBeenCalledWith(USER_LAWYER.id, {
        password: 'new-password-123',
      });
      expect(supabaseClientMock.update).toHaveBeenCalledWith({ password_reset_required: false });
      expect(result.password_reset_required).toBe(false);
    });

    it('throws if auth update fails', async () => {
      supabaseAdminMock.auth.admin.updateUserById.mockResolvedValue({
        data: null,
        error: { message: 'Auth error' },
      });

      await expect(service.changePassword(USER_LAWYER.id, TENANT_A, 'pass'))
        .rejects.toThrow(BadRequestException);
      expect(supabaseClientMock.update).not.toHaveBeenCalled();
    });
  });
});
