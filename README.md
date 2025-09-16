# Task Management Project

## Overview

The Task Management Project is a web application that allows users to create and manage tasks efficiently. It provides a simple and user-friendly interface for task tracking. The system supports user authentication and ensures that only authorised users can create and manage tasks.

## Technology Stack

- **Backend**: NestJS with Prisma and GraphQL
- **Frontend**: React.js
- **Database**: PostgreSQL
- **Caching**: Redis

## Database Structure

The project includes two main tables:

- **Users Table** - Stores user information such as name, email, password, role and status.
- **Tasks Table** - Stores task details, including title, description, status, and the user who created it.

## Functionality

- **User Authentication**

  - Users can register an account.
  - Users can log in securely.

- **Task Management**

  - Logged-in users can create new tasks.
  - users can view, update, and delete their tasks.
  - Tasks can have different statuses (e.g., pending, in progress, completed).

- **GraphQL API**

  - The backend exposes a GraphQL API to manage users and tasks.
  - Queries, mutations and subscriptions allow interaction with the database.

- **Caching with Redis**

  - Frequently accessed data is cached using Redis to improve performance.

## User Flow

- A user signs up and creates an account.
- The user logs into the system.
- After login, the user can create tasks.
- The user can manage their tasks (edit, update, delete).
- The system stores user and task information in PostgreSQL.
- Redis caching optimizes data retrieval for a better experience.

## Future Improvements

If given more time, the following enhancements would be implemented:

- **More Unit Testing**: Increase test coverage for both frontend and backend to ensure reliability.
- **Dockerization**: Containerize both the backend and frontend for easier deployment and scalability.
- **Rate Limiting**: Implement rate limiting to prevent abuse and enhance security.
- **Logging**: Use Winston or Pino for better log management and debugging.
- **CI/CD Pipeline**: Automate the deployment process using GitHub Actions.
- **Performance Monitoring**: Integrate tools to monitor performance and optimize application speed.
- **Indexing**: Improve search performance by indexing frequently queried fields in the database.
- **Security Enhancements**: Implement measures to protect against SQL Injection and Cross-Site Scripting (XSS).

## Conclusion

This Task Management Project provides a structured and efficient way for users to manage their tasks. With NestJS, Prisma, GraphQL, and Redis, it ensures performance, scalability, and ease of use.

### Prerequisites

### Running Locally

```bash
### Clone the repo

git clone https://github.com/Cyrille09/watchtowr.git

########### REDIS INSTALLATION ###########

## Install Redis on macOS

# First, make sure you have Homebrew installed. From the terminal, run:
brew --version

# Installation:
# From the terminal, run:
brew install redis

# Starting and stopping Redis in the foreground
redis-server # If successful, you'll see the startup logs for Redis, and Redis will be running in the foreground.

# for more detail check the below link
https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/install-redis-on-mac-os/

## Install Redis on Windows

# Check the below link for the installation
https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/install-redis-on-windows/


########### POSTGRES CREATION ###########

### run the command below to create the require database
createdb -h localhost -p 5432 -U postgres watchtowr_dev


########### NODE.JS INSTALLATION ###########

### redirect to the node.js task folder with the below command.
cd watchtowr-nest

### Install the dependencies
npm install

# Create .env file and add the following info
PORT=5018
DATABASE_URL="postgresql://cyrille:@localhost:5432/watchtowr_dev"
APP_NAME=watchtowr-api
NODE_ENV=local
FRONTEND_URL=http://localhost:3018
# Jwt
JWT_ACCESS_SECRET=FECC8BB5E86641EF
JWT_REFRESH_SECRET=23347F1D484D1CBCF333CBF4A4FB7
JWT_ACCESS_EXPIRY_TIME=7d
JWT_REFRESH_EXPIRY_TIME=30d
# Redis
REDIS_URL=redis://localhost:6379 # Redis URL
REDIS_EXPIRY_TIME= 3600
USERS_REDIS_KEY=users
TASKS_REDIS_KEY=tasks
# email
MAILER_PASSWORD=yudjbeuydfklmchj
MAILER_EMAIL="legal500task@gmail.com"


### run the command below for prisma migrate
npm prisma migrate dev

# run the task
npm run start:dev

# API testing with GraphQL Playground with the below url
http://localhost:5018/graphql


########## REACT.JS INSTALLATION ##########

### redirect to the react.js task folder with the below command
cd watchtowr-frontend

### Install the dependencies
npm install

# Create .env file and add the following info
REACT_APP_NODE_ENV="dev"
PORT=3018

# run the task
npm run dev

# copy and past the below url into the browser
http://localhost:5173/


```
