import { gql } from "@apollo/client";

/**
 * Tasks mutations
 */
export const CreateTask = gql`
  mutation CreateTask(
    $title: String!
    $description: String!
    $priority: String!
    $due_date: DateTime!
    $status: String!
    $user_id: Int!
  ) {
    createTask(
      createTaskInput: {
        title: $title
        description: $description
        priority: $priority
        due_date: $due_date
        status: $status
        user_id: $user_id
      }
    ) {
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

export const UpdateTask = gql`
  mutation UpdateTask(
    $title: String!
    $description: String!
    $priority: String!
    $due_date: DateTime!
    $status: String!
    $id: Int!
  ) {
    updateTask(
      updateTaskInput: {
        title: $title
        description: $description
        priority: $priority
        due_date: $due_date
        status: $status
        id: $id
      }
    ) {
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

export const RemoveTask = gql`
  mutation RemoveTask($id: Int!) {
    removeTask(id: $id) {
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

/**
 * Users mutations
 */
export const CreateUser = gql`
  mutation CreateUser($name: String!, $email: String!, $password: String!) {
    createUser(
      createUserInput: { name: $name, email: $email, password: $password }
    ) {
      user {
        id
        email
        name
        role
        status
        photo_url
        created_at
      }
      accessToken
      refreshToken
    }
  }
`;

export const UpdateMyProfile = gql`
  mutation UpdateMyProfile($name: String!) {
    updateMyProfile(updateMyProfileInput: { name: $name }) {
      id
      email
      name
      role
      status
      photo_url
      created_at
    }
  }
`;

export const SignIn = gql`
  mutation SignIn($email: String!, $password: String!) {
    signIn(signInInput: { email: $email, password: $password }) {
      user {
        id
        email
        name
        role
        status
        photo_url
        created_at
      }
      accessToken
      refreshToken
    }
  }
`;

export const RequestResetPassword = gql`
  mutation requestResetPassword($email: String!) {
    requestResetPassword(requestResetPasswordInput: { email: $email }) {
      accessToken
    }
  }
`;

export const ResetPassword = gql`
  mutation ResetPassword(
    $email: String!
    $password: String!
    $accessToken: String!
    $confirmPassword: String!
  ) {
    resetPassword(
      resetPasswordInput: {
        email: $email
        password: $password
        accessToken: $accessToken
        confirmPassword: $confirmPassword
      }
    )
  }
`;

export const ResetActiveUserPassword = gql`
  mutation ResetActiveUserPassword(
    $email: String!
    $password: String!
    $accessToken: String!
    $confirmPassword: String!
    $currentPassword: String!
  ) {
    resetPassword(
      resetPasswordInput: {
        email: $email
        password: $password
        accessToken: $accessToken
        confirmPassword: $confirmPassword
        currentPassword: $currentPassword
      }
    )
  }
`;

export const RefreshToken = gql`
  mutation RefreshToken($accessToken: String!) {
    refreshToken(refreshTokenInput: { accessToken: $accessToken }) {
      accessToken
    }
  }
`;

export const RemoveMyProfile = gql`
  mutation {
    removeMyProfile {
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
