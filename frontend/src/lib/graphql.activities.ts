import { gql } from '@apollo/client';

export const GET_CASE_ACTIVITIES = gql`
  query CaseActivities($caseId: String!) {
    caseActivities(caseId: $caseId) {
      id action entity_type entity_id created_at
      users { full_name avatar_url }
    }
  }
`;

export const GET_RECENT_ACTIVITIES = gql`
  query RecentActivities($limit: Float) {
    recentActivities(limit: $limit) {
      id action entity_type entity_id created_at case_id
      users { full_name avatar_url }
    }
  }
`;
