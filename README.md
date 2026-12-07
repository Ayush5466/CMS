<<<<<<< HEAD
# Bharat NXT Wave — Dynamic CMS Website Builder (Angular 19 + ASP.NET Core .NET 8)

## Architecture Overview

### Backend (`CMSBackend/BharatNxtCms.slnx`)
Clean Architecture across 6 projects targeting `.NET 8`:
- `CMS.Domain` — Auditable entities (`CmsPage`, `CmsSection`, `CmsSectionType`, `CmsSectionTemplate`, `CmsMedia`, `CmsMenu`, `CmsMenuItem`, `CmsGlobalSetting`, `CmsPageVersion`, `CmsPagePublishHistory`, `CmsUser`) and enums.
- `CMS.Shared` — `ApiResponse<T>`, `PagedResult<T>`, `PaginationRequest`, constants, and domain exceptions.
- `CMS.Application` — Repository/Service interfaces, DTOs, mappers, FluentValidation validators, and business services.
- `CMS.Infrastructure` — EF Core 8 `CmsDbContext` (SQL Server, soft-delete global filters, JSON check constraints, filtered unique indexes), `GenericRepository<T>`, `UnitOfWork`, `LocalFileStorageService`, `MemoryCacheService`, `HtmlSanitizerService`, JWT/PBKDF2 security services, `CmsDbSeeder`, and EF Core migrations.
- `CMS.API` — Thin REST controllers, `GlobalExceptionMiddleware`, JWT authentication, Swagger/OpenAPI, CORS, and static `/uploads` serving.
- `CMS.Tests` — xUnit unit and `WebApplicationFactory` integration tests.

### Frontend (`WebsiteBharatnxt`)
Angular 19 standalone architecture:
- **Dynamic Public Website Renderer** (`src/app/cms/public/` & `src/app/cms/sections/`):
  - `DynamicPageComponent` reads `:slug` (or `home` / `aboutus`), fetches published page JSON from `GET /api/cms/public/pages/{slug}`, applies SEO metadata & global theme CSS variables, and renders ordered sections via `DynamicSectionHostComponent` + `SECTION_COMPONENT_REGISTRY`.
  - 15 standalone section components: `header`, `hero`, `about`, `services`, `features`, `gallery`, `video`, `testimonials`, `statistics`, `team`, `pricing`, `faq`, `contact`, `footer`, `custom`.
  - Existing static service pages remain intact.
- **Admin CMS Dashboard** (`/admin`, protected by `adminAuthGuard` & `cmsAuthInterceptor`):
  - Dashboard (`/admin/dashboard`)
  - Page Management (`/admin/pages`)
  - Visual Page Builder with CDK Drag & Drop, Section Configuration Panel, and Desktop/Tablet/Mobile Live Preview (`/admin/builder/:id`)
  - Section Templates (`/admin/templates`)
  - Media Library (`/admin/media`) & Media Picker modal
  - Menu Management (`/admin/menus`)
  - Global Website Settings (`/admin/settings`)
  - Page Version History, Comparison & Publishing Log (`/admin/pages/:id/versions`)

---

## Setup & Database Migration Commands

### 1. Update SQL Server Database
Default connection string in `CMSBackend/CMS.API/appsettings.json` targets `(localdb)\mssqllocaldb` (`BharatNxtCmsDb`).

```powershell
cd CMSBackend
dotnet ef database update -p CMS.Infrastructure -s CMS.API
```

To add future migrations:
```powershell
dotnet ef migrations add <MigrationName> -p CMS.Infrastructure -s CMS.API -o Persistence/Migrations
```

### 2. Run the .NET 8 Web API
```powershell
cd CMSBackend
dotnet run --project CMS.API
```
- API URL: `http://localhost:5247`
- Swagger UI: `http://localhost:5247/swagger`
- On startup, migrations and `CmsDbSeeder` run automatically, creating:
  - Admin login: `admin` (or `admin@bharatnxtwave.com`) / `Admin@123!`
  - 15 section types & 15 reusable system templates
  - Global settings, Header & Footer menus, and published `home` and `aboutus` pages

### 3. Run the Angular 19 Frontend
```powershell
cd WebsiteBharatnxt
npm install
npm start
```
- Public Website: `http://localhost:4200/`
- CMS Admin Panel: `http://localhost:4200/admin`
- Dev proxy (`proxy.conf.json`) forwards `/api` and `/uploads` to `http://localhost:5247`.

---

## Running Tests

### Backend Tests (.NET 8)
```powershell
cd CMSBackend
dotnet test
```

### Frontend Tests (Angular 19)
```powershell
cd WebsiteBharatnxt
npx ng test --watch=false --browsers=ChromeHeadless --include="src/app/cms/**/*.spec.ts"
```
=======
# CMS
Website BharatNXTWave
>>>>>>> 1d06a66662f2ca762cb2dc628155d3811e184308
