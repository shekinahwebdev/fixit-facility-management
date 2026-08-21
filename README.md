# FixIt – Facility Management System

FixIt is a cloud-based facility issue reporting and maintenance management system. It allows users to report facility problems, track issues, manage categories, and monitor maintenance activities through a web application deployed on AWS.

## Tech Stack

### Frontend
- React
- Vite
- JavaScript

### Backend
- Node.js
- Express.js
- Prisma ORM

### Database
- PostgreSQL
- Amazon RDS

### AWS Infrastructure
- Amazon EC2 – application hosting
- Amazon RDS – PostgreSQL database
- Amazon S3 – issue image storage
- AWS IAM – secure service permissions
- AWS Systems Manager Session Manager – EC2 administration
- Amazon CloudWatch – infrastructure monitoring

## Architecture

The application follows a cloud-based client/server architecture:

```text
User Browser
     |
     v
   Nginx
     |
     +--------------------+
     |                    |
     v                    v
React Frontend       Node.js / Express API
                          |
                 +--------+--------+
                 |                 |
                 v                 v
          Amazon RDS          Amazon S3
          PostgreSQL        Image Storage

The application is hosted on an Amazon EC2 instance. Nginx serves the React frontend and routes API requests to the Node.js/Express backend.

The backend communicates with PostgreSQL running on Amazon RDS using Prisma ORM.

Issue images are stored in Amazon S3. Access to AWS resources is controlled through IAM roles rather than storing AWS credentials directly on the EC2 instance.

Amazon CloudWatch provides monitoring for the deployed infrastructure.

Project Structure

fixit-facility-management/
├── client/          # React frontend
├── server/          # Node.js/Express backend
│   ├── prisma/      # Prisma schema, migrations and seed
│   └── src/         # Backend source code
└── README.md

Database

The production database uses PostgreSQL hosted with Amazon RDS.

Prisma handles database access and migrations.

Production migrations can be applied with:
npx prisma migrate deploy
Development/demo data can be seeded with:
npx prisma db seed


Running Locally
Clone the repository:
git clone https://github.com/shekinahwebdev/fixit-facility-management.git
cd fixit-facility-management


Backend
cd server
npm install
cp .env.example .env
npm start

Frontend
cd client
npm install
cp .env.example .env
npm run dev

Configure the environment variables in each .env file before starting the application.

Production Deployment

The production application is deployed using:

* Amazon EC2
* Nginx
* PM2
* Amazon RDS PostgreSQL
* Amazon S3
* IAM
* Amazon CloudWatch

PM2 keeps the Node.js backend running, while Nginx serves the frontend and proxies API traffic to the backend.

Security

The deployment follows several security practices:

* RDS is not publicly accessible.
* PostgreSQL access is restricted using AWS security groups.
* EC2 accesses S3 through an IAM role.
* AWS access keys are not stored on the EC2 instance.
* Environment secrets are excluded from Git.
* AWS Systems Manager Session Manager can be used for secure EC2 administration.

Monitoring

Amazon CloudWatch is used to monitor EC2 infrastructure metrics such as:

* CPU utilization
* Network traffic
* Instance status checks

Repository

GitHub: https://github.com/shekinahwebdev/fixit-facility-management

Author

Patricia Kanneh

Then scroll down to **Commit changes**.

Use this commit message:

```text
docs: add project README








