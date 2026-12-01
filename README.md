# Atlas – Task Management System

React (Vite) + NestJS + MySQL + JWT.

```
11.17-main/
├── src/      ← Frontend (React, React Router, Axios)      → http://localhost:5173
└── server/   ← Backend (NestJS, TypeORM, JWT, Swagger)    → http://localhost:3001
                MySQL (Wampserver, port 3306)              → database: atlas_db
```

## Суулгах, ажиллуулах

Wampserver-ээ асаа (MySQL ногоон байх ёстой).

### 1. Backend (terminal #1)
```powershell
cd server
copy .env.example .env      # дараа нь .env доторх JWT_SECRET-ийг солих
npm install
npm run seed                # atlas_db үүсгэнэ, хүснэгт (migration) + жишээ өгөгдөл оруулна
npm run start:dev
```
- API: http://localhost:3001
- Swagger: http://localhost:3001/docs  (Authorize → accessToken paste хийнэ)

`.env` дотор `DB_USER=root`, `DB_PASSWORD=` (Wamp default – хоосон). Нууц үгтэй бол бөглөнө.

### 2. Frontend (terminal #2)
```powershell
npm install
npm run dev
```
Нээх: http://localhost:5173

## Тест хэрэглэгчид (seed)
| Role  | Email             | Password      |
|-------|-------------------|---------------|
| ADMIN | admin@example.com | AdminPass123! |
| USER  | user1@example.com | UserPass123!  |
| USER  | user2@example.com | UserPass123!  |

## Хэрэгжсэн зүйлс
- Register / Login (JWT, bcrypt), 401 → Login руу шилжих, Logout
- ADMIN / USER эрх (backend guard + task бүрийн эрхийн шалгалт, 403)
- Task CRUD, хариуцагч, төлөв (TODO / IN_PROGRESS / DONE), priority, due date
- Хайлт, төлөв / priority / хариуцагчаар шүүх, эрэмбэлэх, pagination
- Dashboard статистик (USER – өөрийнх, ADMIN – бүгд)
- Users хуудас (ADMIN: эрх солих)
- Validation, error handling, toast мэдэгдэл, confirm цонх

## Аюулгүй байдал
- `JWT_SECRET`, DB мэдээлэл `.env`-д (`.gitignore`-д орсон, GitHub-д оруулахгүй)
- `password_hash` API response-д хэзээ ч гарахгүй
- `/auth/login` – минутанд 10 оролдлого (429)
- DTO validation (`class-validator`), TypeORM parameterized query, CORS тохируулга
123123
