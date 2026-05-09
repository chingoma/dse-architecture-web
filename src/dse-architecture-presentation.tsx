import {
  H1, H2, Text, Stack, Grid, Row, Card, CardHeader, CardBody,
  Table, Stat, Callout, Divider, Pill, Button,
  useCanvasState, useHostTheme, computeDAGLayout,
} from './canvas-shim';

// ── Shared DAG renderer ───────────────────────────────────────────────────────
function DAGDiagram({
  nodes,
  edges,
  direction = 'vertical',
  nodeWidth = 200,
  nodeHeight = 44,
  rankGap = 56,
  nodeGap = 28,
}: {
  nodes: { id: string; label?: string; highlight?: boolean }[];
  edges: { from: string; to: string }[];
  direction?: 'vertical' | 'horizontal';
  nodeWidth?: number;
  nodeHeight?: number;
  rankGap?: number;
  nodeGap?: number;
}) {
  const theme = useHostTheme();
  const layout = computeDAGLayout({
    nodes: nodes.map((n) => ({ id: n.id })),
    edges,
    direction,
    nodeWidth,
    nodeHeight,
    rankGap,
    nodeGap,
    padding: 24,
  });
  const labelMap = new Map(nodes.map((n) => [n.id, n.label || n.id]));
  const highlightSet = new Set(nodes.filter((n) => n.highlight).map((n) => n.id));

  return (
    <div style={{ position: 'relative', width: layout.width, height: layout.height }}>
      <svg
        style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible', pointerEvents: 'none' }}
        width={layout.width}
        height={layout.height}
      >
        <defs>
          <marker id="dse-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill={theme.stroke.secondary} />
          </marker>
        </defs>
        {layout.edges.map((e, i) => (
          <line
            key={i}
            x1={e.sourceX} y1={e.sourceY}
            x2={e.targetX} y2={e.targetY}
            stroke={e.isBackEdge ? theme.accent.primary : theme.stroke.secondary}
            strokeWidth={1.5}
            strokeDasharray={e.isBackEdge ? '4 3' : undefined}
            markerEnd="url(#dse-arrow)"
          />
        ))}
      </svg>
      {layout.nodes.map((n) => (
        <div
          key={n.id}
          style={{
            position: 'absolute',
            left: n.x,
            top: n.y,
            width: nodeWidth,
            height: nodeHeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: highlightSet.has(n.id) ? theme.accent.primary : theme.fill.secondary,
            border: `1px solid ${highlightSet.has(n.id) ? theme.accent.primary : theme.stroke.primary}`,
            borderRadius: 6,
            padding: '2px 8px',
            boxSizing: 'border-box',
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: highlightSet.has(n.id) ? theme.text.onAccent : theme.text.primary,
              textAlign: 'center',
              lineHeight: '14px',
              whiteSpace: 'pre-line',
            }}
          >
            {labelMap.get(n.id) || n.id}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Layered architecture block ────────────────────────────────────────────────
function ArchLayer({ label, items, bg, theme }: { label: string; items: string[]; bg: string; theme: ReturnType<typeof useHostTheme> }) {
  return (
    <div style={{ border: `1px solid ${theme.stroke.primary}`, borderRadius: 6, padding: '10px 14px', background: bg }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: theme.text.tertiary, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {items.map((item) => (
          <div
            key={item}
            style={{
              background: theme.bg.elevated,
              border: `1px solid ${theme.stroke.secondary}`,
              borderRadius: 4,
              padding: '3px 10px',
              fontSize: 11,
              color: theme.text.primary,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab 1: Executive Overview ─────────────────────────────────────────────────
function TabExecutiveOverview() {
  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>DSE Trading Platform — Architecture Overview</H1>
        <Text tone="secondary">Dar es Salaam Stock Exchange · Microservices on Kubernetes · May 2026</Text>
      </Stack>

      <Grid columns={4} gap={16}>
        <Stat value="18" label="Backend Services" />
        <Stat value="6" label="Frontend Apps (BFF)" />
        <Stat value="3" label="Environments (dev/uat/prod)" />
        <Stat value="19" label="PostgreSQL Databases" />
        <Stat value="25+" label="Kafka Topics" />
        <Stat value="3" label="Kafka Brokers (Prod)" />
        <Stat value="3" label="Redis VMs (Prod)" />
        <Stat value="38" label="Helm App Releases" />
      </Grid>

      <Divider />
      <H2>Platform Summary</H2>
      <Text>
        A cloud-native, event-driven microservices system running on RKE2 Kubernetes (v1.34.3), covering the full
        lifecycle of DSE exchange operations: investor onboarding and KYC, secondary market order management via
        FIX protocol, IPO and rights issue capital markets, GePG payment integration, real-time investor portfolio
        management, and multi-channel notification delivery. The platform is JWT-centric — IAM (Spring Authorization
        Server 4.0) is the sole OAuth2 Authorization Server; all services validate tokens via a shared JWKS endpoint.
        Infrastructure is Ansible-provisioned with Linkerd service mesh providing transparent mTLS for all in-cluster traffic.
      </Text>

      <Divider />
      <H2>Technology Fingerprint</H2>
      <Row wrap gap={6}>
        {['Java 21', 'Spring Boot 3.4–4.0', 'Apache Kafka', 'PostgreSQL', 'Redis',
          'RKE2 v1.34.3', 'Linkerd mTLS', 'Jenkins CI/CD', 'Harbor v2.14.2',
          'Helm OCI Charts', 'Cosign Signing', 'ELK 8.11.3', 'Prometheus + Grafana',
          'QuickFIX/J', 'Apache Camel 4.x', 'Next.js 14–16', 'Vite + React Router',
          'Ansible IaC', 'Longhorn v1.11.0', 'Gitea SCM'].map((t) => (
          <Pill key={t}>{t}</Pill>
        ))}
      </Row>

      <Divider />
      <H2>Key Design Decisions</H2>
      <Grid columns={3} gap={12}>
        {[
          {
            title: 'Domain Isolation',
            body: 'Each service owns its own PostgreSQL database. No shared schemas. Flyway manages all schema changes (except Onboarding/NIDA which use ddl-auto=update — a confirmed gap requiring remediation).',
          },
          {
            title: 'Event-Driven Core',
            body: 'The order lifecycle is fully asynchronous over Kafka. FIX Middleware produces execution events; OMS consumes and persists them; Holdings listens for fill events. No synchronous coupling between execution components.',
          },
          {
            title: 'Unified Identity',
            body: 'IAM is the sole OAuth2 Authorization Server. trading-core-security provides IamJwtAuthoritiesConverter and IamPermissionEvaluator to all services via trading-core-starter auto-configuration.',
          },
          {
            title: 'BFF Pattern',
            body: 'All Next.js and nginx-fronted frontend apps act as Backend-for-Frontend proxies. The browser calls same-origin paths; route handlers proxy to the gateway. Credentials flow as httpOnly cookies in most apps — no CORS required.',
          },
          {
            title: 'Supply Chain Security',
            body: 'Docker images are signed with Cosign at build time by Jenkins. The deploy pipeline verifies the signature before every Helm upgrade. Harbor replicates images from UAT to prod registry by immutable digest.',
          },
          {
            title: 'Shared Library (trading-core)',
            body: 'A Maven multi-module library (BOM, API contracts, domain, security, starter, reference-client) ensures consistent response envelopes (GenericRestResponse), UUIDv7 entities, and JWT handling across all consuming services.',
          },
        ].map((c) => (
          <Card key={c.title}>
            <CardHeader>{c.title}</CardHeader>
            <CardBody>
              <Text size="small">{c.body}</Text>
            </CardBody>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}

// ── Tab 2: Business Capabilities ──────────────────────────────────────────────
function TabBusinessCapabilities() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Business Capability Map</H1>
        <Text tone="secondary">Domain ownership across the DSE microservices ecosystem — confirmed from all repositories</Text>
      </Stack>
      <Table
        headers={['Domain', 'Owner Service(s)', 'Capability Summary']}
        rows={[
          ['Identity & Access', 'IAM', 'OAuth2 Authorization Server, JWT issuance, MFA, OTP, user/role/permission RBAC, broker/issuer/advisor profiles, gateway admin bootstrap, rate limiting'],
          ['API Gateway', 'Gateway', 'Dynamic Apache Camel routes, JWT + rate-limit enforcement, Redis route registry, service discovery, audit log, multi-cluster routing, investor dashboard'],
          ['Reference Data & Validation', 'Trading Core', 'Securities master, broker registry, CIF-to-investorId resolution, order validation rules, order status matrix, beneficiary commissions, market status'],
          ['Order Management', 'OMS', 'Investor/broker/admin/integrator order APIs, GePG payment integration, commission/fee calculation, FIX execution consumption, trade capture, audit pipeline'],
          ['FIX Protocol Bridge', 'FIX Middleware', 'QuickFIX/J sessions to STT exchange, ATS SOAP data sync, Kafka bridge for OMS, security definition ingestion, part-details reporting, GraphQL admin'],
          ['Investor Onboarding', 'Onboarding', 'KYC (resident/joint/corporate/foreigner/minor), CDS account creation, broker link management, NIDA integration, file handling, dashboard'],
          ['National ID Verification', 'NIDA', 'SOAP/XML bridge to Tanzania NIDA infrastructure, local verification cache, simulator mode for testing'],
          ['IPO Capital Markets', 'IPO', 'IPO offering management, subscriptions, payments, allocations, refunds, investor/admin APIs, Quartz scheduling, analytics'],
          ['Rights Issue Capital Markets', 'Rights Issue', 'Rights issue entitlements, subscriptions, GePG payment flows (Kafka), CDS-only allocations, reporting, export (PDF/XLSX)'],
          ['Payments (GePG)', 'GePG + OMS', 'GePG payment gateway adapter: bill requests via Kafka, HTTP outbound to MTP, control number publication, payment notification routing'],
          ['Investor Holdings', 'Investor Holdings', 'Authoritative investor portfolio positions synced from FIX execution, IPO and rights issue allocation events via Kafka'],
          ['Broker Management', 'Broker Service', 'Broker onboarding case approval, CDS link management, investor structure workflow, portfolio and market helpers, Apache Camel routing'],
          ['Platform Administration', 'Admin Service', 'Platform settings, market sessions, holidays, bank master, MNO/SMS templates, FAQ management, EBO configuration, trading-core sync'],
          ['Notification Delivery', 'Notification', 'Email (Microsoft Graph), SMS (Infobip), WhatsApp, Slack, newsletters — Kafka-driven ingestion, Apache Camel routing to channels'],
          ['Reconciliation', 'Reconciliation', 'Multi-source reconciliation: internal orders vs ATS vs CSD vs SQL Server MTP legacy data, Quartz-scheduled jobs, webhook, analytics'],
          ['Reporting', 'Reporting', 'Multi-datasource reporting (PostgreSQL + MSSQL), JOOQ queries, scheduled report generation, Spring Boot 3.4.11'],
          ['Activity Audit', 'User Activities', 'Central user activity ingestion via Kafka topic (user-activity.ingest), queryable audit trail for compliance and analytics'],
          ['Legacy Integration', 'MSMQ', 'MSMQ pledge/settlement messaging via JNA native bindings (Java 17), bridge to Windows MSMQ infrastructure for legacy clearing systems'],
          ['Frontend — Investor', 'investor-portal', 'Next.js 14 BFF app for retail investors: order placement, portfolio view, IPO subscription, rights issue, notifications. Port 10118.'],
          ['Frontend — Operations', 'admin + gateway-ui-next', 'Vite/nginx admin shell for IAM/OMS/FIX/core operations (port 10120). Next.js 16 gateway management UI with OpenAPI codegen (port 10120).'],
          ['Frontend — Capital Markets', 'ipo-ui + rightsissue-ui', 'Next.js 14 apps for IPO administration (port 9590) and rights issue operators (port 10119). Separate BFF patterns.'],
          ['Frontend — FIX Operations', 'fix-middleware-ui', 'Next.js 14 FIX middleware operator interface with OpenAPI-generated types and optional BFF proxy (port 10106).'],
        ]}
        striped
        stickyHeader
      />
    </Stack>
  );
}

// ── Tab 3: Services Landscape ─────────────────────────────────────────────────
function TabServicesLandscape() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Microservices Landscape</H1>
        <Text tone="secondary">All 18 backend services — ports, versions, databases, Kafka role, and security posture confirmed from repositories</Text>
      </Stack>

      <Table
        headers={['Service', 'Port', 'Spring Boot', 'Primary Database', 'Flyway', 'Kafka Role', 'Auth Enforcement']}
        rows={[
          ['IAM', '10101 /api', '4.0.0', 'iam + iam_audit', 'V55', 'Producer (WhatsApp, OTP)', 'Authorization Server — issues all JWTs'],
          ['Gateway', '10102', '3.4.5', 'gateway_dev + gateway_audit_dev', 'V22', 'Wired — no active listeners found', 'OAuth2 RS + CookieAndBearerFilter + Rate Limit'],
          ['Trading Core', '10100', '3.4.5', 'core_db (V60)', 'V60', 'Consumer + Producer (matrix, commission)', 'permitAll() — SECURITY RISK'],
          ['FIX Middleware', '10105', '4.0.2', 'fix_middleware + logs + audit', 'V24', 'Consumer (order.*) + Producer (execution.*)', 'OAuth2 RS (app.security.enabled toggle)'],
          ['OMS', '10124 /api', '4.0.3', 'oms_uat + oms_audit_uat', 'V52 primary + V6 audit', 'Consumer (fix, gepg, matrix) + Producer (oms.*)', 'OAuth2 RS + @PreAuthorize'],
          ['Onboarding', '10105 — PORT CONFLICT', '4.0.1', 'onboarding', 'NONE — ddl=update', 'Producer (onboarding.completed, investor.trading.account)', 'OAuth2 RS'],
          ['IPO', '10108 /api', '3.5.10', 'ipo_dev', 'Yes', 'None (no spring-kafka dependency)', 'OAuth2 RS (app.security.enabled toggle)'],
          ['Rights Issue', '10109 /api', '3.5.10', 'rightsissue', 'Yes', 'Consumer (gepg.*) + Producer (gepg.bill.request)', 'OAuth2 RS (toggle) + @PreAuthorize'],
          ['Notification', '10111', '3.4.5', 'trading_notification', 'Yes', 'Consumer — email/SMS/WhatsApp/newsletter topics', 'OAuth2 RS (optional scope)'],
          ['Investor Holdings', '10122 /api', '3.3.0', 'investor_holdings', 'Yes', 'Consumer (oms.order.fill, fix.execution, ipo/ri alloc)', 'OAuth2 RS (app.iam defaults off)'],
          ['Broker Service', '10125 /api', '4.0.2', 'broker + broker_audit', 'Yes (custom PrimaryFlywayMigrationConfig)', 'Consumer (onboarding.cds-link) + Producer (broker.*)', 'OAuth2 RS + @PreAuthorize'],
          ['Admin Service', '10120', '3.4.5', 'admin_db', 'Yes', 'None', 'OAuth2 RS (app.iam.security defaults off)'],
          ['GePG', '10126 /api', '4.0.1', 'gepg', 'Yes', 'Consumer (gepg.bill.request) + Producer (gepg.control.number, gepg.payment.notification)', 'OAuth2 RS (enabled=true)'],
          ['NIDA', '10110', '4.0.1', 'nida', 'NONE — ddl=update', 'None', 'NO AUTHENTICATION — CRITICAL RISK'],
          ['MSMQ', '8081', '3.2.0 / Java 17', 'msmq_manager', 'Yes', 'None', 'Spring Security (basic)'],
          ['User Activities', '10130 /api', '3.4.5', 'user_activities', 'Yes (custom FlywayConfig)', 'Consumer (user-activity.ingest) + optional Producer', 'OAuth2 RS + @PreAuthorize'],
          ['Reconciliation', '10114 /api', '3.4.5', 'primary Postgres + MTP Postgres + MSSQL', 'Yes (primary only)', 'None', 'JWT (custom jwt.secret — not IAM)'],
          ['Reporting', 'N/A', '3.4.11', 'PostgreSQL + MSSQL', 'Yes', 'None', 'JWT'],
        ]}
        rowTone={[
          undefined, undefined, 'danger', undefined, undefined,
          'warning', undefined, undefined, undefined, 'warning',
          undefined, 'warning', undefined, 'danger', 'warning',
          undefined, undefined, undefined,
        ]}
        stickyHeader
        striped
      />

      <Grid columns={2} gap={12}>
        <Callout tone="danger" title="Port 10105 Conflict — Action Required">
          Both Onboarding and FIX Middleware default to port 10105 in application.properties. In Kubernetes this is hidden by separate ClusterIP services, but local developer environments will silently fail. Onboarding should be reassigned (e.g. 10112).
        </Callout>
        <Callout tone="danger" title="Trading Core — Security Open (permitAll)">
          trading-core-service SecurityConfig.java uses permitAll() for all HTTP requests. This service exposes user context (CIF-to-investorId), order validation rules, securities master, and order status matrix. It must be JWT-gated immediately.
        </Callout>
        <Callout tone="danger" title="NIDA — Zero Authentication">
          NIDA has no spring-security or OAuth2 resource server dependency in pom.xml. The national ID verification service is unprotected at the application layer. Any in-cluster pod can call it without credentials.
        </Callout>
        <Callout tone="warning" title="Spring Boot Version Fragmentation">
          Services span Spring Boot 3.2.0 (MSMQ / Java 17) through 4.0.3 (OMS). Spring Boot 4.x has breaking changes from 3.x. The shared library (trading-core) targets 3.4.5. A controlled migration to a unified LTS baseline is needed before the gap widens further.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 4: System Architecture Diagram ───────────────────────────────────────
function TabSystemArchitecture() {
  const theme = useHostTheme();

  const layers = [
    {
      label: 'Client Layer — Browser / Mobile',
      bg: theme.fill.tertiary,
      items: [
        'investor-portal (Next.js 14, :10118)',
        'gateway-ui-next (Next.js 16, :10120)',
        'admin (Vite + nginx, :10120)',
        'ipo-ui (Next.js 14, :9590)',
        'rightsissue-ui (Next.js 14, :10119)',
        'fix-middleware-ui (Next.js 14, :10106)',
      ],
    },
    {
      label: 'BFF Layer — Next.js Route Handlers / nginx Proxy',
      bg: theme.fill.secondary,
      items: [
        'Next.js /api/[...path] → BACKEND_API_BASE_URL',
        'Next.js /iam/[...path] → IAM with cookie attach',
        'nginx upstream proxy (admin) → gateway via VITE_GATEWAY_URL',
        'Same-origin requests — no CORS headers needed',
      ],
    },
    {
      label: 'Edge Layer — External Load Balancer + Ingress',
      bg: theme.fill.tertiary,
      items: [
        'nginx L4 LB (VM, :80/:443 → all RKE2 worker nodes)',
        'RKE2 Ingress NGINX (in-cluster — routes by host/path Ingress resources)',
      ],
    },
    {
      label: 'Service Mesh — Linkerd edge-26.1.3 (mTLS)',
      bg: theme.fill.secondary,
      items: [
        'Transparent sidecar proxy on all pods (linkerd.io/inject=enabled — Helm default)',
        'Ingress NGINX also mesh-injected',
        'East-west traffic encrypted; no application code changes required',
      ],
    },
    {
      label: 'Platform Services',
      bg: theme.fill.tertiary,
      items: [
        'IAM :10101 — OAuth2 Authorization Server',
        'API Gateway :10102 — Apache Camel dynamic routing',
        'Trading Core :10100 — reference data, validation, user context',
      ],
    },
    {
      label: 'Domain Services',
      bg: theme.fill.secondary,
      items: [
        'FIX Middleware :10105 — QuickFIX/J to STT',
        'OMS :10124 — order management',
        'Onboarding :10105* — KYC',
        'IPO :10108 — capital markets',
        'Rights Issue :10109 — capital markets',
        'GePG :10126 — payments',
        'Notification :10111',
        'Broker Service :10125',
        'Admin Service :10120',
        'NIDA :10110 — ID verify',
        'Investor Holdings :10122',
        'User Activities :10130',
        'Reconciliation :10114',
        'Reporting',
        'MSMQ :8081 — legacy',
      ],
    },
    {
      label: 'Messaging Layer — Apache Kafka (3 brokers in production)',
      bg: theme.fill.tertiary,
      items: [
        'fix.order.* execution topics',
        'oms.order.*.event topics',
        'gepg.bill / control / payment topics',
        'order-status-matrix.updated',
        'investor.trading.account',
        'onboarding.completed',
        'notification delivery topics (email/sms/wa)',
        'user-activity.ingest',
      ],
    },
    {
      label: 'Data Layer — Persistence',
      bg: theme.fill.secondary,
      items: [
        'PostgreSQL (2 VMs prod) — 19 per-service databases',
        'Redis (3 VMs prod) — rate limiting, cache, market state, OMS dispatch gates',
        'Longhorn v1.11.0 — Kubernetes persistent volumes',
        'SQL Server — Reconciliation legacy MTP/CSD read-only',
      ],
    },
    {
      label: 'Observability Layer',
      bg: theme.fill.tertiary,
      items: [
        'ELK 8.11.3 — Filebeat → Logstash (×2, LB) → Elasticsearch (2-node) → Kibana',
        'Prometheus + Grafana — metrics dashboards and alerting',
        'Alertmanager — Slack + SMTP in observability-{env} namespaces',
        'AKHQ — Kafka management UI (installed on kafka_servers[0])',
        'Node Exporter — all VMs',
      ],
    },
  ];

  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>System Architecture Diagram</H1>
        <Text tone="secondary">Layered view of the full DSE platform — from browser to data tier</Text>
      </Stack>
      <Stack gap={3}>
        {layers.map((l) => (
          <ArchLayer key={l.label} label={l.label} items={l.items} bg={l.bg} theme={theme} />
        ))}
      </Stack>
      <Callout tone="info" title="Environment Topology">
        Dev and UAT share one RKE2 cluster (namespace isolation: dev-*, uat-*). Production is a separate RKE2 cluster (prod-* namespaces). External nginx VMs front each cluster on ports 80/443. Harbor image replication copies images from UAT registry (192.168.2.50) to prod registry (192.168.2.80) by digest before any production deployment.
      </Callout>
    </Stack>
  );
}

// ── Tab 5: Request Flow ───────────────────────────────────────────────────────
function TabRequestFlow() {
  const nodes = [
    { id: 'browser', label: 'Browser / Mobile App' },
    { id: 'bff', label: 'BFF — Next.js Route Handler\n(same-origin /api/*)' },
    { id: 'lb', label: 'nginx L4 Load Balancer\n(external VM, :443)' },
    { id: 'ingress', label: 'RKE2 Ingress NGINX\n(in-cluster, routes by host/path)' },
    { id: 'linkerd', label: 'Linkerd Sidecar Proxy\n(transparent mTLS)' },
    { id: 'gateway', label: 'API Gateway :10102\n(Apache Camel route lookup)' },
    { id: 'jwt', label: 'CookieAndBearerAuthFilter\n+ JWKS Validation (IAM)' },
    { id: 'service', label: 'Target Service\n(OMS / IPO / Rights Issue / etc.)' },
    { id: 'data', label: 'PostgreSQL + Redis\n(per-service database)' },
  ];

  const edges = [
    { from: 'browser', to: 'bff' },
    { from: 'bff', to: 'lb' },
    { from: 'lb', to: 'ingress' },
    { from: 'ingress', to: 'linkerd' },
    { from: 'linkerd', to: 'gateway' },
    { from: 'gateway', to: 'jwt' },
    { from: 'jwt', to: 'service' },
    { from: 'service', to: 'data' },
  ];

  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>User Request Flow</H1>
        <Text tone="secondary">How a request travels from the browser through to a backend service and its database</Text>
      </Stack>
      <DAGDiagram nodes={nodes} edges={edges} direction="vertical" nodeWidth={240} nodeHeight={44} rankGap={52} nodeGap={40} />
      <Divider />
      <H2>Flow Annotations</H2>
      <Table
        headers={['Step', 'Component', 'What Happens', 'Protocol']}
        rows={[
          ['1', 'Browser → BFF', 'fetch() to same-origin /api/* or /iam/* with credentials: include. httpOnly cookie sent automatically.', 'HTTPS same-origin'],
          ['2', 'BFF → nginx LB', 'Next.js Route Handler / nginx upstream forwards to BACKEND_API_BASE_URL. Server-to-server call with cookies/Bearer forwarded.', 'HTTPS (TLS at LB or ingress)'],
          ['3', 'nginx LB → Ingress', 'L4 stream proxy to all RKE2 worker NodePorts (80/443). No L7 inspection or routing at this layer.', 'TCP stream'],
          ['4', 'Ingress → Pod', 'Ingress NGINX routes by Ingress resource (host + path). Linkerd sidecar on both ingress and target pod provides mTLS.', 'HTTP/2 + mTLS'],
          ['5', 'Gateway — Route Lookup', 'Apache Camel looks up dynamic route in Redis registry (or PostgreSQL fallback). Proxies to upstream service URL.', 'HTTP in-cluster'],
          ['6', 'JWT Validation', 'CookieAndBearerAuthFilter extracts cookie or Authorization: Bearer header. Spring OAuth2 RS validates signature against IAM JWKS endpoint.', 'In-process filter chain'],
          ['7', 'Service Logic', 'Business logic executes. @PreAuthorize checks raw permission (oms:investor:create). IamPermissionEvaluator resolves from JWT claims.', 'JPA / Redis / Kafka'],
          ['8', 'Response Path', 'GenericRestResponse envelope returned. X-Request-Id correlation header propagated throughout by CorrelationIdFilter.', 'Reverse path'],
        ]}
        striped
      />
    </Stack>
  );
}

// ── Tab 6: Auth & Authorization Flow ─────────────────────────────────────────
function TabAuthFlow() {
  const nodes = [
    { id: 'user', label: 'User (Browser)' },
    { id: 'bff_login', label: 'BFF Login Handler\n(/api/auth/login)' },
    { id: 'iam_as', label: 'IAM Authorization Server\n(Spring Boot 4.0, :10101/api)' },
    { id: 'iam_db', label: 'IAM PostgreSQL\n(users, roles, permissions, profiles)' },
    { id: 'jwt_issued', label: 'JWT Issued\n(httpOnly cookie via set-cookie)' },
    { id: 'gateway_filter', label: 'Gateway :10102\nCookieAndBearerAuthFilter' },
    { id: 'jwks_check', label: 'JWKS Validation\n(GET /api/.well-known/jwks.json)' },
    { id: 'auth_converter', label: 'IamJwtAuthoritiesConverter\n(PERM_oms:investor:... format)' },
    { id: 'service_preauth', label: 'Target Service\n@PreAuthorize hasPermission()' },
  ];

  const edges = [
    { from: 'user', to: 'bff_login' },
    { from: 'bff_login', to: 'iam_as' },
    { from: 'iam_as', to: 'iam_db' },
    { from: 'iam_db', to: 'iam_as' },
    { from: 'iam_as', to: 'jwt_issued' },
    { from: 'jwt_issued', to: 'gateway_filter' },
    { from: 'gateway_filter', to: 'jwks_check' },
    { from: 'jwks_check', to: 'auth_converter' },
    { from: 'auth_converter', to: 'service_preauth' },
  ];

  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Authentication & Authorization Flow</H1>
        <Text tone="secondary">From login to permission check — the complete IAM-centric auth chain (confirmed from SecurityConfig, trading-core-security)</Text>
      </Stack>
      <DAGDiagram nodes={nodes} edges={edges} direction="vertical" nodeWidth={240} nodeHeight={44} rankGap={52} nodeGap={48} />
      <Divider />
      <Grid columns={2} gap={12}>
        <Card>
          <CardHeader>Two Permission Evaluation Paths</CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Text size="small" weight="semibold">Path 1 — Spring hasAuthority()</Text>
              <Text size="small">Used at gateway/IAM layer. Authorities carry the prefix PERM_oms:investor:create. IamJwtAuthoritiesConverter extracts and prefixes these from the JWT permissions[] claim.</Text>
              <Divider />
              <Text size="small" weight="semibold">Path 2 — @PreAuthorize hasPermission()</Text>
              <Text size="small">Used in service controllers. Raw format: oms:investor:create. IamPermissionEvaluator checks the claim directly. @RequirePermission and IamPrincipal annotation also available via trading-core-security.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>JWT Custom Claims (from IAM)</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small"><Text weight="semibold" as="span">customerNo</Text> — CIF (customer number) for investor identity resolution</Text>
              <Text size="small"><Text weight="semibold" as="span">permissions[]</Text> — raw permission codes (oms:investor:...)</Text>
              <Text size="small"><Text weight="semibold" as="span">roles[]</Text> — role names for role-based checks</Text>
              <Text size="small"><Text weight="semibold" as="span">brokerCode</Text> — broker context for broker-scoped tokens</Text>
              <Divider />
              <Text size="small" tone="secondary">CIF → investorId resolution: HttpCurrentUserContextResolver in trading-core calls UserContextClient to map CIF to the internal investorId stored in core_db.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Session Models by Frontend App</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small"><Text weight="semibold" as="span">investor-portal, rightsissue-ui</Text> — httpOnly cookie via Next.js BFF. Most secure. Middleware gate on protected routes.</Text>
              <Text size="small"><Text weight="semibold" as="span">admin (Vite/nginx)</Text> — httpOnly cookie via nginx proxy. Cookie-based, same-origin.</Text>
              <Text size="small"><Text weight="semibold" as="span">gateway-ui-next</Text> — OAuth2 client tokens via lib/auth/api.ts. Client-stored but via BFF proxy.</Text>
              <Text size="small" tone="secondary"><Text weight="semibold" as="span">ipo-ui, fix-middleware-ui</Text> — localStorage JWT. XSS-vulnerable. Must be migrated.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Callout tone="danger" title="Trading Core Security Gap">
          trading-core SecurityConfig.java is confirmed to use permitAll() for all requests. This service provides user context, order validation, and securities data to all other services. It must validate JWTs from all internal callers before production launch.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 7: Kafka / Event Flow ─────────────────────────────────────────────────
function TabKafkaFlow() {
  const orderLifecycleNodes = [
    { id: 'investor', label: 'Investor (Browser)' },
    { id: 'oms_api', label: 'OMS :10124\nPOST /api/v1/orders' },
    { id: 'fix_req', label: 'fix.order.request', highlight: true },
    { id: 'fix_mw', label: 'FIX Middleware :10105\n(QuickFIX/J Session)' },
    { id: 'stt', label: 'STT Exchange\n(FIX Protocol)' },
    { id: 'fix_exec', label: 'fix.order.execution', highlight: true },
    { id: 'oms_exec', label: 'OMS — Execution Consumer\n(persist + update status)' },
    { id: 'fill_topic', label: 'oms.order.fill.event', highlight: true },
    { id: 'holdings', label: 'Investor Holdings :10122\n(portfolio update)' },
  ];

  const orderLifecycleEdges = [
    { from: 'investor', to: 'oms_api' },
    { from: 'oms_api', to: 'fix_req' },
    { from: 'fix_req', to: 'fix_mw' },
    { from: 'fix_mw', to: 'stt' },
    { from: 'stt', to: 'fix_mw' },
    { from: 'fix_mw', to: 'fix_exec' },
    { from: 'fix_exec', to: 'oms_exec' },
    { from: 'oms_exec', to: 'fill_topic' },
    { from: 'fill_topic', to: 'holdings' },
  ];

  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Event-Driven / Kafka Flow</H1>
        <Text tone="secondary">Asynchronous event flows across the DSE platform — Kafka topics shown in accent</Text>
      </Stack>

      <H2>Critical Path — Order Lifecycle</H2>
      <Text tone="secondary">The most important event chain: investor order placement through to portfolio update. All steps are asynchronous over Kafka.</Text>
      <DAGDiagram
        nodes={orderLifecycleNodes}
        edges={orderLifecycleEdges}
        direction="vertical"
        nodeWidth={220}
        nodeHeight={44}
        rankGap={48}
        nodeGap={32}
      />

      <Divider />
      <H2>Complete Kafka Topic Map</H2>
      <Table
        headers={['Topic', 'Produced By', 'Consumed By', 'Purpose']}
        rows={[
          ['fix.order.request', 'OMS', 'FIX Middleware', 'Send new investor/broker order to FIX session for STT submission'],
          ['fix.order.amend / cancel / repost', 'OMS', 'FIX Middleware', 'Order lifecycle mutations forwarded to FIX protocol layer'],
          ['fix.order.execution (+ typed ack/fill/reject)', 'FIX Middleware', 'OMS, Investor Holdings', 'Execution reports from STT: acknowledged, partially filled, filled, rejected'],
          ['fix.trade.capture', 'FIX Middleware', 'OMS, Investor Holdings', 'Trade capture events for settlement and holdings alignment'],
          ['fix.receipt.ack', 'FIX Middleware', 'OMS (optional: Trading Core)', 'FIX receipt acknowledgement — used for message deduplication'],
          ['fix.technical.rejection', 'FIX Middleware', 'OMS', 'Technical rejections from STT that did not produce a FIX execution'],
          ['fix.security.definition', 'FIX Middleware', 'Trading Core', 'Security master definitions pushed from STT/FIX — source=FIX flag set'],
          ['fix.orderbook.update', 'FIX Middleware', 'Trading Core', 'Live order book updates from exchange for market data display'],
          ['investor.trading.account', 'FIX Middleware + Onboarding', 'Trading Core', 'Trading account sync: FIX (fixConfirmed=true), Onboarding (fixConfirmed=false)'],
          ['order-status-matrix.updated', 'Trading Core', 'FIX Middleware, OMS, Broker Service', 'Matrix CRUD events — consumers evict Redis cache (TTL 15 min)'],
          ['beneficiary-commission.updated', 'Trading Core', 'OMS', 'Commission rule changes — OMS recalculates beneficiary splits on next order'],
          ['oms.order.fill.event', 'OMS', 'Investor Holdings', 'Order fill events for portfolio position update'],
          ['oms.order.status.event', 'OMS', 'Investor Holdings', 'Status transitions for holdings reconciliation between OMS and portfolio'],
          ['gepg.bill.request', 'OMS, Rights Issue', 'GePG Gateway', 'Payment bill creation request for GePG Tanzania government payment'],
          ['gepg.control.number', 'GePG Gateway', 'OMS, Rights Issue', 'GePG assigns payment control number — stored for investor payment reference'],
          ['gepg.payment.notification', 'GePG Gateway', 'OMS, Rights Issue', 'GePG confirms payment received — triggers allocation or order settlement'],
          ['onboarding.completed', 'Onboarding', 'Trading Core', 'KYC completion event — triggers investor trading account sync'],
          ['onboarding.cds-link.requested', 'Onboarding', 'Broker Service', 'CDS link approval request routed to broker for approval decision'],
          ['broker.approval.decision', 'Broker Service', 'Onboarding', 'Broker decision (approve/reject) on CDS link request'],
          ['ipo.allocation.completed', 'IPO (service event)', 'Trading Core', 'IPO allocation finalized — triggers trading account or holdings update'],
          ['rights-issue.allocation.completed', 'Rights Issue', 'Trading Core', 'RI allocation finalized — holdings alignment event'],
          ['user-activity.ingest', 'OMS (+ others)', 'User Activities', 'Audit trail events for compliance ingestion and queryable audit log'],
          ['Notification topics (email/sms/wa/template)', 'IAM, OMS, Onboarding, RI', 'Notification', 'Multi-channel notification delivery requests to Notification service'],
        ]}
        striped
        stickyHeader
      />
      <Callout tone="info" title="Services NOT Connected to Kafka">
        IPO (no spring-kafka in pom.xml), NIDA, MSMQ, Admin Service, and Reconciliation are not Kafka-connected based on confirmed repository analysis. These operate via synchronous HTTP REST or direct JDBC only.
      </Callout>
    </Stack>
  );
}

// ── Tab 8: Database Ownership ─────────────────────────────────────────────────
function TabDatabases() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Database Ownership Matrix</H1>
        <Text tone="secondary">Each service owns its database — no shared schemas. All PostgreSQL unless noted.</Text>
      </Stack>
      <Table
        headers={['Service', 'Primary Database', 'Audit Database', 'Migrations', 'DDL Mode', 'Special Notes']}
        rows={[
          ['IAM', 'iam', 'iam_audit', 'Flyway (V55)', 'validate', 'Dual Flyway configs: primary + audit-migration path'],
          ['Gateway', 'gateway_dev', 'gateway_audit_dev', 'Flyway (V22)', 'validate', 'Separate audit DataSource configured'],
          ['Trading Core', 'core_db (default: core_uat)', '—', 'Flyway (V60)', 'validate', 'Java-based migration from V37 (V37__Seed_Demo_User_Contexts.java)'],
          ['FIX Middleware', 'fix_middleware_uat', 'fix_middleware_audit_uat', 'Flyway (V24)', 'validate', 'JOOQ + JPA; separate FIX log DB (fix_middleware_logs_uat)'],
          ['OMS', 'oms_uat', 'oms_audit_uat', 'Flyway V52 primary + V6 audit', 'validate', 'spring.flyway.enabled=false; custom PrimaryFlywayConfig + AuditDataSourceConfig'],
          ['Onboarding', 'onboarding', '—', 'NONE', 'update', 'No Flyway — TODO comment in application.properties. Schema drift risk.'],
          ['IPO', 'ipo_dev', '—', 'Flyway (classpath:db/migration)', 'validate', '—'],
          ['Rights Issue', 'rightsissue', '—', 'Flyway', 'validate', '—'],
          ['Notification', 'trading_notification', '—', 'Flyway', 'update', 'ddl-auto=update — schema drift risk (lower severity: no domain data)'],
          ['Investor Holdings', 'investor_holdings', '—', 'Flyway', 'validate', '—'],
          ['Broker Service', 'broker', 'broker_audit', 'Flyway (custom ordering)', 'validate', 'PrimaryFlywayMigrationConfig ensures ordering; Flyway declared programmatically'],
          ['Admin Service', 'admin_db', '—', 'Flyway', 'validate', '—'],
          ['GePG', 'gepg', '—', 'Flyway', 'validate', '—'],
          ['NIDA', 'nida', '—', 'NONE', 'update', 'No Flyway — schema drift risk. Contains national ID verification data.'],
          ['MSMQ', 'msmq_manager', '—', 'Flyway', '—', 'Java 17 service; profile-based DB URL switching'],
          ['User Activities', 'user_activities', '—', 'Flyway (custom FlywayConfig)', '—', 'spring.flyway.enabled=false in properties; explicit @Configuration FlywayConfig'],
          ['Reconciliation', 'primary Postgres (env vars)', '—', 'Flyway (primary only)', 'validate', 'Also reads: MTP Postgres + SQL Server (CSD/ATS/MMH) via separate DataSources'],
          ['Reporting', 'PostgreSQL (configured)', '—', 'Flyway', 'validate', 'Also reads MSSQL. Spring Boot 3.4.11 standalone service.'],
        ]}
        rowTone={[
          undefined, undefined, undefined, undefined, undefined,
          'danger', undefined, undefined, 'warning', undefined,
          undefined, undefined, undefined, 'danger', undefined,
          undefined, undefined, undefined,
        ]}
        stickyHeader
        striped
      />
      <Grid columns={2} gap={12}>
        <Callout tone="danger" title="Onboarding and NIDA — No Flyway (ddl-auto=update)">
          Both use Hibernate to auto-alter the production schema on startup. Any column rename, type change, or removal is irreversible and untracked. Data migrations cannot be reviewed, rolled back, or replicated across environments. Flyway must be added before these services carry real customer data.
        </Callout>
        <Callout tone="success" title="Audit Database Pattern — Correctly Implemented">
          IAM, Gateway, FIX Middleware, OMS, and Broker Service each maintain a separate audit database with a second DataSource configured independently. All write operations are immutably logged. This is the correct design for regulatory compliance in a regulated securities exchange.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 9: Infrastructure Architecture ───────────────────────────────────────
function TabInfrastructure() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Infrastructure Architecture</H1>
        <Text tone="secondary">RKE2 Kubernetes — Ansible-provisioned — confirmed from devops-infra repository (1,474 files)</Text>
      </Stack>

      <Grid columns={4} gap={16}>
        <Stat value="RKE2" label="K8s Distribution" />
        <Stat value="v1.34.3" label="RKE2 Version" />
        <Stat value="Ansible" label="IaC Tool (no Terraform)" />
        <Stat value="Linkerd" label="Service Mesh (edge-26.1.3)" />
        <Stat value="Harbor" label="Registry (v2.14.2)" />
        <Stat value="Longhorn" label="Block Storage (v1.11.0)" />
        <Stat value="ELK" label="Log Stack (v8.11.3)" />
        <Stat value="Ansible Vault" label="Secrets Encryption" />
      </Grid>

      <Divider />
      <H2>Cluster and Environment Topology</H2>
      <Table
        headers={['Environment', 'Cluster', 'Namespace Pattern', 'Isolation Level', 'Notes']}
        rows={[
          ['Dev', 'Shared (uat_dev inventory)', 'dev-<app>', 'Namespace only', 'Shares RKE2 cluster with UAT — no physical separation'],
          ['UAT', 'Shared (uat_dev inventory)', 'uat-<app>', 'Namespace only', 'Same cluster as dev — noisy-neighbor risk for exchange UAT'],
          ['Production', 'Separate cluster', 'prod-<app>', 'Separate cluster', 'Separate RKE2 cluster per production.ini inventory'],
          ['Observability', 'Per-environment', 'observability-{dev,uat,prod}', 'Namespace per env', 'Alertmanager, Prometheus, Grafana deployed per environment'],
        ]}
        rowTone={[undefined, 'warning', undefined, undefined]}
      />

      <H2>Production VM Inventory</H2>
      <Table
        headers={['Component', 'Count', 'Version', 'Notes']}
        rows={[
          ['RKE2 Masters (control plane)', 'HA (≥3)', 'RKE2 v1.34.3', 'Taint CriticalAddonsOnly=true:NoExecute — no workloads on masters'],
          ['RKE2 Agents (workers)', 'Multiple', 'RKE2 v1.34.3', 'kubelet system-reserved + kube-reserved CPU/memory configured'],
          ['PostgreSQL', '2 VMs', 'PostgreSQL 18', 'trading-uat-pg-01 (UAT), 2 hosts in production.ini'],
          ['Redis', '3 VMs', 'Redis', '3 redis_servers in production.ini — HA mode (Sentinel/Cluster) not confirmed'],
          ['Kafka Brokers', '3 VMs', 'Kafka', '3 kafka_servers in production.ini; broker IaC not fully defined'],
          ['Jenkins Dev/UAT Controller', '1 VM', 'Jenkins', '192.168.2.49 — handles dev and uat pipelines'],
          ['Jenkins Prod Controller', '1 VM', 'Jenkins', '192.168.2.83 — isolated; only builds main/master branches'],
          ['Harbor Registry UAT', '1 VM', 'Harbor v2.14.2', '192.168.2.50 — images pushed here by dev/uat builds'],
          ['Harbor Registry Prod', '1 VM', 'Harbor v2.14.2', '192.168.2.80 — receives replicated images from UAT by digest'],
          ['nginx L4 LB', 'VM(s)', 'nginx stream', 'Fronts all RKE2 worker nodes on 80/443; separate K8s API LB'],
          ['ELK Stack', 'Multiple VMs', 'v8.11.3', '2-node ES, 2× Logstash (LB), Kibana — configured via Ansible'],
        ]}
        striped
      />

      <H2>Networking and Security</H2>
      <Grid columns={2} gap={12}>
        <Card>
          <CardHeader>Ingress Stack</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">External: nginx L4 LB (VM) → stream proxy to all RKE2 worker nodes on NodePort. No L7 routing at this layer.</Text>
              <Text size="small">In-cluster: RKE2 Ingress NGINX (rke2-ingress-nginx). Routes by host/path from Ingress resources. Linked into Linkerd mesh.</Text>
              <Text size="small" tone="secondary">Traefik is not used. Kong is deployed for API management in specific contexts (separate Helm chart + Jenkinsfile in devops-deploy).</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Secrets Management</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">Ansible Vault encrypts group_vars secrets.yaml files per environment. Passphrase in vault-passphrase file (gitignored).</Text>
              <Text size="small">Kubernetes Secrets provisioned via playbooks/provision_secrets/{'{dev,uat,production}'}/*.yml using kubernetes.core.k8s + file lookups from credentials/ directory.</Text>
              <Text size="small" tone="secondary">No HashiCorp Vault, External Secrets Operator, or Sealed Secrets. Ansible-push model only.</Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <H2>Infrastructure Gaps</H2>
      <Grid columns={2} gap={10}>
        <Callout tone="danger" title="No Kubernetes NetworkPolicy">
          No K8s NetworkPolicy resources found in any repository. All pods in prod-* namespaces can communicate with all other pods — including direct database endpoints if credentials were obtained. Required for a financial exchange.
        </Callout>
        <Callout tone="warning" title="Dev and UAT Share a Cluster">
          A noisy dev deployment can starve UAT resources. No quota or PodDisruptionBudget separates them. Exchange-grade UAT should run on a dedicated cluster.
        </Callout>
        <Callout tone="warning" title="Kafka Production Not Fully IaC">
          3 Kafka broker VMs exist in production.ini but broker installation and topic provisioning playbooks are not evidenced in devops-infra. AKHQ is installed, but partition strategy and topic lifecycle are manual.
        </Callout>
        <Callout tone="warning" title="Redis HA Mode Not Confirmed">
          3 Redis VMs are in production inventory but no Sentinel or Redis Cluster configuration is defined in any repository. Single-VM Redis failure would simultaneously impact rate limiting, session cache, market state, and OMS dispatch gates.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 10: CI/CD Pipeline ────────────────────────────────────────────────────
function TabCICD() {
  const pipelineNodes = [
    { id: 'push', label: 'Code Push\n(dma-dev / dma-uat / main)' },
    { id: 'gitea', label: 'Gitea SCM\n(git.dse.co.tz)' },
    { id: 'gate', label: 'Branch Promotion Gate\n(Gitea Actions status check)' },
    { id: 'build', label: 'Jenkins Multibranch Build\n(Jenkinsfile in each service repo)' },
    { id: 'docker', label: 'Docker Build\n(--build-arg Nexus credentials)' },
    { id: 'harbor', label: 'Harbor Push\n(trading/<app>:<branch_commit_build>)' },
    { id: 'cosign_sign', label: 'Cosign Sign Image\n(supply chain security)' },
    { id: 'approval', label: 'Human Approval\n(UAT_APPROVER_GROUP / PROD_APPROVER_GROUP)' },
    { id: 'cosign_verify', label: 'Cosign Verify\n(deploy.Jenkinsfile — hard fail if invalid)' },
    { id: 'helm', label: 'Helm Upgrade\n(OCI oci://harbor/library/microservice:0.6.0)' },
    { id: 'rollout', label: 'kubectl rollout status\n(8 min timeout — hard fail + rollback)' },
    { id: 'smoke', label: 'HTTP Smoke Test\n(/actuator/health — WARNING ONLY)' },
    { id: 'notify', label: 'Slack / Email\n(success, rollback, or failure)' },
  ];

  const pipelineEdges = [
    { from: 'push', to: 'gitea' },
    { from: 'gitea', to: 'gate' },
    { from: 'gate', to: 'build' },
    { from: 'build', to: 'docker' },
    { from: 'docker', to: 'harbor' },
    { from: 'harbor', to: 'cosign_sign' },
    { from: 'cosign_sign', to: 'approval' },
    { from: 'approval', to: 'cosign_verify' },
    { from: 'cosign_verify', to: 'helm' },
    { from: 'helm', to: 'rollout' },
    { from: 'rollout', to: 'smoke' },
    { from: 'smoke', to: 'notify' },
  ];

  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>CI/CD Pipeline Architecture</H1>
        <Text tone="secondary">Jenkins + Gitea + Harbor + Helm — confirmed from devops-jobs and devops-deploy repositories</Text>
      </Stack>

      <DAGDiagram
        nodes={pipelineNodes}
        edges={pipelineEdges}
        direction="vertical"
        nodeWidth={240}
        nodeHeight={44}
        rankGap={48}
        nodeGap={40}
      />

      <Divider />
      <H2>Branch-to-Environment Strategy</H2>
      <Table
        headers={['Branch', 'Jenkins Controller', 'Target Environment', 'Namespace', 'Auto-Deploy', 'Human Approval']}
        rows={[
          ['dma-dev', 'Dev/UAT — 192.168.2.49', 'dev', 'dev-<app>', 'Yes (post-build)', 'No'],
          ['dma-uat', 'Dev/UAT — 192.168.2.49', 'uat', 'uat-<app>', 'Yes (post-build)', 'Yes — UAT_APPROVER_GROUP'],
          ['main / master', 'Prod — 192.168.2.83', 'prod', 'prod-<app>', 'Yes (post-build)', 'Yes — PROD_APPROVER_GROUP'],
        ]}
        rowTone={[undefined, undefined, undefined]}
      />

      <H2>Pipeline Quality Gates</H2>
      <Table
        headers={['Gate', 'Stage', 'On Failure', 'Status']}
        rows={[
          ['Helm lint (chart syntax)', 'helm-charts/Jenkinsfile — pre-package', 'Build fail', 'Active'],
          ['Image signature verify (Cosign)', 'deploy.Jenkinsfile — Verify stage', 'Deploy fail — hard stop', 'Active'],
          ['Tier / kubeconfig / Harbor consistency check', 'deploy.Jenkinsfile — Validate stage', 'Deploy fail', 'Active'],
          ['Human approval (UAT + Prod)', 'deploy.Jenkinsfile — input()', 'Pipeline paused until approved', 'Active'],
          ['Secret presence preflight', 'deploy.Jenkinsfile — Preflight stage', 'Error (prod) / Warning (uat)', 'Active'],
          ['kubectl rollout status (8 min)', 'deploy.Jenkinsfile — Verify stage', 'Deploy fail + automatic Helm rollback', 'Active'],
          ['HTTP smoke test (/actuator/health)', 'deploy.Jenkinsfile — Verify stage', 'WARNING ONLY — does not block deploy', 'Weak — must be fixed'],
          ['Unit / integration tests', 'Each service Jenkinsfile (optional)', 'N/A — gateway sample has none', 'Not confirmed across services'],
          ['SAST / dependency / container scan', 'Not present in any pipeline', 'N/A — gap', 'MISSING — critical gap'],
        ]}
        rowTone={[
          undefined, undefined, undefined, undefined, undefined,
          undefined, 'warning', 'warning', 'danger',
        ]}
        striped
      />

      <Grid columns={2} gap={12}>
        <Callout tone="warning" title="Smoke Test is Non-Blocking">
          The HTTP health smoke test after deployment logs a warning on failure but does not fail the pipeline stage. A deployment where the container starts but the health endpoint returns 500 will appear as a successful deployment in Jenkins.
        </Callout>
        <Callout tone="danger" title="No SAST or Container Scanning in Any Pipeline">
          No static analysis (SAST), software composition analysis (SCA), or container image vulnerability scanning (Trivy, Snyk, Grype) is wired into any Jenkins build pipeline in the workspace. For a financial exchange, this is a critical compliance gap.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 11: Observability ─────────────────────────────────────────────────────
function TabObservability() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Observability & Monitoring</H1>
        <Text tone="secondary">ELK + Prometheus + Grafana + AKHQ — confirmed from devops-infra, observability-dashboards, and devops-deploy</Text>
      </Stack>

      <Grid columns={3} gap={12}>
        <Card>
          <CardHeader>Log Pipeline — ELK 8.11.3</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">Filebeat (all nodes) → Logstash (2 instances, load-balanced) → Elasticsearch (2-node) → Kibana</Text>
              <Text size="small" tone="secondary">Filebeat and Logstash are Ansible-templated. ELK provisioned by install_elk.yml + install_elk_kibana_logstash.yml. Logstash is HA-load-balanced for redundancy.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Metrics — Prometheus + Grafana</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">Node Exporter on all VMs + Spring Boot /actuator/prometheus endpoints → Prometheus (in-cluster) → Grafana dashboards</Text>
              <Text size="small" tone="secondary">Deployed via devops-deploy deploy-observability.Jenkinsfile. Prometheus scrape targets configured via file_sd in deploy values. Alertmanager in observability-{'{env}'} namespace handles Slack + SMTP.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Grafana Dashboards (Decoupled Repo)</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">observability-dashboards is a standalone Gitea repository. Its Jenkinsfile validates dashboard JSON and triggers devops-deploy with USE_EXTERNAL_DASHBOARDS=true.</Text>
              <Text size="small" tone="secondary">Dashboard changes go through the same Jenkins pipeline and approval gates as application deployments. Decoupled to allow dashboard iteration without infrastructure PRs.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Alertmanager</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">Deployed in observability-{'{dev,uat,prod}'} namespaces. Configured with Slack webhook + SMTP recipients via Kubernetes Secret created by create_alertmanager_secret.yml Ansible playbook.</Text>
              <Text size="small" tone="secondary">Alert rule definitions are in Prometheus configuration (in devops-deploy values) — not reviewed in detail; assume standard JVM + node alert rules.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Kafka Observability — AKHQ</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">AKHQ installed on kafka_servers[0] only. Provides topic browser, consumer group lag view, message inspection, and schema registry integration.</Text>
              <Text size="small" tone="secondary">Consumer group lag alerting via Prometheus JMX Exporter is not confirmed from workspace. Critical for production exchange operations — lag on fix.order.execution is a P1 signal.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Correlation and Tracing</CardHeader>
          <CardBody>
            <Stack gap={6}>
              <Text size="small">CorrelationIdFilter (trading-core-filters) sets X-Request-Id from incoming header at highest precedence. Auto-registered by trading-core-starter for all consuming services.</Text>
              <Text size="small" tone="secondary">OpenTelemetry dependencies appear in gateway and trading-core pom.xml, but no Tempo, Jaeger, or Zipkin deployment is confirmed in any repository. End-to-end distributed tracing is absent.</Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <H2>Observability Gaps</H2>
      <Grid columns={2} gap={10}>
        <Callout tone="warning" title="No Distributed Tracing">
          OpenTelemetry dependencies exist but no tracing backend (Tempo, Jaeger, Zipkin) is deployed. A Kafka-driven order flow spanning FIX Middleware → OMS → Holdings across 3 services with 3 topics cannot be traced end-to-end. This makes incident diagnosis very slow.
        </Callout>
        <Callout tone="warning" title="Kafka Consumer Lag Alerting Not Confirmed">
          AKHQ is UI-only. Prometheus Kafka JMX metrics or consumer group lag alerts are not confirmed. Lag on fix.order.execution or oms.order.fill.event is a critical production signal — an unalerted buildup could stall the entire order lifecycle.
        </Callout>
        <Callout tone="info" title="Loki Not Confirmed in Deployed Stack">
          ELK is the confirmed log aggregation stack. Grafana Loki (log queries in Grafana) is referenced in devops-deploy observability pipeline parameters but no deployment manifests were confirmed in the repositories analyzed.
        </Callout>
        <Callout tone="info" title="K8s Audit Logging Optional (Not Enforced)">
          templates/rke2_audit_policy.yaml.j2 exists in devops-infra but requires rke2_audit_policy_enabled=true. Kubernetes API audit logging (who called what on the cluster) is not confirmed active in production — a regulatory gap for a licensed exchange.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 12: Security Model ────────────────────────────────────────────────────
function TabSecurity() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Security Model</H1>
        <Text tone="secondary">Defense-in-depth layers — confirmed strengths and confirmed gaps from workspace analysis</Text>
      </Stack>

      <Table
        headers={['Security Layer', 'Mechanism', 'Status', 'Notes']}
        rows={[
          ['Network perimeter', 'nginx L4 LB exposes only :80/:443 externally', 'Active', 'Firewalld rules on all VMs configured by Ansible rke2_firewall.yml'],
          ['In-cluster encryption', 'Linkerd mTLS (transparent sidecar injection)', 'Active', 'All pod-to-pod traffic encrypted; Ingress NGINX also mesh-injected'],
          ['Authentication', 'IAM OAuth2 AS — JWT validated via JWKS in all services', 'Partial', 'Trading Core (permitAll) and NIDA (no auth) are open — confirmed gaps'],
          ['Authorization', '@PreAuthorize + IamPermissionEvaluator', 'Partial', 'OMS, Broker, User Activities enforce. Several services default security to false.'],
          ['Image supply chain', 'Cosign image signing + verification before deploy', 'Active', 'Built+signed by Jenkins; verified in deploy.Jenkinsfile before every Helm upgrade'],
          ['Registry access', 'Harbor TLS + credential-gated pull secret', 'Active', 'imagePullSecrets harbor-registry-secret created at deploy time from Jenkins credential'],
          ['Secrets management', 'Ansible Vault + Kubernetes Secrets provisioned separately', 'Active', 'No secrets in Helm values. provision_secrets playbooks create K8s Secrets.'],
          ['Container isolation', 'Kubernetes Namespaces (dev-*, uat-*, prod-*)', 'Partial', 'Logical namespace isolation only — no NetworkPolicy enforcing traffic rules'],
          ['DB credentials', 'Per-service K8s Secrets — no shared DB users confirmed', 'Active', 'Each service has own credentials injected via externalSecrets in Helm values'],
          ['Frontend token storage', 'httpOnly cookie via BFF (most apps)', 'Partial', 'ipo-ui and fix-middleware-ui use localStorage JWT — XSS-vulnerable'],
          ['Audit logging', 'Separate audit DB (IAM, Gateway, OMS, FIX, Broker)', 'Active', 'Immutable write-only audit trail per regulated service'],
          ['K8s API audit', 'rke2_audit_policy.yaml.j2 template (optional flag)', 'Not confirmed', 'Requires rke2_audit_policy_enabled=true — not confirmed active in production'],
          ['Vulnerability scanning', 'SAST / SCA / container scan', 'Not present', 'No Trivy, Snyk, OWASP check in any pipeline — critical compliance gap'],
        ]}
        rowTone={[
          undefined, undefined, 'warning', 'warning',
          undefined, undefined, undefined, 'warning',
          undefined, 'warning', undefined, 'warning', 'danger',
        ]}
        stickyHeader
        striped
      />

      <H2>Critical Security Gaps — Action Required Before Production</H2>
      <Grid columns={2} gap={10}>
        <Callout tone="danger" title="trading-core — permitAll() Confirmed">
          SecurityConfig.java lines 17–24: all requests authorized with .anyRequest().permitAll(). This service provides user context (CIF→investorId), order validation rules, securities master data, and order status matrix. Must be JWT-gated.
        </Callout>
        <Callout tone="danger" title="NIDA — Zero Authentication Confirmed">
          nida/pom.xml has no spring-security or OAuth2 resource server dependency. The national ID verification service is protected only at network level. Any in-cluster compromise exposes Tanzania national ID infrastructure.
        </Callout>
        <Callout tone="danger" title="No Kubernetes NetworkPolicy">
          No NetworkPolicy resources in any repository. All pods in all namespaces can communicate with all ClusterIPs — including PostgreSQL and Redis endpoints. A single compromised application pod can scan and reach any service in the cluster.
        </Callout>
        <Callout tone="danger" title="No Container Vulnerability Scanning">
          No Trivy, Snyk, Grype, or equivalent in any Jenkins pipeline. Known CVEs in Java dependency JARs or Docker base images are not detected or blocked. This is a mandatory control for a licensed financial exchange.
        </Callout>
        <Callout tone="warning" title="Security Defaults to false on Multiple Services">
          Admin Service, Investor Holdings, IPO, Rights Issue, and FIX Middleware all have their security enabled flag defaulting to false in application.properties. Missing environment variable overrides in Kubernetes = unauthenticated production endpoints.
        </Callout>
        <Callout tone="warning" title="localStorage JWT in ipo-ui and fix-middleware-ui">
          Both store authentication tokens in browser localStorage, which is readable by any JavaScript (including XSS payloads). The correct pattern — httpOnly cookie via BFF — is already implemented in investor-portal and rightsissue-ui and should be replicated.
        </Callout>
      </Grid>
    </Stack>
  );
}

// ── Tab 13: Strengths ─────────────────────────────────────────────────────────
function TabStrengths() {
  const strengths = [
    { title: 'Clean Domain Boundaries — Database-per-Service', body: '18 services each own a specific business domain with no shared schemas. This is the most important microservices design principle and it is correctly implemented. Independent schema evolution, no cross-service JPA joins, clear ownership.' },
    { title: 'Event-Driven Order Lifecycle (Kafka)', body: 'The critical path — order placement through execution to portfolio update — is fully asynchronous over Kafka. FIX Middleware does not call OMS directly; OMS does not call Holdings. Each stage publishes events independently, enabling horizontal scaling and fault isolation.' },
    { title: 'Shared Library (trading-core BOM)', body: 'GenericRestResponse, ApiPayloadCode, BaseEntity (UUIDv7), DomainException, BaseRestControllerAdvice, and CorrelationIdFilter are centralized in trading-core. All consuming services get the same API contracts, error handling, and response envelopes automatically via the starter.' },
    { title: 'Unified Identity (IAM as sole OAuth2 AS)', body: 'One authorization server issues all JWTs. trading-core-security provides IamJwtAuthoritiesConverter and IamPermissionEvaluator as auto-configured beans. Consistent JWT claim structure and permission format across all 18 services.' },
    { title: 'Image Supply Chain Security (Cosign)', body: 'Docker images are signed by Jenkins at build time and the deploy pipeline verifies the signature before every Helm upgrade. This is a production-grade supply chain control that prevents tampered images from reaching the cluster.' },
    { title: 'Human Approval Gates (UAT + Prod)', body: 'UAT and production deployments require explicit human approval via Jenkins input() step. Approver groups (UAT_APPROVER_GROUP, PROD_APPROVER_GROUP) are configurable. This is the correct control for a regulated financial system.' },
    { title: 'Branch Governance and Promotion Order', body: 'Gitea branch protection + branch-promotion-gate Gitea Actions check enforces dma-dev → dma-uat → main promotion order. Direct pushes to protected branches are blocked. Accidental production deployments from feature branches are prevented.' },
    { title: 'Linkerd mTLS — In-Cluster Encryption', body: 'All inter-service traffic is encrypted via Linkerd transparent mTLS sidecar. No application code changes needed. Ingress NGINX is also mesh-injected. This provides a strong cryptographic baseline for east-west traffic with zero developer burden.' },
    { title: 'Dual Audit Database Pattern', body: 'IAM, Gateway, FIX Middleware, OMS, and Broker Service each maintain a separate audit PostgreSQL database with an independent DataSource. All regulated writes are immutably logged. Correct design for regulatory compliance in a securities exchange.' },
    { title: 'Isolated Jenkins Controllers (Dev/UAT vs Prod)', body: 'Two separate Jenkins controllers: dev/UAT (192.168.2.49) and production (192.168.2.83). Production controller only builds main/master. Production Harbor (192.168.2.80) is separate from UAT Harbor (192.168.2.50). Strong environment isolation at the CI/CD layer.' },
    { title: 'Automatic Helm Rollback on Failure', body: 'deploy.Jenkinsfile uses --rollback-on-failure on helm upgrade and executes helm rollback to revision n-1 on post-deploy verification failure. Failed pending-install or pending-upgrade releases are cleaned before retry. Production deployments fail safely.' },
    { title: 'Kubernetes-Native Deployment (Single Helm Chart)', body: 'One reusable microservice Helm chart (v0.6.0, OCI-stored in Harbor) deploys all 38+ application releases. Per-environment overrides via values-{dev,uat,prod}.yaml in a central deploy repository. Consistent, auditable, rollback-capable deployment for every service.' },
  ];

  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Architecture Strengths</H1>
        <Text tone="secondary">What the platform does well — confirmed from direct workspace analysis, zero assumptions</Text>
      </Stack>
      <Grid columns={2} gap={10}>
        {strengths.map((s) => (
          <Callout key={s.title} tone="success" title={s.title}>{s.body}</Callout>
        ))}
      </Grid>
    </Stack>
  );
}

// ── Tab 14: Risks & Gaps ──────────────────────────────────────────────────────
function TabRisks() {
  const critical = [
    { title: 'trading-core SecurityConfig — permitAll() in Production', body: 'Confirmed from SecurityConfig.java lines 17–24. All HTTP requests are authorized with .anyRequest().permitAll(). This service exposes user context (CIF→investorId), order validation, securities master data, and the order status matrix. It must be JWT-gated immediately.' },
    { title: 'NIDA Service — Zero Authentication Layer', body: 'Confirmed from nida/pom.xml: no spring-security or OAuth2 resource server dependency. The national ID verification service relies entirely on network perimeter protection. Any in-cluster compromise exposes Tanzania NIDA infrastructure without credential checks.' },
    { title: 'No Kubernetes NetworkPolicy Anywhere', body: 'No NetworkPolicy resources found in any repository. Every pod in every namespace can communicate with every other pod ClusterIP, including PostgreSQL (5432) and Redis (6379) endpoints. A single compromised application container has full lateral movement capability.' },
    { title: 'No SAST / Container Vulnerability Scanning in Any Pipeline', body: 'No Trivy, Snyk, OWASP Dependency Check, Grype, or equivalent found in any Jenkins pipeline file in the workspace. Known CVEs in Java dependency JARs or Docker base images are not detected or blocked from reaching production.' },
  ];

  const high = [
    { title: 'Port 10105 Conflict — Onboarding vs FIX Middleware', body: 'Both services default to port 10105 in application.properties. Kubernetes ClusterIP services hide this, but local developer environments will have one service fail to start silently. Onboarding must be reassigned a unique port (e.g. 10112).' },
    { title: 'Onboarding and NIDA — ddl-auto=update (No Flyway)', body: 'Both use Hibernate to auto-alter the production schema on startup. Column renames, type changes, or removals are irreversible and untracked. Schema migrations cannot be reviewed in PRs, tested in UAT, or rolled back. Flyway must be added before these services carry real customer data.' },
    { title: 'Security Enabled Defaults to false on Multiple Services', body: 'Admin Service, Investor Holdings, IPO, Rights Issue, and FIX Middleware all default app.iam.security.enabled=false or equivalent in application.properties. If Kubernetes environment variable overrides are missing or misconfigured, these services run completely unauthenticated in production.' },
    { title: 'Smoke Test Non-Blocking — Deploy Success Misreported', body: 'The HTTP health check in deploy.Jenkinsfile is a warn-only step. A service that deploys with a crash-looping health endpoint shows as a successful Jenkins deployment. For a production exchange, the smoke test must be a hard gate that fails the build and triggers rollback.' },
    { title: 'localStorage JWT in ipo-ui and fix-middleware-ui', body: 'Both apps store authentication tokens in browser localStorage, directly readable by any JavaScript (including XSS injection). The correct httpOnly cookie via BFF pattern is already implemented in investor-portal and rightsissue-ui — replicate it to ipo-ui and fix-middleware-ui.' },
  ];

  const medium = [
    { title: 'Spring Boot Version Fragmentation (3.2.0 to 4.0.3)', body: 'MSMQ uses Spring Boot 3.2.0 / Java 17. OMS uses 4.0.3. The shared library targets 3.4.5. Spring Boot 4.x has breaking changes from 3.x. Without a controlled upgrade plan, the gap will widen until the shared library becomes incompatible with some consumers.' },
    { title: 'MSMQ on Java 17 — Legacy Island', body: 'MSMQ is the only service on Java 17 (all others on Java 21). It uses JNA for Windows MSMQ native bindings. Java 17 free public updates have ended. This service is a stranded technology island that adds complexity to the CI/CD pipeline.' },
    { title: 'Kafka Production Setup Not Fully IaC', body: '3 Kafka broker VMs in production.ini but the broker installation playbook and topic/partition definitions are not evidenced in devops-infra. Recovery from a Kafka cluster failure requires manual steps. Partition counts and replication factors are not defined as code.' },
    { title: 'Helm Resource Limits Not Set by Default', body: 'helm-charts/values.yaml has resources: {} (empty by default). No CPU/memory requests or limits are set unless explicitly added in per-app values files. Pods can consume arbitrary cluster resources, leading to OOM kills or noisy-neighbor CPU starvation.' },
    { title: 'Redis HA Mode Not Confirmed', body: '3 Redis VMs in production.ini but no Sentinel or Redis Cluster configuration is in any repository. A single Redis VM failure simultaneously impacts: gateway rate limiting, session token cache, market status cache, and OMS dispatch gates. This is a high-impact single point of failure.' },
    { title: 'Dev and UAT Share One RKE2 Cluster', body: 'Namespace separation is insufficient for a licensed exchange. A resource-intensive dev workload can degrade UAT stability. A misconfigured dev secret can shadow UAT secrets. Exchange-grade UAT must run on a dedicated cluster to maintain meaningful pre-production certification.' },
  ];

  const low = [
    { title: 'Admin App Contains Dead next/server Route Handlers', body: 'Frontend/admin uses Vite (no Next.js in package.json) but app/**/[...path]/route.ts files import from next/server. These handlers are never executed by the Vite build. They cause developer confusion and should be removed or the app should complete its Next.js migration.' },
    { title: 'BACKEND_API_URL Missing from fix-middleware-ui .env.example', body: 'The BFF proxy route handler (src/app/api/backend/[...path]/route.ts) requires BACKEND_API_URL at runtime, but it is not listed in .env.example. New developers running the app will encounter a failing proxy with no obvious documentation of the missing variable.' },
    { title: 'Kafka auto.create.topics.enable in Lower Environments', body: 'auto.create.topics.enable=true is confirmed in local dev and Ansible single-node config. If this is also true in production, misspelled topic names silently create new topics instead of failing. Topic drift becomes invisible. This should be false in all environments above dev.' },
    { title: 'K8s Audit Policy Not Enforced by Default', body: 'rke2_audit_policy.yaml.j2 template exists in devops-infra but deployment requires rke2_audit_policy_enabled=true flag. Kubernetes API audit logging (who called what on the cluster API server) is not confirmed active in production. This is a compliance requirement for a regulated exchange.' },
  ];

  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Architecture Risks & Gaps</H1>
        <Text tone="secondary">Confirmed from direct repository analysis — zero assumptions. All findings are backed by specific files.</Text>
      </Stack>

      <H2>Critical — Address Before Production Launch</H2>
      <Grid columns={2} gap={10}>
        {critical.map((r) => <Callout key={r.title} tone="danger" title={r.title}>{r.body}</Callout>)}
      </Grid>

      <H2>High — Address Within 30–60 Days</H2>
      <Grid columns={2} gap={10}>
        {high.map((r) => <Callout key={r.title} tone="warning" title={r.title}>{r.body}</Callout>)}
      </Grid>

      <H2>Medium — Address Within 90 Days</H2>
      <Grid columns={2} gap={10}>
        {medium.map((r) => <Callout key={r.title} tone="neutral" title={r.title}>{r.body}</Callout>)}
      </Grid>

      <H2>Low — Backlog Items</H2>
      <Grid columns={2} gap={10}>
        {low.map((r) => <Callout key={r.title} tone="info" title={r.title}>{r.body}</Callout>)}
      </Grid>
    </Stack>
  );
}

// ── Tab 15: Recommendations ───────────────────────────────────────────────────
function TabRecommendations() {
  return (
    <Stack gap={20} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Recommended Improvements</H1>
        <Text tone="secondary">Prioritized actionable backlog — derived from confirmed gaps, zero speculation</Text>
      </Stack>
      <Table
        headers={['Priority', 'Action', 'Effort', 'Impact', 'Owner']}
        rows={[
          ['Critical', 'Enable JWT validation in trading-core — remove permitAll() from SecurityConfig', 'Low (1 day)', 'High — closes major auth gap on reference data service', 'Backend / Security'],
          ['Critical', 'Add NetworkPolicy to all prod namespaces — restrict pod egress/ingress by service', 'Medium (K8s manifests per namespace)', 'High — enforces network isolation in cluster', 'DevOps / Infra'],
          ['Critical', 'Add OAuth2 dependency + security filter to NIDA service', 'Low–Medium (1 sprint)', 'High — closes unprotected national ID service', 'Backend / Security'],
          ['Critical', 'Integrate Trivy container scan stage into Jenkins build pipeline', 'Medium (Jenkinsfile + threshold config)', 'High — CVE detection gates every image', 'DevOps / Security'],
          ['High', 'Set all security defaults to enabled=true — require explicit false in dev only', 'Low (config change across services)', 'High — prevents accidental unauthenticated production', 'Backend'],
          ['High', 'Resolve port 10105 conflict — reassign Onboarding to unused port (e.g. 10112)', 'Very Low (properties + Helm values)', 'Medium — fixes developer environment reliability', 'Backend'],
          ['High', 'Add Flyway to Onboarding and NIDA — remove ddl-auto=update', 'Medium (write V1 baseline migration scripts)', 'High — schema version control and drift prevention', 'Backend'],
          ['High', 'Make smoke test a hard gate in deploy.Jenkinsfile (fail build on health check failure)', 'Low (pipeline change)', 'Medium — catches silent deployment failures', 'DevOps'],
          ['High', 'Migrate ipo-ui and fix-middleware-ui to BFF + httpOnly cookie auth', 'Medium (frontend BFF refactor)', 'High — XSS-safe token storage', 'Frontend'],
          ['Medium', 'Define Helm resource requests/limits per service based on load test data (k6 available)', 'Medium (k6 tests + values files)', 'Medium — prevent resource starvation', 'DevOps'],
          ['Medium', 'Confirm and configure Redis HA — Sentinel or Redis Cluster in production', 'Medium (infra config)', 'High — eliminates Redis SPOF', 'DevOps / Infra'],
          ['Medium', 'Codify Kafka production topic/partition provisioning as Ansible playbook', 'Medium', 'Medium — reproducible Kafka after cluster events', 'DevOps / Infra'],
          ['Medium', 'Standardize Spring Boot to LTS baseline (3.5.x) across all services', 'High (rolling upgrades)', 'Medium — reduces maintenance burden, unifies behavior', 'Backend'],
          ['Medium', 'Upgrade MSMQ to Java 21 / Spring Boot 3.x', 'High (dependency changes + JNA compat)', 'Medium — eliminates Java 17 legacy island', 'Backend'],
          ['Medium', 'Separate dev and UAT onto different RKE2 clusters', 'High (infra provisioning)', 'Medium — exchange-grade environment isolation', 'DevOps / Infra'],
          ['Medium', 'Add distributed tracing — OpenTelemetry collector + Grafana Tempo', 'Medium (config + deploy)', 'Medium — cross-service request visibility', 'DevOps / Observability'],
          ['Low', 'Enable Kubernetes API audit logging (rke2_audit_policy_enabled=true)', 'Low (Ansible flag)', 'Medium — compliance: who called what on cluster API', 'DevOps / Infra'],
          ['Low', 'Disable Kafka auto.create.topics.enable in production Kafka config', 'Very Low (Kafka properties)', 'Medium — prevents silent topic drift', 'DevOps / Infra'],
          ['Low', 'Add Kafka consumer group lag alerting via Prometheus JMX Exporter', 'Medium (JMX setup + alerts)', 'High — critical operational signal for order pipeline', 'DevOps / Observability'],
          ['Low', 'Clean up dead next/server route handlers in admin Vite app', 'Very Low', 'Low — developer clarity and code hygiene', 'Frontend'],
          ['Low', 'Document BACKEND_API_URL in fix-middleware-ui .env.example', 'Very Low (doc change)', 'Low — new developer onboarding', 'Frontend'],
        ]}
        rowTone={[
          'danger', 'danger', 'danger', 'danger',
          'warning', 'warning', 'warning', 'warning', 'warning',
          undefined, undefined, undefined, undefined, undefined, undefined, undefined,
          undefined, undefined, undefined, undefined, undefined,
        ]}
        stickyHeader
        striped
      />
    </Stack>
  );
}

// ── Tab 16: Roadmap ───────────────────────────────────────────────────────────
function TabRoadmap() {
  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={4}>
        <H1>Roadmap to Enterprise-Grade Production Maturity</H1>
        <Text tone="secondary">Quarterly execution plan aligned to confirmed architecture gaps</Text>
      </Stack>

      <H2>Q3 2026 — Security Hardening (Critical Gate)</H2>
      <Table
        headers={['Item', 'Target Week', 'Outcome']}
        rows={[
          ['Enable JWT in trading-core (remove permitAll)', 'Week 1', 'Reference data and user context service is authenticated'],
          ['Set security defaults to enabled=true across all services', 'Week 1', 'No accidental unauthenticated production deployments'],
          ['Add OAuth2 to NIDA service', 'Week 2–3', 'National ID verification service behind auth layer'],
          ['Integrate Trivy container scan into Jenkins build pipeline', 'Week 3–4', 'CVE gate on every Docker image before Harbor push'],
          ['Add Kubernetes NetworkPolicy to all prod namespaces', 'Week 2–4', 'East-west traffic restricted; lateral movement blocked'],
          ['Make smoke test a hard gate in deploy.Jenkinsfile', 'Week 1', 'Silent deployment failures are caught and blocked'],
        ]}
        striped
      />

      <H2>Q4 2026 — Reliability & Data Integrity</H2>
      <Table
        headers={['Item', 'Target', 'Outcome']}
        rows={[
          ['Add Flyway to Onboarding and NIDA (V1 baseline migrations)', 'Month 1', 'Schema version control, no silent drift on restart'],
          ['Resolve port 10105 conflict — reassign Onboarding', 'Month 1 Week 1', 'Developer environment reliability'],
          ['Migrate ipo-ui and fix-middleware-ui to httpOnly cookie BFF', 'Month 1–2', 'XSS-safe token storage across all frontends'],
          ['Confirm and configure Redis HA (Sentinel) in production', 'Month 2–3', 'Eliminate Redis single point of failure'],
          ['Codify Kafka topic provisioning as Ansible playbook', 'Month 2–3', 'Reproducible Kafka cluster state after recovery events'],
          ['Define Helm resource requests/limits from k6 load tests', 'Month 2', 'Evidence-based limits, prevent resource starvation'],
          ['Separate dev and UAT onto different RKE2 clusters', 'Month 3', 'Exchange-grade environment isolation for UAT sign-off'],
        ]}
        striped
      />

      <H2>Q1 2027 — Observability & Developer Experience</H2>
      <Table
        headers={['Item', 'Target', 'Outcome']}
        rows={[
          ['Deploy OpenTelemetry collector + Grafana Tempo for distributed tracing', 'Month 1', 'End-to-end request tracing across REST + Kafka flows'],
          ['Add Kafka consumer group lag alerting (Prometheus JMX Exporter)', 'Month 1', 'P1 alert on lag for fix.order.execution and oms.order.fill.event'],
          ['Enable K8s audit logging in production (rke2_audit_policy_enabled=true)', 'Month 2', 'Regulatory compliance: all cluster API calls logged'],
          ['Add SCA (software composition analysis) to CI — dependency CVE tracking', 'Month 2', 'Known CVEs in Java dependencies gated before deploy'],
          ['Standardize Spring Boot to LTS baseline (3.5.x) — rolling service-by-service', 'Month 1–3', 'Unified behavior, reduced maintenance surface'],
        ]}
        striped
      />

      <H2>Q2 2027 — Scale & Performance Baseline</H2>
      <Table
        headers={['Item', 'Target', 'Outcome']}
        rows={[
          ['Conduct k6 load tests on all critical paths (order placement, FIX execution, GePG)', 'Month 1–2', 'Evidence-based resource limits and HPA thresholds'],
          ['Implement HPA for OMS and FIX Middleware based on load test metrics', 'Month 2–3', 'Auto-scaling under peak exchange traffic volumes'],
          ['Tune Kafka partition counts for production OMS consumer parallelism', 'Month 1', 'OMS can scale horizontally by adding consumer instances'],
          ['Upgrade MSMQ to Java 21 / Spring Boot 3.x', 'Month 2–3', 'Eliminate legacy Java 17 island; unify runtime'],
          ['External penetration test of full production platform', 'Month 3', 'Independent validation of Q3–Q4 security hardening'],
          ['Disaster recovery runbook + failover drill (Kafka, PostgreSQL, Redis)', 'Month 3–4', 'Confirmed RTO/RPO for exchange operations contract'],
        ]}
        striped
      />

      <Divider />
      <H2>Maturity Scorecard</H2>
      <Table
        headers={['Dimension', 'Current State (May 2026)', 'Target State (Q2 2027)', 'Key Action']}
        rows={[
          ['Security', '3 critical gaps (trading-core, NIDA, NetworkPolicy)', 'All services JWT-gated, network isolated, pipeline-scanned', 'Q3 2026 sprint'],
          ['Reliability', 'Redis SPOF, no HA confirmed, dev/UAT shared', 'Redis HA, cluster-isolated UAT, Flyway everywhere', 'Q4 2026'],
          ['Observability', 'Logs + metrics confirmed; tracing absent', 'Full 3-pillar: logs + metrics + distributed traces', 'Q1 2027'],
          ['Developer Experience', 'CI/CD mature; port conflict; security defaults off', 'Clean local setup, uniform defaults, clear BFF patterns', 'Q3–Q4 2026'],
          ['Scalability', 'No resource limits; HPA disabled by default', 'Evidence-based limits from load tests; HPA on critical services', 'Q2 2027'],
          ['Compliance', 'Audit DBs strong; K8s audit off; no SAST', 'K8s audit on, SAST in pipeline, pentest completed', 'Q3 2026 – Q2 2027'],
        ]}
        rowTone={['danger', 'warning', 'warning', undefined, 'warning', 'warning']}
        striped
      />
    </Stack>
  );
}

// ── Tab 17: End-to-End Summary ────────────────────────────────────────────────
function TabSummary() {
  const haRows: [string, string, string][] = [
    [
      'Application Services',
      'Kubernetes pods with configurable replica count. Readiness/liveness probes gate traffic. Failed pods are restarted or rescheduled automatically. Linkerd mTLS secures east-west traffic. Services can be scaled horizontally.',
      'Confirmed — replica count per service not fully set; HPA not confirmed. Recommend setting minimum 2 replicas per critical service, configuring HPA, and adding PodDisruptionBudgets.',
    ],
    [
      'Edge / Ingress Layer',
      'External nginx L4 LB (2 VMs: 192.168.2.67, 192.168.2.68) distributes traffic to RKE2 worker NodePorts. RKE2 Ingress NGINX routes by host/path. Multiple worker nodes reduce single-node dependency.',
      'Confirmed — 2 nginx LB VMs in production. Ingress NGINX is mesh-injected via Linkerd. Anti-affinity rules for Ingress NGINX pods not confirmed from workspace.',
    ],
    [
      'RKE2 Kubernetes Control Plane',
      '3 master nodes (192.168.2.60, 192.168.2.62, 192.168.2.63) provide etcd quorum and HA control plane. 3 worker nodes run application workloads. Workers are taint-separated from masters.',
      'Confirmed — 3-master HA cluster. etcd quorum requires at least 2/3 masters healthy. Recommend confirming etcd backup schedule and restore procedures.',
    ],
    [
      'Harbor Container Registry',
      'Single VM at 192.168.2.80. Stores all production container images. Used by Helm deployments for image pulls and by Cosign for signature verification.',
      'HA not confirmed from workspace. A single Harbor VM is a deployment dependency. Recommend replicating Harbor to a secondary VM or configuring Harbor with shared storage (S3/NFS) and a standby instance. Until then, maintain a local image cache on worker nodes and ensure Harbor backups are automated.',
    ],
    [
      'Apache Kafka (3 brokers)',
      '3 brokers at 192.168.2.77–79. Supports partitioned topics across brokers. Consumer groups provide load balancing and failover. Supports order lifecycle, FIX execution, GePG payments, onboarding, and notification events.',
      'Broker count confirmed. Topic replication factor, min ISR, and partition strategy not confirmed from workspace. Recommend replication factor 3, min ISR 2, and validating topic configuration for all critical topics before production launch.',
    ],
    [
      'Redis (3 VMs)',
      '3 Redis VMs at 192.168.2.91, 192.168.2.75, 192.168.2.76. Used for gateway rate limiting, session/token cache, market state, order status matrix cache, and OMS dispatch gates.',
      'Redis Sentinel or Redis Cluster HA mode not confirmed from workspace. 3 VMs exist but without Sentinel/Cluster config, a single-node failure causes service degradation across rate limiting, caching, and OMS. Recommend configuring Redis Sentinel (1 primary, 2 replicas, 3 Sentinel processes) immediately.',
    ],
    [
      'PostgreSQL (2 VMs)',
      '2 VMs at 192.168.2.71–72. Each service owns its own database. No shared schemas. Flyway manages all schema migrations (except Onboarding and NIDA — confirmed gap).',
      'Primary/standby streaming replication, Patroni, or repmgr not confirmed from workspace. A single-node PostgreSQL failure would take down all services whose database is on that node. Recommend confirming streaming replication, automated failover (Patroni or repmgr), and regular restore testing.',
    ],
    [
      'Longhorn Persistent Volumes',
      'Longhorn v1.11.0 provides Kubernetes-native block storage for stateful workloads. Volumes are provisioned per PVC and mounted across pods.',
      'Longhorn volume replica count and backup target not confirmed from workspace. Recommend setting replica count ≥ 2 per volume, configuring a backup target (S3 or NFS), and running periodic restore tests.',
    ],
    [
      'Observability Stack',
      'ELK 8.11.3: 2-node Elasticsearch, 2× Logstash (load-balanced — confirmed HA), Kibana. Prometheus + Grafana deployed in-cluster. Alertmanager sends Slack + SMTP alerts. AKHQ monitors Kafka.',
      'ELK Logstash HA confirmed. Elasticsearch 2-node cluster confirmed. Prometheus/Grafana single-instance HA not confirmed from workspace. Recommend setting Grafana and Prometheus replicas ≥ 2 and configuring Prometheus remote write or Thanos for metric durability.',
    ],
  ];

  const strengthItems = [
    'Layered microservices architecture — clear separation of client, BFF, ingress, gateway, platform, and domain layers',
    'Database-per-service ownership — no shared schemas, independent Flyway migrations',
    'IAM as sole OAuth2 Authorization Server — consistent JWT issuance and JWKS validation',
    'Linkerd mTLS — transparent east-west encryption with zero application code changes',
    'Kafka event-driven order lifecycle — fully asynchronous, horizontally scalable',
    'Cosign image signing + verification — supply chain security on every deployment',
    'Human approval gates (UAT + Prod) — regulated deployment control',
    'Branch governance (dma-dev → dma-uat → main) — controlled promotion order',
    'Dual audit databases — immutable write-only audit trail for regulated services',
    'Isolated Jenkins controllers — dev/UAT and prod builds on separate infrastructure',
    'Automatic Helm rollback — failed deployments revert safely without manual intervention',
    'Single reusable Helm chart — consistent, auditable, parameterized deployment for all 38+ releases',
    'ELK + Prometheus/Grafana + Alertmanager — full log, metrics, and alert pipeline in production',
  ];

  const gapItems = [
    ['Replica count per critical service', 'Set minimum 2 replicas; configure HPA based on k6 load test data'],
    ['PodDisruptionBudgets', 'Prevent all replicas from being evicted simultaneously during node drain'],
    ['Pod anti-affinity rules', 'Spread replicas across worker nodes to prevent co-location failures'],
    ['Kafka topic replication + min ISR', 'Validate replication factor 3, min ISR 2 for all critical topics'],
    ['Redis Sentinel or Redis Cluster', 'Configure automated Redis failover before production launch'],
    ['PostgreSQL automated failover', 'Confirm streaming replication and Patroni/repmgr failover process'],
    ['Harbor HA', 'Configure secondary Harbor or shared S3 storage for registry resilience'],
    ['Longhorn replica count + backup', 'Set replica count ≥ 2 and configure a backup target with restore testing'],
    ['Distributed tracing', 'Deploy OpenTelemetry collector + Grafana Tempo for end-to-end trace visibility'],
    ['Disaster recovery runbook', 'Document and test recovery procedures for Kafka, PostgreSQL, Redis, and Registry'],
    ['SAST + container vulnerability scanning', 'Integrate Trivy into every Jenkins build pipeline before production'],
    ['K8s NetworkPolicy', 'Add NetworkPolicy to all prod-* namespaces to enforce pod-level traffic restrictions'],
    ['trading-core JWT gate', 'Remove permitAll() from SecurityConfig.java — currently an open reference data endpoint'],
    ['NIDA authentication', 'Add OAuth2 resource server dependency to NIDA — currently completely unprotected'],
  ];

  return (
    <Stack gap={24} style={{ padding: 24 }}>

      {/* Header */}
      <Stack gap={6}>
        <H1>Architecture Summary: How the DSE Digital Platform Works End-to-End</H1>
        <Text tone="secondary">
          A senior-level narrative for management and engineering teams — covering architecture design, high availability,
          business value, technical depth, maturity assessment, and closing statement.
          Suitable for presentation speech and board-level technical briefings.
        </Text>
      </Stack>

      <Divider />

      {/* 1. Executive Summary */}
      <Stack gap={12}>
        <H2>1. Executive Summary</H2>
        <Text>
          The DSE Digital Trading Platform is a cloud-native, microservices-based digital infrastructure that powers the full
          operational lifecycle of the Dar es Salaam Stock Exchange. It is not a single application — it is an ecosystem of
          18 independently deployable backend services, 6 frontend portals, a shared integration layer, and a supporting
          infrastructure platform, all working together to deliver digital capital market services to investors, brokers,
          issuers, administrators, and exchange operators.
        </Text>
        <Text>
          The platform covers every major business capability: investor registration and KYC through Onboarding, secondary
          market order management through OMS and FIX Middleware, IPO and rights issue capital market operations, GePG
          payment integration, real-time investor portfolio tracking through Holdings, multi-channel notifications,
          platform administration, reconciliation, reporting, and identity and access management through IAM.
        </Text>
        <Text>
          Architecturally, the platform is designed not just for functionality but for enterprise-grade production operations.
          It is built on RKE2 Kubernetes, secured with IAM-based OAuth2 JWT authentication and Linkerd service mesh mTLS,
          deployed via a fully automated Jenkins/Gitea/Harbor/Helm CI/CD pipeline with human approval gates, monitored
          through ELK, Prometheus, Grafana, and Alertmanager, and supported by Apache Kafka for asynchronous event-driven
          communication, PostgreSQL for per-service persistence, Redis for operational state and caching, and Longhorn
          for Kubernetes-native persistent storage.
        </Text>
        <Text>
          There are clear strengths already in production — and there are specific areas that need confirmation and
          strengthening before the platform can be considered fully production-mature for a licensed financial exchange.
          Both are addressed in this summary.
        </Text>
      </Stack>

      <Divider />

      {/* 2. Presenter Speech */}
      <Stack gap={16}>
        <H2>2. How It All Works — Presenter Speech</H2>
        <Callout tone="info" title="Presenter Note">
          The following is written as natural spoken language for a senior developer, solution architect, or CTO
          presenting this architecture to a mixed management and technical audience.
        </Callout>

        <Card>
          <CardHeader>The Journey of a Request — From Investor to Exchange</CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text size="small">
                Let me walk you through how this platform actually works — from the moment an investor opens a browser or
                mobile app, all the way through to an order being executed on the Dar es Salaam Stock Exchange.
              </Text>
              <Text size="small">
                A user starts by opening one of our frontend portals — the investor portal, the admin dashboard, the IPO
                interface, or the rights issue portal. These are all modern web applications built with Next.js or React.
                But here is something important about how they are designed: the browser never communicates directly with
                our backend services. Instead, it communicates with a Backend-for-Frontend layer — a BFF — which is either
                a Next.js route handler or an nginx proxy that lives inside the same frontend application. This means
                authentication cookies are httpOnly, they never touch browser JavaScript, and there is no cross-origin
                complexity. The browser calls same-origin paths. The BFF handles the rest.
              </Text>
              <Text size="small">
                Once the BFF forwards a request toward the backend, it travels through an external nginx load balancer
                that sits on dedicated VMs in front of our Kubernetes cluster. This load balancer distributes traffic
                across all healthy worker nodes. Inside the cluster, RKE2 Ingress NGINX picks up the request and routes
                it based on the hostname and path to the correct service pod. But before any application logic runs,
                every byte of traffic between pods is encrypted by Linkerd — our service mesh — using mutual TLS. No
                application code changes were needed for this. Linkerd's sidecar proxy handles it transparently.
              </Text>
              <Text size="small">
                Most API calls first hit the API Gateway. The Gateway is not a passive reverse proxy. It uses Apache Camel
                under the hood to look up dynamic routing rules stored in Redis — and backed by PostgreSQL. It enforces
                JWT validation, rate limiting, and audit logging on every request. It knows which upstream service to
                forward to, and it propagates correlation IDs throughout the call chain so every log entry across every
                service can be traced back to the original request.
              </Text>
              <Text size="small">
                Authentication is centralized. IAM is our sole OAuth2 Authorization Server — built on Spring Authorization
                Server. When you log in, IAM issues a JWT that carries your identity, your permissions, and your broker
                context as custom claims. Every backend service validates this JWT against IAM's public key via a JWKS
                endpoint. No service manages its own authentication. There is one source of truth.
              </Text>
              <Text size="small">
                Behind the Gateway, requests reach their target services. Trading Core sits at the center of the platform —
                it is our shared reference data and validation hub. It knows every security listed on the exchange, every
                broker, every investor CIF-to-investorId mapping, every order validation rule, and every allowed order
                state transition. All other services consult Trading Core rather than duplicating this knowledge.
              </Text>
              <Text size="small">
                The domain services handle specific business capabilities. OMS manages the full investor and broker order
                lifecycle. FIX Middleware translates digital orders into the FIX protocol and submits them to the STT
                exchange. When the exchange acknowledges, partially fills, or rejects an order, FIX Middleware captures
                that execution report and publishes it as an event on Apache Kafka. OMS picks it up and updates the order
                status. Holdings picks it up and updates the investor's portfolio. This is fully asynchronous — no service
                calls another service directly for execution results. Each service publishes what it knows. Others subscribe
                and act. This is what makes the order pipeline resilient and independently scalable.
              </Text>
              <Text size="small">
                The same pattern applies to payments. When an investor needs to pay for an IPO subscription or a rights
                issue, the service publishes a bill request to Kafka. GePG picks it up, calls the Tanzania government
                payment gateway, receives a control number, and publishes it back. The original service updates the
                investor's record. No direct synchronous coupling between services.
              </Text>
              <Text size="small">
                All of this is stored in PostgreSQL. Each service owns its own database — there are 19 separate databases
                across 2 production PostgreSQL VMs. No service can read another service's database directly. Schema changes
                are managed through Flyway migrations that are tracked in version control, reviewed in pull requests, and
                applied automatically on startup. For regulated services — IAM, Gateway, OMS, FIX Middleware, and Broker
                Service — there are separate audit databases with immutable write-only records of every significant
                operation.
              </Text>
              <Text size="small">
                Redis supports the operational side: gateway rate limiting, cached market state, cached order validation
                matrices, and OMS dispatch control gates. Longhorn provides Kubernetes-native persistent block storage
                for stateful workloads. SQL Server connects to legacy MTP data for reconciliation.
              </Text>
              <Text size="small">
                Observability is built into the platform. Every service logs structured output that Filebeat collects and
                forwards to a load-balanced Logstash pair and into a 2-node Elasticsearch cluster. Kibana gives the
                operations team log search and dashboards. Prometheus scrapes metrics from every Spring Boot service and
                every VM via Node Exporter. Grafana visualizes the metrics. Alertmanager fires alerts to Slack and email
                when thresholds are breached. AKHQ provides Kafka topic and consumer group visibility.
              </Text>
              <Text size="small">
                Finally — deployment. Every code change goes through Gitea. Branch governance enforces that code flows
                from development to UAT to production in order — no shortcuts. Jenkins builds the Docker image, pushes it
                to Harbor, signs it with Cosign, and waits for a human approver before deploying to UAT or production.
                The deploy pipeline verifies the Cosign signature before every Helm upgrade. If a deployment fails health
                checks, Helm rolls back automatically. Notifications go to Slack. The team always knows what was deployed,
                when, by whom, and whether it succeeded.
              </Text>
              <Text size="small" weight="semibold">
                That is the DSE Digital Platform. Layered by design. Secured by default. Observable end-to-end. And built
                to grow with the exchange.
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      {/* 3. High Availability */}
      <Stack gap={16}>
        <H2>3. High Availability Model</H2>
        <Text tone="secondary">
          How production resilience is configured across application services and supporting infrastructure.
          Confirmed items are stated as facts. Unconfirmed items are clearly marked with a recommendation.
        </Text>

        <Table
          headers={['Component', 'HA Design', 'Status / Recommendation']}
          rows={haRows}
          striped
          stickyHeader
        />

        <Grid columns={2} gap={12}>
          <Callout tone="info" title="Key HA Principle — Application Layer">
            Kubernetes provides self-healing for application pods automatically. Pod failure, node failure, and resource
            exhaustion are handled by the scheduler. The team's job is to set the right replica counts, configure probes
            correctly, and set resource requests/limits based on measured load — not default guesses.
          </Callout>
          <Callout tone="warning" title="Key HA Gap — Infrastructure Layer">
            The most significant HA gaps are at the infrastructure layer: Redis without confirmed Sentinel/Cluster,
            PostgreSQL without confirmed streaming replication and automated failover, and Harbor as a single VM.
            These must be resolved before declaring the platform production-ready for a licensed exchange.
          </Callout>
        </Grid>
      </Stack>

      <Divider />

      {/* 4. Technical Depth */}
      <Stack gap={16}>
        <H2>4. Technical Depth</H2>
        <Text tone="secondary">
          For engineers — a structured walkthrough of the key architectural decisions and how they compose into a
          coherent, production-capable system.
        </Text>

        <Grid columns={2} gap={12}>
          <Card>
            <CardHeader>Separation of Concerns</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">Each layer has a single, clear responsibility. The BFF handles browser-to-backend translation and cookie management. The Gateway handles routing, rate limiting, and JWT enforcement. Platform services (IAM, Trading Core) handle cross-cutting concerns. Domain services own specific business capabilities and their data. Kafka decouples producers from consumers. No layer reaches into another layer's internal state.</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Service Ownership and Independent Deployment</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">Each of the 18 backend services owns its own database, its own Flyway migration history, its own Kafka consumer group, and its own Helm release. A change to IPO does not require a coordinated release with OMS. Services are independently deployable, independently testable, and independently scalable. This is the core operational benefit of microservices — achieved correctly here.</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>OAuth2 JWT Security Model</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">IAM issues signed JWTs with custom claims: customerNo (CIF), permissions[], roles[], brokerCode. Every service validates tokens against IAM's JWKS endpoint. Two evaluation paths: Spring hasAuthority() for gateway-level checks (PERM_ prefixed), and @PreAuthorize hasPermission() for service-level checks (raw format). trading-core-security auto-wires both converters via the shared starter — no per-service security wiring needed.</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Same-Origin BFF Pattern</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">Browser JavaScript never has direct access to backend service URLs or authentication tokens. Next.js Route Handlers and nginx upstreams proxy all calls server-side, attaching cookies automatically. This eliminates CORS complexity and XSS token theft for all apps that implement it correctly. ipo-ui and fix-middleware-ui are confirmed exceptions that still use localStorage JWT — a confirmed gap requiring remediation.</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Kafka Integration Pattern</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">Services communicate asynchronously via named Kafka topics. Producers publish events when something happens (order submitted, execution received, payment confirmed, KYC completed). Consumers subscribe and react independently. No direct service-to-service calls for event-driven workflows. Consumer groups allow horizontal scaling of consumers. Dead Letter Topics (DLT) allow failed messages to be isolated and retried without blocking the main topic flow.</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Failure Scenarios and Expected Behavior</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small" weight="semibold">Pod failure:</Text>
                <Text size="small">Kubernetes restarts or reschedules automatically. With ≥2 replicas, no downtime.</Text>
                <Text size="small" weight="semibold">Worker node failure:</Text>
                <Text size="small">Pods rescheduled to healthy workers. With anti-affinity rules, replicas were already spread.</Text>
                <Text size="small" weight="semibold">Kafka broker failure:</Text>
                <Text size="small">With replication factor 3 and min ISR 2, remaining 2 brokers continue serving all partitions. Consumer groups rebalance automatically.</Text>
                <Text size="small" weight="semibold">Redis failure (single VM — current risk):</Text>
                <Text size="small">Rate limiting, token cache, market state, and OMS gates degrade simultaneously. With Sentinel, failover is automated in ~30 seconds.</Text>
                <Text size="small" weight="semibold">PostgreSQL primary failure (current risk):</Text>
                <Text size="small">All services on that node become unavailable until manual intervention. With Patroni, failover is automatic.</Text>
                <Text size="small" weight="semibold">Harbor outage:</Text>
                <Text size="small">Existing pods continue running (images already pulled). New deployments and rollbacks fail. Pre-pulled image cache on nodes provides a short buffer.</Text>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
      </Stack>

      <Divider />

      {/* 5. Business Value */}
      <Stack gap={16}>
        <H2>5. Business Value</H2>
        <Text tone="secondary">
          Why this architecture directly supports DSE's strategic and operational objectives.
        </Text>
        <Grid columns={3} gap={12}>
          {[
            {
              title: 'Faster Delivery of Digital Products',
              body: 'Independent services can be built, tested, and deployed without coordinating a monolithic release. New capital market products — such as a new subscription type or a new payment channel — can be added as a new service or a change to a single service, without touching the rest of the platform.',
            },
            {
              title: 'Scalability on Demand',
              body: 'Individual services can be scaled horizontally without scaling the entire platform. During IPO subscription peaks, the IPO and GePG services can be scaled independently. During high trading volumes, OMS and FIX Middleware can handle more load without affecting Onboarding or Reporting.',
            },
            {
              title: 'Security and Regulatory Compliance',
              body: 'Centralized IAM with RBAC, JWT-based authorization, immutable audit databases, Cosign image signing, Linkerd mTLS, and human deployment approval gates provide the security and auditability controls required by a licensed securities exchange and financial regulator.',
            },
            {
              title: 'Operational Visibility',
              body: 'ELK, Prometheus, Grafana, Alertmanager, and AKHQ give the operations team real-time visibility into logs, metrics, Kafka consumer lag, and system health across all services and VMs. When something goes wrong, the team can diagnose it quickly rather than guessing in the dark.',
            },
            {
              title: 'Ecosystem Integration',
              body: 'The platform is designed to integrate with external systems via well-defined interfaces: FIX protocol for STT/ATS exchange connectivity, GePG API for Tanzania government payments, NIDA SOAP for national ID verification, Microsoft Graph for email, and Infobip for SMS. New integrations can be added as new services without disrupting existing ones.',
            },
            {
              title: 'Controlled, Safer Releases',
              body: 'Branch governance, human approval gates, Cosign verification, automatic rollback, and environment promotion (dev → UAT → prod) ensure that what reaches production has been reviewed, approved, signed, and tested. This is not just good engineering — it is a business risk control for a regulated financial market infrastructure.',
            },
          ].map((c) => (
            <Card key={c.title}>
              <CardHeader>{c.title}</CardHeader>
              <CardBody>
                <Text size="small">{c.body}</Text>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Stack>

      <Divider />

      {/* 6. Architecture Maturity */}
      <Stack gap={16}>
        <H2>6. Architecture Maturity Assessment</H2>

        <H2>What Is Already Strong</H2>
        <Grid columns={2} gap={8}>
          {strengthItems.map((s) => (
            <Callout key={s} tone="success">{s}</Callout>
          ))}
        </Grid>

        <H2>What Needs Confirmation or Strengthening</H2>
        <Table
          headers={['Area', 'Recommended Action']}
          rows={gapItems}
          rowTone={gapItems.map((_, i) => (i < 4 ? 'danger' : 'warning') as 'danger' | 'warning')}
          striped
        />
      </Stack>

      <Divider />

      {/* 7. Closing Statement */}
      <Stack gap={12}>
        <H2>7. Closing Statement</H2>
        <Callout tone="success" title="The DSE Digital Platform — Built for Growth">
          What we have built at DSE is not simply a collection of microservices. It is a digital market infrastructure
          foundation — a platform engineered to support the full spectrum of capital market operations today, and to scale
          into tomorrow's demands without architectural rework.

          The layered design means each capability is independently owned, independently deployable, and independently
          scalable. The event-driven core means complex, multi-step business workflows — from order submission to exchange
          execution to portfolio update — happen reliably and asynchronously, without tight coupling between teams or
          systems. The security model means every access is authorized, every deployment is verified, and every regulated
          operation is permanently audited.

          What remains is not a redesign. It is a focused maturity program: confirming and hardening the infrastructure
          HA layer, completing the security coverage gaps, adding distributed tracing, and establishing disaster recovery
          runbooks. These are well-understood, executable improvements on a solid foundation.

          When complete, the DSE Digital Platform will be a reference-grade, enterprise-class capital market ecosystem —
          capable of supporting growing investor participation, expanding product offerings, integration with regional
          and international market infrastructure, and the operational resilience expected of a licensed national exchange.

          This is not where the platform ends. This is where it matures.
        </Callout>
      </Stack>

    </Stack>
  );
}

// ── Root Component ────────────────────────────────────────────────────────────
const TABS = [
  'Overview', 'Capabilities', 'Services', 'Architecture',
  'Request Flow', 'Auth Flow', 'Kafka Flow', 'Databases',
  'Infrastructure', 'CI/CD', 'Observability', 'Security',
  'Strengths', 'Risks', 'Recommendations', 'Roadmap', 'Summary',
];

export default function DSEArchitecturePresentation() {
  const [activeTab, setActiveTab] = useCanvasState<number>('tab', 0);
  const theme = useHostTheme();

  const sections = [
    <TabExecutiveOverview key="overview" />,
    <TabBusinessCapabilities key="capabilities" />,
    <TabServicesLandscape key="services" />,
    <TabSystemArchitecture key="architecture" />,
    <TabRequestFlow key="request-flow" />,
    <TabAuthFlow key="auth-flow" />,
    <TabKafkaFlow key="kafka-flow" />,
    <TabDatabases key="databases" />,
    <TabInfrastructure key="infrastructure" />,
    <TabCICD key="cicd" />,
    <TabObservability key="observability" />,
    <TabSecurity key="security" />,
    <TabStrengths key="strengths" />,
    <TabRisks key="risks" />,
    <TabRecommendations key="recommendations" />,
    <TabRoadmap key="roadmap" />,
    <TabSummary key="summary" />,
  ];

  return (
    <Stack gap={0}>
      {/* Tab navigation */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 4,
          padding: '10px 16px',
          borderBottom: `1px solid ${theme.stroke.primary}`,
          background: theme.bg.chrome,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        {TABS.map((tab, i) => (
          <Pill
            key={i}
            active={activeTab === i}
            onClick={() => setActiveTab(i)}
            size="sm"
          >
            {i + 1}. {tab}
          </Pill>
        ))}
      </div>

      {/* Active section */}
      <div style={{ minHeight: 600 }}>
        {sections[activeTab]}
      </div>

      {/* Navigation footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 24px',
          borderTop: `1px solid ${theme.stroke.primary}`,
          background: theme.bg.chrome,
        }}
      >
        <Button
          variant="ghost"
          disabled={activeTab === 0}
          onClick={() => setActiveTab((t) => Math.max(0, t - 1))}
        >
          Previous
        </Button>
        <Text size="small" tone="secondary">
          {activeTab + 1} / {TABS.length} — {TABS[activeTab]}
        </Text>
        <Button
          variant="ghost"
          disabled={activeTab === TABS.length - 1}
          onClick={() => setActiveTab((t) => Math.min(TABS.length - 1, t + 1))}
        >
          Next
        </Button>
      </div>
    </Stack>
  );
}
