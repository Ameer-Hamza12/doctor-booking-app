# AWS Architecture Solutions

## Scenario A: Scaling for 10x Traffic
To handle a sudden 10x surge in traffic, I would implement the following scaling strategy:

1.  **Horizontal Pod Autoscaling (EKS) or Auto Scaling Group (EC2)**:
    -   Deploy the Node.js backend using Amazon EKS (Kubernetes) or EC2 instances within an Auto Scaling Group.
    -   Configure Scaling Policies based on CPU utilization or Request Count per Target.
2.  **Elastic Load Balancing (ALB)**:
    -   Use an Application Load Balancer to distribute incoming traffic across the fleet of healthy instances.
3.  **Database Scaling (DocumentDB/RDS)**:
    -   Migrate from a single local instance to **Amazon DocumentDB** (MongoDB compatible).
    -   Enable **Read Replicas** to offload read traffic (doctor searches).
    -   Scale the instance size or use DocumentDB's auto-scaling storage features.
4.  **Caching (ElastiCache for Redis)**:
    -   Implement Redis to cache frequently accessed data like the available doctors list to reduce DB load.
5.  **CDN (CloudFront)**:
    -   Serve the React frontend assets via CloudFront to reduce latency and offload traffic from the origin server.

## Scenario B: Secure Document Storage (PDFs/Images)
To store patient medical documents securely, I would use **Amazon S3** with the following architecture:

1.  **Storage**: Amazon S3 (Standard or Intelligent-Tiering).
2.  **Security**:
    -   **Server-Side Encryption (SSE-KMS)**: Encrypt all data at rest using AWS KMS keys.
    -   **Private Bucket**: Disable all public access to the bucket.
    -   **Pre-signed URLs**: The backend generates temporary (e.g., 5-minute) pre-signed URLs for authenticated users to view/download their specific documents.
3.  **Access Control**:
    -   Use IAM Roles for the backend server to access S3.
    -   Audit logs with **AWS CloudTrail** and **S3 Access Logs**.

## Scenario C: Sending 50,000 Reminder Emails at 8 AM
To implement this efficiently, I would use **Amazon SES (Simple Email Service)** combined with an asynchronous task architecture:

1.  **Job Scheduling (EventBridge)**:
    -   Use Amazon EventBridge to trigger a Lambda function every morning at 8 AM.
2.  **Queueing (SQS)**:
    -   The Lambda function scans the DB for appointments today and pushes "Email Tasks" into an **Amazon SQS** queue. This decouples the search logic from the sending logic.
3.  **Worker (Lambda/EC2 Workers)**:
    -   A secondary Lambda function (or worker fleet) scales automatically to consume messages from SQS and send emails via SES.
4.  **Deliverability**:
    -   Use Amazon SES dedicated IP addresses if volume is consistent.
    -   Monitor bounce rates and complaints using SES dashboards.
