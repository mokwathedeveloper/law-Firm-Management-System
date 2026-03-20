import { TasksService } from '../../../tasks/tasks.service';
import { MOCK_TASK, TENANT_A, USER_LAWYER } from '../../mocks/factories';

const mockRepo = { findAll: jest.fn(), findByCase: jest.fn(), create: jest.fn(), updateStatus: jest.fn() };
const mockActivities = { log: jest.fn() };

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TasksService(mockRepo as any, mockActivities as any);
  });

  describe('assignTask', () => {
    const input = { case_id: 'case-0001', title: 'File motion', priority: 'high', assignee_id: USER_LAWYER.id };

    it('creates task and logs activity', async () => {
      mockRepo.create.mockResolvedValue(MOCK_TASK);
      const result = await service.assignTask(input as any, TENANT_A, USER_LAWYER.id);

      expect(mockRepo.create).toHaveBeenCalledWith(input, TENANT_A);
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_LAWYER.id, 'task.created', 'task',
        MOCK_TASK.id, input.case_id, { title: MOCK_TASK.title },
      );
      expect(result.id).toBe(MOCK_TASK.id);
    });

    it('links task to correct case_id', async () => {
      mockRepo.create.mockResolvedValue(MOCK_TASK);
      await service.assignTask(input as any, TENANT_A, USER_LAWYER.id);
      const [calledInput] = mockRepo.create.mock.calls[0];
      expect(calledInput.case_id).toBe('case-0001');
    });
  });

  describe('updateTaskStatus', () => {
    it('moves task to in_progress and logs', async () => {
      const updated = { ...MOCK_TASK, status: 'in_progress' };
      mockRepo.updateStatus.mockResolvedValue(updated);

      const result = await service.updateTaskStatus(
        { id: MOCK_TASK.id, status: 'in_progress' as any }, TENANT_A, USER_LAWYER.id,
      );

      expect(result.status).toBe('in_progress');
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_LAWYER.id, 'task.status_changed', 'task',
        MOCK_TASK.id, MOCK_TASK.case_id, { status: 'in_progress' },
      );
    });

    it('moves task to completed', async () => {
      mockRepo.updateStatus.mockResolvedValue({ ...MOCK_TASK, status: 'completed' });
      const result = await service.updateTaskStatus(
        { id: MOCK_TASK.id, status: 'completed' as any }, TENANT_A, USER_LAWYER.id,
      );
      expect(result.status).toBe('completed');
    });
  });

  describe('getCaseTasks', () => {
    it('filters tasks by case and tenant', async () => {
      mockRepo.findByCase.mockResolvedValue([MOCK_TASK]);
      await service.getCaseTasks('case-0001', TENANT_A);
      expect(mockRepo.findByCase).toHaveBeenCalledWith('case-0001', TENANT_A);
    });
  });
});
