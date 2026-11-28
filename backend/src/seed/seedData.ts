/**
 * AEGIS Volopay – Synthetic Seed Data
 * Run with: npm run seed
 *
 * Seeds 10 realistic engineering incidents with notes and activity logs.
 */

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Incident, Counter } from '../models/Incident';

const SEED_INCIDENTS = [
  {
    title: 'Payment gateway returning 504 timeouts',
    description:
      'The Stripe payment gateway integration is experiencing intermittent 504 Gateway Timeout errors. Approximately 15% of checkout requests are failing. Users are unable to complete purchases. Error rate spiked at 02:14 UTC.',
    priority: 'critical',
    category: 'third-party',
    impact:
      'All users attempting checkout are affected. Estimated revenue loss of $4,000/hr. 350+ failed transactions in last 30 minutes.',
    assignedTeam: 'Payments',
    reportedBy: 'PagerDuty Alert',
    status: 'investigating',
    notes: [
      {
        author: 'Priya Sharma',
        content:
          'Confirmed timeout errors starting at 02:14 UTC. Stripe status page shows no reported issues on their end. Investigating our gateway configuration.',
      },
      {
        author: 'Claude',
        content:
          'Recommend checking recent deployments to the payment service and reviewing connection pool settings. Also check if the timeout threshold was recently changed.',
      },
    ],
    activityLogExtra: [
      { action: 'PagerDuty alert triggered', performedBy: 'PagerDuty' },
      { action: 'Status changed: open → investigating', performedBy: 'Priya Sharma' },
    ],
  },
  {
    title: 'Auth service returning 503 on login endpoint',
    description:
      'The /auth/login endpoint is intermittently returning HTTP 503 Service Unavailable. Load balancer health checks are failing for 2 of 4 auth service pods. JWT generation is impacted.',
    priority: 'high',
    category: 'application',
    impact:
      'Approximately 25% of login attempts are failing. New user sessions cannot be created. Existing sessions with valid JWTs are unaffected.',
    assignedTeam: 'Backend',
    reportedBy: 'Monitoring Alert',
    status: 'identified',
    notes: [
      {
        author: 'Arjun Mehta',
        content:
          'Root cause identified: memory leak in auth-service v2.3.1 introduced in deployment at 01:30 UTC. Two pods have OOM-killed and are not recovering.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Arjun Mehta' },
      { action: 'Status changed: investigating → identified', performedBy: 'Arjun Mehta' },
      { action: 'Root cause: memory leak in auth-service v2.3.1', performedBy: 'Arjun Mehta' },
    ],
  },
  {
    title: 'Dashboard queries degraded – p99 latency > 8s',
    description:
      'The main analytics dashboard is loading extremely slowly. Database queries for the reports page are hitting full table scans due to a missing index. p99 latency has increased from 400ms to 8.2s.',
    priority: 'medium',
    category: 'database',
    impact:
      'All users accessing the analytics dashboard experience slow load times. No data loss. Background jobs are unaffected.',
    assignedTeam: 'Platform',
    reportedBy: 'Datadog Alert',
    status: 'monitoring',
    notes: [
      {
        author: 'Sneha Kapoor',
        content:
          'Added missing composite index on (org_id, created_at). Query time dropped from 8.2s to 180ms. Monitoring for 30 minutes before closing.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Sneha Kapoor' },
      { action: 'Status changed: investigating → identified', performedBy: 'Sneha Kapoor' },
      { action: 'Fix deployed: added composite index on (org_id, created_at)', performedBy: 'Sneha Kapoor' },
      { action: 'Status changed: identified → monitoring', performedBy: 'Sneha Kapoor' },
    ],
  },
  {
    title: 'Email notification delivery delayed by 45+ minutes',
    description:
      'Transactional emails (OTP, password reset, invoice notifications) are being delayed by 45–90 minutes. The email queue processor was restarted incorrectly during maintenance and is operating at reduced throughput.',
    priority: 'low',
    category: 'application',
    impact:
      'Users are not receiving time-sensitive emails promptly. OTP expiry is causing login failures for some users.',
    assignedTeam: 'Notifications',
    reportedBy: 'Support Ticket #4421',
    status: 'resolved',
    resolvedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        author: 'Rahul Verma',
        content:
          'Queue processor restarted with correct worker count (8 workers). Email throughput restored to normal. Queue depth draining at ~500 emails/min.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Rahul Verma' },
      { action: 'Status changed: investigating → resolved', performedBy: 'Rahul Verma' },
      { action: `Incident resolved`, performedBy: 'Rahul Verma' },
    ],
  },
  {
    title: 'CDN cache invalidation failing for static assets',
    description:
      'After the latest frontend deployment, old cached JavaScript bundles are being served to users. The CDN cache invalidation API is returning 500 errors from the CDN provider. Users see stale UI.',
    priority: 'high',
    category: 'infrastructure',
    impact:
      'All users on the web app see the previous version of the frontend. New features are invisible. Potential JS errors from mismatched frontend/backend API contracts.',
    assignedTeam: 'Infrastructure',
    reportedBy: 'Deployment Pipeline',
    status: 'open',
    notes: [],
    activityLogExtra: [],
  },
  {
    title: 'MongoDB replica set replication lag exceeding 30s',
    description:
      'The MongoDB replica set secondary nodes are lagging behind the primary by 30–45 seconds. The secondary node `mongo-db-02` is running at high I/O due to a large unindexed aggregation query run by a background job.',
    priority: 'critical',
    category: 'database',
    impact:
      'Read queries routed to secondaries are returning stale data. Failover risk if primary becomes unavailable. Analytics reports show incorrect data.',
    assignedTeam: 'Database',
    reportedBy: 'MongoDB Atlas Alert',
    status: 'open',
    notes: [],
    activityLogExtra: [],
  },
  {
    title: 'Mobile app crash on login screen – iOS 17.5',
    description:
      'iOS users on version 17.5 and above are experiencing a crash immediately after entering credentials on the login screen. The crash is caused by a nil pointer exception in the biometric authentication flow introduced in app version 3.2.0.',
    priority: 'high',
    category: 'application',
    impact:
      'All iOS 17.5+ users unable to log in via mobile app. Android and web users unaffected. Approximately 18% of active mobile user base affected.',
    assignedTeam: 'Mobile',
    reportedBy: 'Crashlytics Alert',
    status: 'investigating',
    notes: [
      {
        author: 'Ananya Singh',
        content:
          'Crash confirmed in Crashlytics. Stack trace points to BiometricAuthManager.swift line 142. The LAContext evaluation callback is not unwrapping optional correctly on iOS 17.5.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Ananya Singh' },
    ],
  },
  {
    title: 'API rate limiter blocking legitimate requests',
    description:
      'After rate limiter configuration update, legitimate API calls from enterprise customers are being throttled at 1/10th of their contracted rate limit. Redis key namespacing was not updated causing all tenants to share the same bucket.',
    priority: 'medium',
    category: 'application',
    impact:
      'Enterprise customers experiencing intermittent 429 Too Many Requests. SLA breach risk for 3 customers. API integrations disrupted.',
    assignedTeam: 'Backend',
    reportedBy: 'Customer Report',
    status: 'resolved',
    resolvedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        author: 'Vikram Nair',
        content:
          'Fixed Redis key format from `rl:{endpoint}` to `rl:{tenant_id}:{endpoint}`. Deployed hotfix v2.4.1. Rate limits now isolated per tenant.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Vikram Nair' },
      { action: 'Status changed: investigating → resolved', performedBy: 'Vikram Nair' },
    ],
  },
  {
    title: 'S3 bucket public access misconfiguration',
    description:
      'An S3 bucket used for internal build artifacts was accidentally set to public read access during infrastructure-as-code refactor. The bucket contains compiled source maps and deployment manifests.',
    priority: 'high',
    category: 'security',
    impact:
      'Internal build artifacts and source maps are publicly accessible. No customer data is in this bucket. Potential reconnaissance vector for attackers.',
    assignedTeam: 'Security',
    reportedBy: 'AWS Security Hub',
    status: 'identified',
    notes: [
      {
        author: 'Kiran Desai',
        content:
          'Bucket ACL reverted to private. Access logs reviewed – no unauthorized external access detected in the 4-hour exposure window. Terraform fix in PR #892.',
      },
    ],
    activityLogExtra: [
      { action: 'AWS Security Hub alert triggered', performedBy: 'AWS Security Hub' },
      { action: 'Status changed: open → investigating', performedBy: 'Kiran Desai' },
      { action: 'Bucket ACL set back to private', performedBy: 'Kiran Desai' },
      { action: 'Status changed: investigating → identified', performedBy: 'Kiran Desai' },
    ],
  },
  {
    title: 'Webhook delivery failures to third-party integrations',
    description:
      'Outbound webhooks to Zapier, Slack, and customer-configured endpoints are failing with connection timeout errors. The webhook delivery service is unable to reach external endpoints due to an overly restrictive egress firewall rule pushed by the network team.',
    priority: 'medium',
    category: 'network',
    impact:
      'All outbound webhook deliveries failing. 1,200+ webhook events queued. Zapier, Slack, and customer automation integrations are non-functional.',
    assignedTeam: 'Integrations',
    reportedBy: 'Datadog Alert',
    status: 'monitoring',
    notes: [
      {
        author: 'Meera Joshi',
        content:
          'Network team reverted the firewall rule. Webhook delivery service processing backlog. Monitoring delivery success rate – currently at 98.2%.',
      },
    ],
    activityLogExtra: [
      { action: 'Status changed: open → investigating', performedBy: 'Meera Joshi' },
      { action: 'Root cause: egress firewall rule blocking external HTTP', performedBy: 'Meera Joshi' },
      { action: 'Firewall rule reverted by network team', performedBy: 'Network Team' },
      { action: 'Status changed: investigating → monitoring', performedBy: 'Meera Joshi' },
    ],
  },
];

async function seed() {
  await connectDB();

  console.log('\n🌱 Starting seed...');

  // Clear existing data
  await Incident.deleteMany({});
  await Counter.deleteMany({});
  console.log('   ✓ Cleared existing incidents and counters');

  for (const data of SEED_INCIDENTS) {
    const { notes, activityLogExtra, resolvedAt, ...rest } = data as any;

    const incident = new Incident({
      ...rest,
      resolvedAt: resolvedAt ? new Date(resolvedAt) : null,
      notes: (notes || []).map((n: any) => ({
        ...n,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(Date.now() - Math.random() * 3600000),
      })),
      activityLog: [
        {
          _id: new mongoose.Types.ObjectId(),
          action: `Incident created with priority '${rest.priority}'`,
          performedBy: rest.reportedBy,
          timestamp: new Date(Date.now() - Math.random() * 86400000 * 3),
        },
        ...(activityLogExtra || []).map((e: any) => ({
          _id: new mongoose.Types.ObjectId(),
          ...e,
          timestamp: new Date(Date.now() - Math.random() * 3600000 * 2),
        })),
      ],
    });

    await incident.save();
    console.log(`   ✓ Created ${incident.incidentId}: ${incident.title}`);
  }

  console.log(`\n✅ Seed complete – ${SEED_INCIDENTS.length} incidents created.\n`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
