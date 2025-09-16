import { gql } from "@apollo/client";

export const GetUsers = gql`
  query {
    users {
      id
      name
      email
      status
      role
      photo_url
      created_at
      updated_at
    }
  }
`;

export const GetUser = gql`
  query User($userId: Int!) {
    user(id: $userId) {
      id
      name
      email
      status
      role
      photo_url
      created_at
      updated_at
    }
  }
`;

export const GetUserProfile = gql`
  query {
    me {
      id
      name
      email
      photo_url
      status
      role
      created_at
    }
  }
`;

export const GetTasks = gql`
  query {
    tasks {
      id
      title
      description
      due_date
      status
      priority
      user_id
      created_at
    }
  }
`;

export const GetUserTasks = gql`
  query UserTasks(
    $pageNumber: Int
    $itemsPerPage: Int
    $status: String
    $priority: String
    $filter: String
  ) {
    userTasks(
      pageNumber: $pageNumber
      itemsPerPage: $itemsPerPage
      status: $status
      priority: $priority
      filter: $filter
    ) {
      tasks {
        id
        title
        description
        status
        priority
        created_at
        due_date
        user_id
      }
      total
      itemsPerPage
      page
    }
  }
`;

export const GetTask = gql`
  query Task($taskId: Int!) {
    task(id: $taskId) {
      id
      title
      description
      due_date
      status
      priority
      user_id
      created_at
    }
  }
`;

export const UserTotalTasks = gql`
  query {
    userTotalTasks {
      total
      todo
      inProgress
      completed
    }
  }
`;
