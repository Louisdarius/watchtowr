// import { gql } from "@apollo/client";
import gql from "graphql-tag";

export const TaskCreated = gql`
  subscription {
    taskCreated {
      id
      title
      description
      status
      priority
      created_at
      due_date
      user_id
    }
  }
`;

export const TaskUpdated = gql`
  subscription {
    taskUpdated {
      id
      title
      description
      status
      priority
      created_at
      due_date
      user_id
    }
  }
`;

export const TaskDeleted = gql`
  subscription {
    taskDeleted {
      id
      title
      description
      status
      priority
      created_at
      due_date
      user_id
    }
  }
`;

export const UserUpdated = gql`
  subscription {
    userUpdated {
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
