# Deferred Backend & Integration Tasks

All backend packages (`apps/api`, `apps/worker`, `packages/core`, Mongoose models, auth, crypto, jobs, payments, storage, media) have been preserved untouched. Only frontend boundary configuration (`NEXT_PUBLIC_DEMO_MODE=true`) was added in `apps/web`.

---

## 1. Backend Services Pending Deployment & Wiring

1. **MongoDB Atlas / Replica Set:**
   - Provision production MongoDB cluster and configure `MONGODB_URI`.
   - Run migrations (`npm run db:migrate`) and content seed (`npm run db:seed`).
2. **Express API (`apps/api`):**
   - Deploy Node/Express server (`npm run build -w @hrri/api`, `npm run start -w @hrri/api`).
   - Expose public endpoints (`/api/public/catalogue`, `/api/public/search`, `/api/public/batches`, `/api/public/certificates/verify/:code`, `/api/public/redirects`), enquiry endpoint (`POST /api/enquiries`), auth (`/api/auth/*`), payments (`/api/payments/*`), and role-protected portal/admin routes.
   - Configure `API_URL`, `CORS_ORIGINS`, `SESSION_SECRET`, and `REVALIDATE_SECRET`.
3. **Background Worker (`apps/worker`):**
   - Deploy persistent worker process for durable EmailJS delivery retries and scheduled tasks.
4. **Object Storage & CDN:**
   - Configure S3-compatible bucket (`STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `CDN_BASE_URL`).

---

## 2. Required Future Credentials & Management Approvals

### Future API Credentials
- **MongoDB:** `MONGODB_URI`
- **Sessions & Revalidation:** `SESSION_SECRET`, `REVALIDATE_SECRET`
- **EmailJS:** `EMAIL_PROVIDER=emailjs`, `EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_TEMPLATE_STAFF`, `EMAILJS_TEMPLATE_STUDENT`, `EMAIL_ADMIN_RECIPIENTS`
- **Payments (Razorpay):** `PAYMENT_PROVIDER=razorpay`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- **Analytics / SEO:** `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GSC_VERIFICATION`

### Management Content & Legal Approvals Needed Before Public Indexing
- Confirmed training fees, batch schedules, and durations for programmes currently marked *"Request fee details"*.
- Legal review sign-off for `/privacy-policy`, `/terms`, `/refund-policy`, `/cancellation-policy`, and `/grievance` (`reviewed: true`).
- Verification sign-off for any draft programmes (`9` proposed records) and historical awards/media approvals.
