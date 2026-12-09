# Completed Learning Progress

## Phase 1: Distributed Systems Foundations (Completed)

### Topics Covered
1. **Distributed Systems Fundamentals:** Independent processes communicating over a network with no shared memory or shared clock.
2. **Fallacies of Distributed Computing:** Why assumptions like reliable networks, zero latency, infinite bandwidth, and static IPs break in production (solved with timeouts, service discovery, caching, and security).
3. **Partial Failures and Network Failures:** Handling situations where some services are healthy while others crash or drop packets, using **Graceful Degradation** for non-essential features.
4. **Network Latency and Timeouts:** Preventing **Cascading Failures** and **Timeout Mismatches** by configuring proper cascading timeouts and idempotency keys.
5. **CAP Theorem and PACELC:** Understanding Consistency vs. Availability during network partitions, and Latency vs. Consistency during normal operation (e.g., CP for Payments/Inventory, AP/EL for views/notifications).
6. **Strong Consistency vs. Eventual Consistency:** Using Strong Consistency inside a single service's database and Eventual Consistency across microservices (with clear pending states in the UI).
7. **Replication Fundamentals:** Leader–Follower replication, synchronous vs. asynchronous replication lag, and **Read-After-Write Consistency**.
8. **Partitioning and Sharding Basics:** Splitting large datasets across shards using a good **Shard Key** (like `customer_id`), and understanding cross-shard query trade-offs.
9. **Service Decomposition:** Splitting services by **business capabilities** (high cohesion, low coupling) rather than database tables or technical layers to avoid a Distributed Monolith.
10. **Domain-Driven Design (DDD) and Bounded Contexts:** Keeping each microservice as its own Bounded Context with its own data model and database (e.g., Order Service storing `user_id` rather than querying Auth DB directly).

## Phase 2: Node.js, TypeScript, and Express.js (Skipped)
- Skipped at user's request (already familiar with Node.js, TypeScript, and Express.js basics). Will revisit any specific middleware/error-handling details as needed during Phase 3.

## Phase 3: Build Independent Microservices (Completed)
- **Monorepo Setup:** Configured root `package.json` with npm workspaces (`services/*`) and `.gitignore`.
- **`inventory-service` (Port 3003 — Completed):**
  - Layered architecture (`routes` → `controllers` → `services` → `db/pool`) with `app.ts` separated from `server.ts`.
  - Zod DTO validation (`validateBody` middleware) and centralized `AppError` / `errorHandler`.
  - Neon PostgreSQL database (`neondb`) with SQL migration (`001_create_products.sql`) and atomic stock reservation/release queries.
  - Jest + Supertest integration tests with mocked `pool.query`.
- **`order-service` (Port 3002 — Completed):**
  - Separate `order_db` database in Neon with `orders` and `order_items` SQL migration (`001_create_orders.sql`).
  - Transactional `OrderService.createOrder` using `BEGIN / COMMIT / ROLLBACK` and server-side `totalAmount` calculation.
  - REST API (`POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`) with Zod DTO validation.
  - Jest + Supertest integration tests mocking `pool.connect()` and `pool.query()`.
- **`payment-service` (Port 3004 — Completed):**
  - Separate `payment_db` database in Neon with `payments` SQL migration (`001_create_payments.sql`) and `UNIQUE` `idempotency_key` constraint.
  - Idempotent `PaymentService.processPayment`, `getPaymentById`, `getPaymentByOrderId`, and `refundPayment` endpoints with Zod validation.
  - Jest + Supertest integration tests for validation, idempotency, and refund conflicts.
- **Next Step:** Phase 4 — Docker and Docker Compose (`auth-service` deferred to Phase 6, `api-gateway` to Phase 5).

