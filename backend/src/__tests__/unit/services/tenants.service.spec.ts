import { BadRequestException } from '@nestjs/common';
import { TenantsService } from '../../../tenants/tenants.service';
import { TENANT_A } from '../../mocks/factories';

describe('TenantsService', () => {
  let service: TenantsService;
  let supabaseMock: any;
  let usersServiceMock: any;

  beforeEach(() => {
    supabaseMock = {
      from: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      single: jest.fn(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
    };

    usersServiceMock = {
      createUser: jest.fn(),
    };

    service = new TenantsService(supabaseMock, usersServiceMock);
  });

  describe('create', () => {
    const input = {
      name: 'New Law Firm',
      slug: 'new-firm',
      admin_email: 'admin@newfirm.com',
      admin_password: 'temp-password',
      admin_name: 'Admin Name',
    };

    it('creates a tenant and its admin user with password_reset_required flag', async () => {
      supabaseMock.single.mockResolvedValue({
        data: { id: TENANT_A, name: input.name, slug: input.slug },
        error: null,
      });

      usersServiceMock.createUser.mockResolvedValue({});

      const result = await service.create(input);

      expect(supabaseMock.from).toHaveBeenCalledWith('tenants');
      expect(supabaseMock.insert).toHaveBeenCalledWith(expect.objectContaining({
        name: input.name,
        slug: input.slug,
      }));
      expect(usersServiceMock.createUser).toHaveBeenCalledWith(
        {
          email: input.admin_email,
          password: input.admin_password,
          full_name: input.admin_name,
          role: 'admin',
        },
        TENANT_A,
        true, // passwordResetRequired should be true
      );
      expect(result.id).toBe(TENANT_A);
    });

    it('rolls back tenant creation if user creation fails', async () => {
      supabaseMock.single.mockResolvedValue({
        data: { id: TENANT_A, name: input.name, slug: input.slug },
        error: null,
      });

      usersServiceMock.createUser.mockRejectedValue(new Error('Auth failed'));

      await expect(service.create(input)).rejects.toThrow(BadRequestException);
      
      expect(supabaseMock.from).toHaveBeenCalledWith('tenants');
      expect(supabaseMock.delete).toHaveBeenCalled();
      expect(supabaseMock.eq).toHaveBeenCalledWith('id', TENANT_A);
    });
  });
});
