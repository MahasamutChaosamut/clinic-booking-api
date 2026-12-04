# แผน 30 วัน: Node.js Back End (Clinic Booking API)

**เป้าหมาย:** มี REST API ที่ deploy ได้จริง มี test, Docker, CI และ README บน GitHub
**Stack:** Node.js · TypeScript · NestJS · PostgreSQL · Prisma · Vitest · Docker
**ช่วงเวลา:** 29 ต.ค. – 27 พ.ย. 2569 · แจ้งเตือนบน Windows ทุกวันเวลา 20:00

> ทำเสร็จวันไหน ให้เปลี่ยน `[ ]` เป็น `[x]` ตัวแจ้งเตือนจะนับความคืบหน้าจากไฟล์นี้
> ⚠️ ออกแบบใหม่ทั้งหมด ห้าม copy schema หรือโค้ดจากงานลูกค้า

## เริ่มต้นแต่ละวัน
```bash
docker compose up -d     # เปิด PostgreSQL (ต้องเปิด Docker Desktop ก่อน)
npm run start:dev        # รัน API ที่ http://localhost:3000
```

## กฎ
1. Commit ทุกวัน แม้จะเล็กน้อย
2. ทุกหัวข้อต้องจบด้วยโค้ดที่รันได้ ไม่ดูวิดีโออย่างเดียว
3. ตามไม่ทันให้ตัดเนื้อหา อย่าเลื่อนวัน (ตัด Day 19 และ Day 28 ได้ แต่ห้ามตัด Auth, Transaction, Test, Deploy)
4. ส่งใบสมัครงานไปพร้อมกัน ไม่ต้องรอให้ครบ 30 วัน

## สัปดาห์ที่ 1: พื้นฐาน Node.js + SQL
- [x] **Day 1** · 2026-10-29 — Event loop, async/await, Promise, modules, npm → อธิบาย event loop ได้ใน 1 นาที
- [x] **Day 2** · 2026-10-30 — HTTP: method, status code, header, REST → สรุป status code ที่ใช้บ่อย
- [x] **Day 3** · 2026-10-31 — Express: route, middleware, error handler → CRUD API เก็บข้อมูลใน memory (โฟลเดอร์ playground แยก)
- [x] **Day 4** · 2026-11-01 — `docker compose up -d` แล้วฝึก SELECT / WHERE / ORDER BY → ต่อ Postgres ได้
- [x] **Day 5** · 2026-11-02 — JOIN, GROUP BY, subquery → ทำโจทย์ SQL 15 ข้อ (sqlbolt.com, pgexercises.com)
- [x] **Day 6** · 2026-11-03 — Index, transaction, normalization → อธิบายได้ว่าเมื่อไรควรใส่ index
- [x] **Day 7** · 2026-11-04 — ออกแบบ ER diagram: patients, doctors, appointments, queue, users → ไฟล์ ER ใน docs/

## สัปดาห์ที่ 2: NestJS + Prisma + CRUD
- [x] **Day 8** · 2026-11-05 — NestJS: module, controller, service, DI → push โปรเจกต์ขึ้น GitHub
- [x] **Day 9** · 2026-11-06 — Prisma: schema, migration, relation → มีตารางครบตาม ER
- [x] **Day 10** · 2026-11-07 — DTO + validation (class-validator) → API patients ครบ CRUD
- [x] **Day 11** · 2026-11-08 — Relation 1-N และ N-N → API doctors และ appointments
- [x] **Day 12** · 2026-11-09 — Pagination, filter, search, sort → GET /appointments?date=&doctorId=&page=
- [x] **Day 13** · 2026-11-10 — Global exception filter → ทุก error ตอบกลับในรูปแบบเดียวกัน
- [x] **Day 14** · 2026-11-11 — Swagger (OpenAPI) → มีหน้า API docs ที่ /docs

## สัปดาห์ที่ 3: Auth, Security, Business Logic
- [x] **Day 15** · 2026-11-12 — Hash รหัสผ่านด้วย bcrypt, register/login → POST /auth/login
- [x] **Day 16** · 2026-11-13 — JWT access token + refresh token → ต่ออายุ token ได้
- [x] **Day 17** · 2026-11-14 — Guard + RBAC (admin / doctor / staff) → แต่ละ role เข้าได้เฉพาะ API ของตัวเอง
- [x] **Day 18** · 2026-11-15 — Transaction: กันการจองซ้อน → จองช่วงเวลาเดียวกันพร้อมกัน 2 คนแล้วสำเร็จแค่คนเดียว
- [x] **Day 19** · 2026-11-16 — WebSocket Gateway: คิว realtime → เรียกคิวแล้ว client อัปเดตทันที
- [x] **Day 20** · 2026-11-17 — OWASP พื้นฐาน: SQL injection, helmet, CORS, rate limit → ใส่ helmet และ throttler
- [x] **Day 21** · 2026-11-18 — ทบทวนและ refactor → ไม่มี secret ในโค้ด อธิบาย JWT และการเก็บ refresh token ได้

## สัปดาห์ที่ 4: Test, Docker, Deploy
- [x] **Day 22** · 2026-11-19 — Unit test ด้วย Vitest: พื้นฐานและการ mock → test แรกผ่าน
- [x] **Day 23** · 2026-11-20 — Unit test ของ service หลัก (appointments, auth) → test ครอบ logic สำคัญ
- [x] **Day 24** · 2026-11-21 — E2E test ด้วย supertest → test flow login แล้วจองนัด
- [x] **Day 25** · 2026-11-22 — Dockerfile + เพิ่ม api เข้า docker-compose → รันทั้งระบบด้วย docker compose up
- [x] **Day 26** · 2026-11-23 — GitHub Actions CI: lint + test + build → ได้ badge สีเขียวใน README
- [x] **Day 27** · 2026-11-24 — Deploy ขึ้น Render, Railway หรือ Fly.io → มี URL ใช้งานจริง
- [ ] **Day 28** · 2026-11-25 — Logging (pino) + health check → GET /health
- [ ] **Day 29** · 2026-11-26 — README: สถาปัตยกรรม, ER, วิธีรัน, ลิงก์ demo → README ที่ HR และหัวหน้าทีมอ่านเข้าใจ
- [ ] **Day 30** · 2026-11-27 — อัปเดต CV และซ้อมเล่าโปรเจกต์ 3 นาที → CV ใหม่ใส่ลิงก์โปรเจกต์

## เฟส 2: เข้าใจ Request Lifecycle + เก็บงาน 3 แผนก (5–10 ธ.ค. 2569)

**เป้าหมาย:** อธิบายได้ว่า request 1 ตัววิ่งผ่านอะไรบ้างในโปรเจกต์นี้ และจับคู่กับ ASP.NET Core ได้ (รอบ MO ของ Sense วันที่ 11 ธ.ค. ทีมเขาใช้ C# .NET)
**เวลา:** วันละ 1.5–2 ชม. เวลาที่เหลือใช้ซ้อมเล่าเรื่องและทบทวนพื้นฐาน · **ไม่ทำ UI** เดโมผ่าน Swagger ที่ /docs

### ของที่มีแล้ว (ไม่ต้องทำใหม่)
- 3 แผนก: patients (CRUD), appointments (กันจองซ้อนด้วย partial unique index), queue (check-in ออกเลขรายวัน + retry P2002, เรียกคิวผ่าน WebSocket)
- Lifecycle ที่ใช้อยู่แล้ว: helmet/CORS (middleware) · ThrottlerGuard (APP_GUARD) · JwtAuthGuard + RolesGuard · ValidationPipe (global) + ParseIntPipe · AllExceptionsFilter (global) · PrismaService `OnModuleDestroy`
- **ยังไม่มี:** custom Middleware, Interceptor, `OnModuleInit`/shutdown hooks, health check, กฎลำดับสถานะคิว, HN + ค้นหาคนไข้

### ทุกวัน (นอกเหนือจากโค้ด)
- **ซ้อมพูด 30 นาที** ออกเสียง + อัดเสียงฟังเอง: เรื่องจากงานจริง 1 เรื่อง (ปัญหา → หาสาเหตุ → แก้ → เรียนรู้อะไร ไม่เกิน 2 นาที) + พื้นฐานที่เคยพลาด 5 ข้อ (status code, PUT/PATCH, transaction, pagination, any/unknown)
- **ห้ามเริ่มของใหม่** (.NET, UI, ฟีเจอร์นอกแผน) จนกว่าจะผ่านวันที่ 11 ธ.ค.

### งานรายวัน
- [ ] **Day 31** · ส. 5 ธ.ค. — **แผนที่ lifecycle** เขียน `docs/request-lifecycle.md` เอง: ไล่ `POST /queue` ทีละขั้นจาก `main.ts` → middleware → guards (เรียงลำดับ 3 ตัว) → pipes → controller → service → Prisma → filter ระบุไฟล์และบรรทัดของแต่ละขั้น + เพิ่ม **custom Middleware** ใส่ `x-request-id` ทุก request (`NestMiddleware` + `configure(consumer)`) → อธิบาย lifecycle ปากเปล่าได้ใน 1 นาที
- [ ] **Day 32** · อา. 6 ธ.ค. — **Interceptor** log `method url status ms requestId` ทุก request (ใช้ `tap` ของ rxjs) + **GET /health** เช็ก DB ด้วย `SELECT 1` (= Day 28) + `PrismaService implements OnModuleInit` (`$connect`) และ `app.enableShutdownHooks()` → ตอบได้ว่า Interceptor ต่างจาก Middleware ยังไง (เห็นผลลัพธ์ของ handler ได้ / รู้ว่า handler ไหนถูกเรียก)
- [ ] **Day 32.5** · อา. 6 ธ.ค. (30–60 นาที) — **เช็กเรื่องเล่า migration จากงานจริง** (ไม่ใช่เรียนใหม่) ตอบ 4 ข้อจากของจริงในงาน: มี checkpoint แยกตาม module ไหม · batch ละกี่แถว · ย้ายทั้งหมดกี่แถว (ประมาณได้) · เวลารันลดลงจริงเท่าไหร่ → **ข้อไหนยืนยันไม่ได้ ตัดทิ้ง ห้ามพูด** · จดคำตอบในโน้ตส่วนตัว ไม่ใส่ใน repo นี้
- [ ] **Day 33** · จ. 7 ธ.ค. (สัมภาษณ์ Unicord — งานเบา) — **กฎลำดับสถานะคิว**: `call` ได้เฉพาะ `waiting` · เพิ่ม `PATCH /queue/:id/done` ได้เฉพาะ `called` · ผิดลำดับ → 409 + unit test 3 เคส → ตอบได้ว่าทำไม 409 ไม่ใช่ 400
- [ ] **Day 34** · อ. 8 ธ.ค. — **ทดสอบคิวชนกันจริง** เขียน `scripts/race-checkin.mjs` ยิง check-in พร้อมกัน 20 ใบ (20 นัดคนละใบ) ดูผล — สมมติฐาน: retry แค่ 3 ครั้งไม่พอ บางคำขอจะได้ 500 เพราะ filter ไม่ได้แปลง P2002 (ต้องลองให้เห็นจริงก่อน) → ถ้าพังจริง แก้ให้ออกเลขแบบ atomic เช่น ตาราง `queue_counters` + `UPDATE ... SET last = last + 1 RETURNING` ใน transaction เดียวกับ insert (หรือ `pg_advisory_xact_lock`) + e2e test: 20 คำขอพร้อมกันได้เลข 1–20 ไม่ซ้ำ → **เรื่องหลักที่จะเล่าในสัมภาษณ์**
- [ ] **Day 35** · พ. 9 ธ.ค. — **PatientInfo**: เพิ่ม `hn` (unique) + migration + `GET /patients?q=` ค้นหาจาก HN/ชื่อ · ให้ AllExceptionsFilter แปลง Prisma P2002 → 409 ที่เดียว · README เพิ่มหัวข้อ Request Lifecycle (= Day 29)
- [ ] **Day 36** · พฤ. 10 ธ.ค. — **ไม่เขียนโค้ดใหม่** ซ้อมเดโม 3 นาที: Swagger → login → จองนัด → จองซ้ำได้ 409 → check-in → เรียกคิว → รัน race test ให้ดู · อัปเดต CV (= Day 30)

ไม่ทันให้ตัดตามลำดับ: Day 35 → Day 33 · **ห้ามตัด Day 31 และ Day 34**

### ตาราง NestJS ↔ ASP.NET Core (ต้องพูดได้อย่างน้อย 4 แถว)
| ขั้น | NestJS | ASP.NET Core |
|---|---|---|
| ลงทะเบียน dependency | `@Module` providers, `@Injectable` | `builder.Services.AddScoped<IService, Service>()` |
| อายุ dependency | DEFAULT (singleton) / REQUEST / TRANSIENT | Singleton / Scoped / Transient |
| ก่อนถึง route | Middleware | Middleware (`app.Use...`) |
| เช็กสิทธิ์ | Guard (`CanActivate`) | `[Authorize(Roles = ...)]` / authorization filter |
| ห่อก่อน-หลัง handler | Interceptor | Action filter / middleware |
| แปลง + ตรวจ input | Pipe + class-validator DTO | Model binding + DataAnnotations (`[ApiController]` ตอบ 400 ให้เอง) |
| จัดการ error กลาง | Exception filter | `UseExceptionHandler` + ProblemDetails |
| ORM / migration | Prisma (`migrate dev`) | EF Core (`dotnet ef migrations add`) |

### ประโยคตอนถูกถามเรื่อง C#
> "ตอนรอบ HR ผมทราบว่าทีมใช้ C# .NET ครับ ช่วงที่ผ่านมาผมเลือกทำความเข้าใจ lifecycle ของ backend ให้ลึกในโปรเจกต์ NestJS ที่ทำอยู่ เพราะคนที่ใช้ tool เป็นกับคนที่เข้าใจว่า request วิ่งผ่านอะไรบ้างไม่เหมือนกัน พอเข้าใจแล้ว ASP.NET Core ก็ใช้แนวคิดเดียวกัน เช่น Guard ก็คือ Authorization filter, provider scope ก็คือ AddScoped ผมพร้อมเรียน C# ตั้งแต่วันแรกครับ"

### เริ่มบน Mac
```bash
git clone https://github.com/MahasamutChaosamut/clinic-booking-api.git
cd clinic-booking-api
cp .env.example .env                 # .env ไม่อยู่ใน git — ค่าใน example ใช้ dev ได้เลย
# ต้องมี Node 20+ (node -v) และ Docker Desktop หรือ OrbStack เปิดอยู่
docker compose up -d postgres
npm install
npx prisma migrate deploy && npx prisma generate
docker compose exec -T postgres psql -U clinic -d clinic_booking < sql/day4-seed.sql
docker compose exec -T postgres psql -U clinic -d clinic_booking < sql/day5-seed-doctors.sql
npm run start:dev                    # http://localhost:3000/docs
```
ทำข้างนอก (คาเฟ่): `npm install` กับ `docker compose pull` ให้เสร็จที่บ้านก่อน เน็ตร้านอาจช้า

## แหล่งเรียน
- https://docs.nestjs.com (Overview, Techniques, Security)
- https://www.prisma.io/docs (Getting Started กับ PostgreSQL)
- https://roadmap.sh/backend
- https://sqlbolt.com · https://pgexercises.com
