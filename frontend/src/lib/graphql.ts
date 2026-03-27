import { gql } from '@apollo/client';

export const GET_DASHBOARD_STATS = gql`
  query DashboardStats {
    dashboardStats {
      activeCases
      pendingTasks
      upcomingHearings
      totalClients
      documentsUploaded
      statusBreakdown {
        status
        count
      }
    }
  }
`;

export const GET_CASES = gql`
  query Cases($limit: Int, $offset: Int) {
    cases(limit: $limit, offset: $offset) {
      items {
        id case_number title status priority court opened_at client_id assigned_lawyer_id
        client { id full_name company }
        assigned_lawyer { id full_name avatar_url }
      }
      totalCount
    }
  }
`;

export const GET_CASE = gql`
  query Case($id: String!) {
    case(id: $id) {
      id case_number title status priority court opened_at closed_at client_id assigned_lawyer_id
      client { id full_name company email phone notes }
      assigned_lawyer { id full_name avatar_url role }
    }
  }
`;

export const CREATE_CASE = gql`
  mutation CreateCase($input: CreateCaseInput!) {
    createCase(input: $input) { id case_number title status }
  }
`;

export const UPDATE_CASE_STATUS = gql`
  mutation UpdateCaseStatus($input: UpdateCaseStatusInput!) {
    updateCaseStatus(input: $input) { id status }
  }
`;

export const GET_TASKS = gql`
  query Tasks {
    tasks { id title status priority due_date case_id assignee_id }
  }
`;

export const GET_CASE_TASKS = gql`
  query CaseTasks($caseId: String!) {
    caseTasks(caseId: $caseId) { 
      id title status priority due_date description feedback type assignee_id case_id
    }
  }
`;

export const ASSIGN_TASK = gql`
  mutation AssignTask($input: AssignTaskInput!) {
    assignTask(input: $input) { id title status }
  }
`;

export const UPDATE_TASK_STATUS = gql`
  mutation UpdateTaskStatus($input: UpdateTaskStatusInput!) {
    updateTaskStatus(input: $input) { id status }
  }
`;

export const UPDATE_TASK_FEEDBACK = gql`
  mutation UpdateTaskFeedback($input: UpdateTaskFeedbackInput!) {
    updateTaskFeedback(input: $input) { id feedback }
  }
`;

export const GET_TENANTS = gql`
  query Tenants {
    tenants { id name slug status created_at }
  }
`;

export const CREATE_TENANT = gql`
  mutation CreateTenant($input: CreateTenantInput!) {
    createTenant(input: $input) { id name slug status }
  }
`;

export const ACTIVATE_TENANT = gql`
  mutation ActivateTenant($id: ID!) {
    activateTenant(id: $id) { id status }
  }
`;

export const GET_UPCOMING_HEARINGS = gql`
  query UpcomingHearings {
    upcomingHearings { id title court scheduled_at status case_id }
  }
`;

export const GET_CASE_HEARINGS = gql`
  query CaseHearings($caseId: String!) {
    caseHearings(caseId: $caseId) { 
      id title court scheduled_at status case_id 
    }
  }
`;

export const SCHEDULE_HEARING = gql`
  mutation ScheduleHearing($input: ScheduleHearingInput!) {
    scheduleHearing(input: $input) { id title scheduled_at }
  }
`;

export const GET_CLIENTS = gql`
  query Clients {
    clients { id full_name email phone company }
  }
`;

export const CREATE_CLIENT = gql`
  mutation CreateClient($input: CreateClientInput!) {
    createClient(input: $input) { id full_name email }
  }
`;

export const GET_CASE_DOCUMENTS = gql`
  query CaseDocuments($caseId: String!) {
    caseDocuments(caseId: $caseId) { id name type size_bytes created_at uploaded_by }
  }
`;

export const GET_TENANT_DOCUMENTS = gql`
  query TenantDocuments {
    tenantDocuments {
      id
      name
      type
      size_bytes
      created_at
      case_id
      case {
        case_number
        title
      }
    }
  }
`;

export const UPLOAD_DOCUMENT = gql`
  mutation UploadDocument($input: UploadDocumentInput!) {
    uploadDocument(input: $input) { id name storage_path }
  }
`;

export const GET_DOCUMENT_SIGNED_URL = gql`
  query DocumentSignedUrl($documentId: String!) {
    documentSignedUrl(documentId: $documentId) {
      url
      expires_at
    }
  }
`;

export const GET_ME = gql`
  query Me {
    me { id email full_name role avatar_url permissions created_at password_reset_required }
  }
`;

export const GET_TEAM_MEMBERS = gql`
  query TeamMembers {
    teamMembers { id email full_name role avatar_url created_at password_reset_required }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($newPassword: String!) {
    changePassword(newPassword: $newPassword) {
      id
      password_reset_required
    }
  }
`;

export const GET_ARCHIVED_CASES = gql`
  query ArchivedCases {
    archivedCases {
      id
      case_id
      reason
      archived_at
      archived_by
      case {
        id
        case_number
        title
      }
    }
  }
`;

export const ARCHIVE_CASE = gql`
  mutation ArchiveCase($input: ArchiveCaseInput!) {
    archiveCase(input: $input) {
      id
      case_id
    }
  }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) { id email full_name avatar_url role }
  }
`;

export const UPDATE_USER_ROLE = gql`
  mutation UpdateUserRole($input: UpdateUserRoleInput!) {
    updateUserRole(input: $input) { id email full_name role }
  }
`;

export const CREATE_USER = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) { id email full_name role created_at password_reset_required }
  }
`;

export const DELETE_ACCOUNT = gql`
  mutation DeleteAccount {
    deleteAccount
  }
`;
