# Request Lifecycle: `POST /queue`

บันทึกตอนไล่โค้ดว่า request check-in คิว 1 ตัววิ่งผ่านอะไรบ้าง เขียนเป็นคำถามที่ต้องตอบแล้วตามด้วยคำตอบของผมตอนนั้น ส่วนที่ตอบผิดหรือตอบไม่ได้ไปแก้และอธิบายเพิ่มไว้ด้านล่าง

```
POST /queue  { "appointmentId": 3 }  + Authorization: Bearer <token>
 │
 ├─ [Middleware]  helmet → CORS → RequestId                       main.ts, app.module.ts
 ├─ [Guard]       Throttler (429) → JwtAuth (401) → Roles (403)   app.module.ts, queue.controller.ts
 ├─ [Pipe]        ValidationPipe + CheckInDto (400)               main.ts, check-in.dto.ts
 ├─ [Controller]  QueueController.checkIn                         queue.controller.ts
 ├─ [Service]     409 / 404 / 400 → max+1 → create (retry P2002)  queue.service.ts
 ├─ [Prisma]      PrismaService → PostgreSQL                      prisma.service.ts
 │
 └─ throw ที่ขั้นไหนก็ได้ → [Filter] AllExceptionsFilter → JSON error
```

---

# ส่วนที่ 1: คำถาม / คำตอบของผม

## ขั้นที่ 1: บูตแอป ([main.ts](../src/main.ts))

**Q1. บรรทัดไหนคือจุดที่ Nest สร้างแอป และก่อนหน้านั้นทำอะไร**

> ดึง `REQUIRED_ENV` มาแล้วเช็กว่ามี env ไหนหายไปไหม เพราะกลัวว่าถ้าคนอื่น clone ไปเครื่องใหม่แล้วจะ error จากนั้นสร้าง NestFactory (ไม่รู้ว่าคืออะไร) เดาว่าน่าจะสร้าง module ของ app ขึ้นมา แล้วก็ set proxy ซึ่งไม่รู้ว่าทำไปทำไม แล้วก็ทำให้ app เชื่อมไปที่ production งงเกือบหมด

ผล: ⚠️ เรื่อง env ถูก · NestFactory เดาใกล้ถูก · trust proxy ไม่รู้ · `isProd` เข้าใจผิด → [ดูด้านล่าง](#1-บูตแอป)

**Q2. มีอะไรบ้างที่ตั้งเป็น global และแต่ละตัวเป็นประเภทอะไร**

> - `helmet()`: middleware สำหรับ security headers
> - `enableCors()`: middleware สำหรับ CORS
> - `useGlobalPipes(new ValidationPipe(...))`: pipe สำหรับ validate request ที่เข้ามา
> - `useGlobalFilters(new AllExceptionsFilter())`: exception filter จัดการ error แบบ global

ผล: ✅ ครบทั้ง 4 ตัว

**Q3. บรรทัดไหนทำให้แอปเริ่มรับ request และ Swagger นับเป็น global ไหม**

> `app.listen()`: listen ที่ port ที่กำหนดไว้ ถ้าไม่มีก็ใช้ 3000
> Swagger: ตั้งค่าเอกสาร swagger ไว้ที่ `/docs`

ผล: ✅ listen ถูก · ⚠️ Swagger อธิบายว่าทำอะไรได้ แต่ไม่ได้ตอบว่าเป็น global ไหม

**คำถามที่ผมถามกลับ: middleware มีไว้ทำไม** → [คำตอบด้านล่าง](#middleware-มีไว้ทำไม)

---

## ขั้นที่ 2: Guards

**Q4. guard มีกี่ตัว ชื่ออะไร อยู่ที่ไหน รันลำดับไหน ไม่ผ่านแล้วได้ status อะไร**

> guard มี 2 ตัว คือ 1. JWT 2. Role
> ตัวใน `AppModule` จะทำงานก่อน เพราะประกาศไว้ใน providers ของ app
> 401 Unauthorized, 403 Forbidden จำได้เท่านี้

ผล: ⚠️ ลำดับ global ก่อนถูก แต่นับขาด 1 ตัว (ThrottlerGuard ที่ผมเขียน comment ไว้เองที่ app.module.ts:24) และไม่ได้ตอบ 429

**Q5. class ประกาศ `@Roles(['admin','doctor','staff'])` แต่ `POST` ประกาศ `@Roles(['admin','staff'])` ถ้า doctor ยิง `POST /queue` จะได้อะไร**

> 403 Forbidden เพราะ `@Roles` ที่เขียนไว้บน method POST จะ override ตัว default ที่ประกาศไว้ข้างบน

ผล: ✅

---

## ขั้นที่ 3: Pipes

**Q6. admin ที่ login แล้วส่ง body แบบนี้ได้อะไร**
1. `{ "appointmentId": -5 }`
2. `{ "appointmentId": 3, "queueNo": 1 }`
3. `{ "appointmentId": 3 }` แต่ไม่ได้ส่ง token

> 1, 2 → 400 Bad Request
> 3 → 401 Unauthorized

ผล: ✅ ทั้ง 3 ข้อ

---

## ขั้นที่ 4–5: Controller → Service ([queue.service.ts](../src/queue/queue.service.ts#L36-L67))

**Q7. ก่อนสร้างคิว service เช็กอะไรบ้าง**

> ไปหาคิวด้วย appointment ID ว่ามีอยู่ในคิวแล้วหรือยัง ถ้ามีแล้วก็ return 409 Conflict แล้วเช็กผ่าน appointment service ว่าถ้า status เป็น booked แล้วก็จะได้ 400 Bad Request

ผล: ⚠️ 409 ถูก · ตกเคส 404 · เงื่อนไข 400 กลับด้าน

**Q8. เลขคิวคำนวณจากอะไร**

> ใช้เลขคิวสูงสุด โดยไปหาในตาราง queue ว่าเลขสูงสุดตอนนี้ที่เป็น unique คือเลขอะไร ได้ max ออกมาแล้วเอามาเป็นเลขคิว

ผล: ✅ ถูก แต่ยังขาดว่าหาเฉพาะของวันนี้ และ +1

**Q9. `catch` ที่ retry P2002 รับมือกับอะไร ถ้า retry ครบ 3 ครั้งแล้วยังชนจะเป็นยังไง**

> อาจมี 2 request เข้ามาพร้อมกัน แล้ว request ก่อนหน้าจองคิวไปก่อน ถ้าวนซ้ำ 3 ครั้งแล้วยังสร้างคิวไม่ได้จริงๆ ก็จะ return 409 Conflict หรือ 429 Too Many Requests นี่แหละ จำไม่ได้

ผล: ✅ เข้าใจสถานการณ์ถูก · ❌ status ที่ได้จริงคือ 500

---

## ขั้นที่ 6–7: Prisma + Exception filter

**Q10. PrismaService เชื่อมต่อ DB ตอนไหน ปิดตอนไหน**

> ข้อนี้ไม่ทราบ รู้แค่ว่าต่อ DB ตอน runtime เพราะตอน runtime constructor จะถูก new ให้อัตโนมัติ แล้ว adapter ก็จะไปต่อกับ `process.env.DATABASE_URL` ทำให้เชื่อม DB อัตโนมัติ

ผล: ⚠️ เรื่อง new อัตโนมัติถูก แต่ constructor ยังไม่ได้เชื่อมต่อจริง · ไม่ได้ตอบเรื่องตอนปิด

**Q11. ใน AllExceptionsFilter `if (statusCode >= 500)` ทำอะไร ทำไมต้องแยก 500**

> (ไม่ได้ตอบ)

---

# ส่วนที่ 2: แก้ที่ผิด + อธิบายเพิ่ม

## 1. บูตแอป

| บรรทัด | สิ่งที่ถูกต้อง |
|---|---|
| [12–20](../src/main.ts#L12-L20) env | ✅ ตามที่ตอบไว้ เพิ่มอีกนิดว่านี่คือ **fail fast** ถ้าไม่เช็กตอนเริ่ม แอปจะเปิดได้ แต่ไปพังตอน login ครั้งแรกเพราะ `JWT_ACCESS_SECRET` เป็น `undefined` และ error ไม่บอกเลยว่าขาด env |
| [22](../src/main.ts#L22) `NestFactory.create(AppModule)` | อ่าน `AppModule` แล้วไล่ทุก module ที่ import → **สร้าง object ทุกตัวและส่ง dependency ให้กัน** (Dependency Injection) เช่น สร้าง `PrismaService` แล้วส่งเข้า `QueueService` → ห่อ Express ไว้ข้างใน → คืน `app` ออกมา · เทียบกับ .NET คือ `CreateBuilder()` + `Build()` |
| [23](../src/main.ts#L23) `trust proxy` | บน Render request ผ่าน proxy 3 ตัวก่อนถึงแอป ถ้าไม่ตั้งค่านี้ แอปจะเห็นแต่ IP ของ proxy → ThrottlerGuard นับทุกคนเป็น IP เดียวกัน ใช้โควตาร่วมกันทั้งเว็บ · `TRUST_PROXY_HOPS` บอกว่าต้องนับย้อนใน `X-Forwarded-For` กี่ตัว (เครื่องตัวเอง = 0, Render = 3) |
| [24](../src/main.ts#L24) `isProd` | ❌ **ไม่ได้เชื่อมไป production** แค่เช็กว่า `NODE_ENV === 'production'` ไหม แล้วเอาไปตั้งค่า helmet (นอก production ปิด HSTS เพราะ Safari เปิด Swagger บน localhost ไม่ได้) |
| [43–50](../src/main.ts#L43-L50) Swagger | **ไม่นับเป็น global ใน lifecycle** ไม่ได้แตะ request ของ `POST /queue` เลย แค่อ่าน controller/DTO มาสร้างเอกสาร แล้วเพิ่ม route `/docs` อีกตัว |
| [52](../src/main.ts#L52) `listen` | ทุกอย่างต้องตั้งค่าเสร็จก่อนบรรทัดนี้ ไม่อย่างนั้นจะมีช่วงที่ request เข้ามาได้แต่ยังไม่ผ่าน validation |

## Middleware มีไว้ทำไม

เป็นด่านหน้าที่ทุก request ต้องผ่าน ทำงานแบบเดียวกันกับทุก request แล้วเรียก `next()` ส่งต่อ **ไม่รู้ว่า request จะไปถึง controller ไหน** (เหมือน รปภ. หน้าโรงพยาบาลที่ไม่รู้ว่าคนไข้จะไปพบหมอคนไหน)

- `helmet()`: ใส่ security headers ให้ทุก response
- `enableCors()`: บอก browser ว่า origin ไหนเรียก API ได้

ใช้กับงานที่ไม่ต้องรู้ route เช่น header, request ID, compression ถ้าต้องตัดสินสิทธิ์ตาม route (เช่น เช็ก role) ต้องใช้ **Guard** เพราะ guard ได้ `ExecutionContext` เลยรู้ว่าจะเรียก method ไหน

## 2. Guards: มี 3 ตัว ไม่ใช่ 2

| ลำดับ | Guard | ประกาศที่ | ไม่ผ่าน |
|---|---|---|---|
| 1 | `ThrottlerGuard` ← ตกไป | [app.module.ts:24](../src/app.module.ts#L24) (`APP_GUARD` = global) · 100 req/นาที/IP | **429** |
| 2 | `JwtAuthGuard` | [queue.controller.ts:26](../src/queue/queue.controller.ts#L26) | 401 |
| 3 | `RolesGuard` | [queue.controller.ts:26](../src/queue/queue.controller.ts#L26) | 403 |

- ลำดับรัน: global → controller → method และในวงเล็บ `@UseGuards(A, B)` ตัวซ้ายรันก่อน
- **Throttler มาก่อนสุด** จะได้ตัด request ที่ยิงรัวทิ้งก่อน ไม่ต้องเสีย CPU ไปตรวจ JWT
- **JwtAuth ก่อน Roles** เพราะ JwtAuth ใส่ `request.user` ([jwt-auth.guard.ts:24](../src/auth/guards/jwt-auth.guard.ts#L24)) แล้ว RolesGuard เอา `request.user.role` ไปเทียบ ถ้าสลับลำดับจะไม่มี user ให้อ่าน
- 401 = ไม่รู้ว่าเป็นใคร · 403 = รู้ว่าเป็นใคร แต่ไม่มีสิทธิ์

**Q5 อธิบายเพิ่ม:** ที่ override ได้เพราะ RolesGuard ใช้ `getAllAndOverride` ([roles.guard.ts:16](../src/auth/guards/roles.guard.ts#L16)) ซึ่งดู method ก่อน เจอแล้วใช้เลย ถ้าเปลี่ยนเป็น `getAllAndMerge` จะรวมทั้งสองที่ แล้ว doctor จะผ่าน

## 3. Pipes

ข้อ 3 ได้ 401 เพราะ **guard รันก่อน pipe** ไม่มี token เลยโดนตัดตั้งแต่ JwtAuth ยังไม่ได้ตรวจ body ด้วยซ้ำ

ตัวเลือกของ ValidationPipe ([main.ts:35–41](../src/main.ts#L35-L41)):
- `whitelist`: ตัด field ที่ไม่อยู่ใน DTO ทิ้ง
- `forbidNonWhitelisted`: ไม่ใช่แค่ตัด แต่ตอบ 400 เลย (ข้อ 2) กันแอบส่ง `role: "admin"`
- `transform`: แปลงเป็น type ตาม DTO เช่น `"5"` → `5`

## 4–5. Controller → Service

Controller ([queue.controller.ts:39–41](../src/queue/queue.controller.ts#L39-L41)) แค่รับ dto แล้วส่งต่อ logic อยู่ใน service

**Q7 ที่ถูก: มี 3 เช็ก**
| # | เช็ก | ไม่ผ่าน |
|---|---|---|
| 1 | `ensureNotCheckedIn`: appointment นี้มีคิวแล้วหรือยัง | 409 Conflict ✅ |
| 2 | `appointmentService.findOne`: มีนัดนี้จริงไหม ← ตกไป | **404 Not Found** |
| 3 | status ของนัดต้อง**เป็น** `booked` ถ้า**ไม่ใช่** (เช่น `cancelled`) ถึงได้ 400 ← ตอบกลับด้าน | 400 Bad Request |

**Q8 เพิ่ม:** หา max **เฉพาะของวันนี้** (`where: { queueDate }`, `queueDate = todayInBangkok()`) แล้ว **+1** เลขคิวเลยเริ่มที่ 1 ใหม่ทุกวัน ส่วนที่กันเลขซ้ำคือ `@@unique([queueDate, queueNumber])` ใน [schema.prisma:68](../prisma/schema.prisma#L68)

**Q9 ที่ถูก: ได้ 500 ไม่ใช่ 409 หรือ 429**
```
A: อ่าน max = 5 ─┐
B: อ่าน max = 5 ─┤  พร้อมกัน
A: สร้างเลข 6 ✅  │
B: สร้างเลข 6 ❌ ─┘  ชน unique → Prisma โยน P2002 → retry
```
ถ้าครบ 3 ครั้งแล้วยังชน บรรทัด 65 จะ `throw error` ซึ่งเป็น error ดิบของ Prisma **ไม่ใช่ `HttpException`** → AllExceptionsFilter ไม่เข้าเงื่อนไข → ใช้ค่าเริ่มต้น **500**
- 429 มาจาก ThrottlerGuard อย่างเดียว ไม่เกี่ยวกับคิวชนกัน
- จะได้ 409 ก็ต่อเมื่อเราแปลง P2002 → `ConflictException` เอง (ยังไม่ได้ทำ)

> Day 34: ยิงพร้อมกัน 20 ใบเพื่อพิสูจน์ว่าจะได้ 500 จริง แล้วแก้ให้ออกเลขแบบ atomic

## 6. Prisma

**Q10 ที่ถูก:**
- ✅ Nest สร้าง `PrismaService` ให้อัตโนมัติตอน `NestFactory.create()` และ constructor ใช้ `DATABASE_URL` สร้าง adapter
- ❌ **constructor แค่เตรียม adapter ยังไม่ได้เชื่อมต่อ** Prisma จะต่อจริงตอน query แรก (lazy) → ถ้า DB ล่ม แอปยังเปิดได้ปกติ แล้วไปพังเป็น 500 ที่ user คนแรก (ปัญหาเดียวกับเรื่อง env ควร fail fast)
- **ปิด:** `onModuleDestroy()` เรียก `$disconnect()` ([prisma.service.ts:14–16](../src/prisma/prisma.service.ts#L14-L16)) แต่**ตอนนี้ไม่เคยถูกเรียก** เพราะยังไม่มี `app.enableShutdownHooks()` ใน main.ts

> Day 32: เพิ่ม `OnModuleInit` + `$connect()` และ `app.enableShutdownHooks()`

## 7. Exception filter

**Q11 เฉลย:** `@Catch()` ไม่ระบุ type = จับทุก error จากทุกขั้น แล้วแปลงเป็น JSON รูปแบบเดียว
- ค่าเริ่มต้นคือ `500 / "Internal server error"` ([all-exceptions.filter.ts:19–20](../src/common/filters/all-exceptions.filter.ts#L19-L20)) ถ้าเป็น `HttpException` ถึงใช้ status ของมัน
- `if (statusCode >= 500)` ([:41–46](../src/common/filters/all-exceptions.filter.ts#L41-L46)) → **log stack trace เฉพาะ 5xx**
  - 4xx = ผู้ใช้ส่งมาผิด เป็นเรื่องปกติ ไม่ต้อง log ไม่อย่างนั้น log รก
  - 5xx = โค้ดเรามีบั๊ก ต้องเก็บ stack ไว้ไล่
  - ผู้ใช้ได้แค่ `"Internal server error"` **ไม่เห็น stack หรือรายละเอียด DB** ไม่ให้ข้อมูลภายในรั่ว

---

# ส่วนที่ 3: Custom Middleware `x-request-id`

ติดเลข ID ให้ทุก request ถ้ามี header `x-request-id` มาแล้วใช้ค่าเดิม ถ้าไม่มีสร้างใหม่ แล้วส่งกลับใน response header

## โค้ดที่เขียน

[request-id.middleware.ts](../src/common/middleware/request-id.middleware.ts)
```ts
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = req.headers['x-request-id'] || randomUUID();
    req.headers['x-request-id'] = requestId;   // ให้ขั้นถัดไปอ่านได้ (interceptor ใน Day 32)
    res.setHeader('x-request-id', requestId);  // ส่งกลับให้ client
    return next();
  }
}
```

ลงทะเบียนใน [app.module.ts](../src/app.module.ts#L27-L31)
```ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
```

ผลทดสอบ:
| ยิง | ได้ |
|---|---|
| `POST /queue` ไม่มี token | 401 + `x-request-id: <UUID ใหม่>` |
| `GET /queue` ส่ง `x-request-id: abc123` มา | 404 + `x-request-id: abc123` |

## คำถาม / คำตอบของผม

**Q12. middleware ตัวนี้มีไว้ทำไม · ทำไมลงทะเบียนใน `configure()` แทน `app.use()` ใน main.ts · ถ้าโดน 429 ยังได้ `x-request-id` ไหม**

> ไม่ทราบที่ถามเลย รู้แค่ว่ามันเอาไว้เก็บ log เฉยๆ

ผล: ✅ เรื่อง log ถูก · อีก 2 ข้อตอบไม่ได้

**Q13 (ผมถามกลับ). ถ้า class มี `@Injectable()` แต่ไม่ได้ลงผ่าน `configure()` จะเป็นยังไง**

**Q14 (ผมถามกลับ). `apply` ก็คือ `app.use` หรือเปล่า ถ้าใช่ ทำไมไม่เอาไปใส่ใน `app.use` เลย**

## อธิบายเพิ่ม

**Q12: ทำไมต้องมี request ID**
บน server มีหลาย request วิ่งพร้อมกัน log เลยปนกัน ถ้าทุกบรรทัดมี ID ก็กรองได้ว่าบรรทัดไหนเป็นของ request ไหน และเพราะส่ง ID กลับใน response ด้วย ผู้ใช้หรือ frontend ที่เจอ error ก็แจ้ง ID มาให้ค้น log ได้ตรงตัว

**Q12: โดน 429 ยังได้ ID ไหม → ได้**
middleware รัน**ก่อน** guard ทุกตัว ผลทดสอบก็ยืนยันแล้ว `POST /queue` ที่โดน JwtAuthGuard ตัดเป็น 401 ยังได้ header กลับมา ThrottlerGuard ก็เป็น guard เหมือนกัน จึงได้เหมือนกัน

**Q13: มีแค่ `@Injectable()` → ไม่ทำงาน**
`@Injectable()` เป็นแค่ป้ายว่า "ให้ DI สร้าง class นี้ได้" ไม่ได้บอกว่าเอาไปใช้ที่ไหน ทุกอย่างใน Nest ต้องมีจุดที่เสียบเข้าระบบ

| ทำแบบนี้ | ผล |
|---|---|
| มี `@Injectable()` เฉยๆ | ❌ Nest ไม่รู้ว่ามี class นี้ |
| ใส่ใน `providers` | ❌ Nest สร้าง object ให้ แต่ไม่มีใครเรียก `use()` |
| `consumer.apply(...)` ใน `configure()` | ✅ สร้างผ่าน DI และเรียก `use()` ทุก request |
| `app.use(new RequestIdMiddleware().use)` | ⚠️ ทำงาน แต่เรา `new` เอง ไม่ผ่าน DI |

จุดเสียบของแต่ละอย่าง: service → `providers` · guard → `@UseGuards` / `APP_GUARD` · middleware → `consumer.apply()` · interceptor → `@UseInterceptors` / `APP_INTERCEPTOR`
(.NET ก็เหมือนกัน เขียน middleware ไว้แล้วถ้าไม่ได้ `app.UseMiddleware<T>()` ก็ไม่ทำงาน)

**Q14: ข้างในคือ `app.use` จริง แต่ `apply()` ได้เพิ่มมา 3 อย่าง**
1. **DI**: Nest สร้าง object ให้ inject service อื่นเข้ามาได้ ส่วน `app.use()` ต้อง `new` เอง
2. **เลือก route ได้ละเอียด**: `.forRoutes(QueueController)`, `.exclude({ path: 'health', method: RequestMethod.GET })` ซึ่ง `app.use()` ทำได้แค่ระบุ path
3. **ผูกกับ module ไม่ได้ผูกกับ main.ts** ⭐ e2e test ([create-test-app.ts](../test/utils/create-test-app.ts)) สร้างแอปจาก `AppModule` ตรงๆ **ไม่ได้รัน main.ts**
   - ของใน main.ts (helmet, CORS, pipe, filter) ไม่มีตอน test ต้องเขียนซ้ำเอง (ตอนนี้ test ไม่มี helmet)
   - ของใน AppModule (`APP_GUARD`, middleware ใน `configure()`) ไปกับ module อัตโนมัติ test ได้ด้วยโดยไม่ต้องทำอะไร

> ไอเดียไว้ทีหลัง: ย้าย pipe/filter ไปเป็น `APP_PIPE` / `APP_FILTER` ใน AppModule จะได้ไม่ต้องเขียนซ้ำใน test

**ประโยคตอบสัมภาษณ์**
> "`apply()` ใน `configure()` ข้างในก็คือ `app.use` แต่ได้ DI, เลือก route หรือ controller ได้ และผูกกับ module แทน main.ts เวลา e2e test สร้างแอปจาก module ก็ได้ middleware ไปด้วย ส่วนของใน main.ts ต้องเขียนซ้ำใน test เอง"

## หมายเหตุ
- หน้า `/docs` ไม่มี `x-request-id` เพราะ `SwaggerModule.setup` ลง route ตรงกับ Express ไม่ผ่าน router ของ Nest ไม่ต้องแก้อะไร

---

## สรุปพูด 1 นาที

> request เข้ามาผ่าน middleware ก่อน คือ helmet กับ CORS ซึ่งทำเหมือนกันทุก request และไม่รู้ว่าจะไป route ไหน ต่อมาเป็น guard 3 ตัว: Throttler แบบ global ตัด request ที่ยิงรัวด้วย 429, JwtAuth ตรวจ token ได้ 401 แล้วใส่ user ลง request, Roles เอา role ไปเทียบกับ `@Roles` ได้ 403 ผ่านแล้วถึง ValidationPipe ตรวจ body กับ DTO ได้ 400 ถ้าผิด เพราะ guard มาก่อน pipe ไม่มี token จึงได้ 401 ก่อนที่จะตรวจ body controller แค่ส่งต่อให้ service ซึ่งเช็กว่า check-in ซ้ำไหม (409) นัดมีจริงไหม (404) สถานะถูกไหม (400) แล้วออกเลขคิวจาก max ของวันนี้ +1 ถ้าชนกันก็ retry error จากทุกขั้นไปจบที่ AllExceptionsFilter ซึ่งแปลงเป็น JSON รูปแบบเดียว และ log stack เฉพาะ 5xx

## เทียบ ASP.NET Core

| NestJS | ASP.NET Core |
|---|---|
| `NestFactory.create(AppModule)` + DI | `WebApplication.CreateBuilder()` + `builder.Services.Add...` |
| Middleware (`app.use`) | Middleware (`app.Use...`) |
| Guard + `@Roles` | `[Authorize(Roles = "...")]` / authorization filter |
| ValidationPipe + DTO | Model binding + DataAnnotations (`[ApiController]` ตอบ 400 ให้เอง) |
| Exception filter | `UseExceptionHandler` + ProblemDetails |
