import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import authRoutes from './routes/auth.js';
import paymentsRoutes from './routes/payments.js';
import modulesRoutes from './routes/modules.js';
import attestationRoutes from './routes/attestation.js';
import placementRoutes from './routes/placement.js';

// --- Module endpoints (HOD, module-scoped) ---
import examScreeningRoutes from './routes/exam_screening.js';
import waecMonitoringRoutes from './routes/waec_monitoring.js';
import necoMonitoringRoutes from './routes/neco_monitoring.js';
import schoolInfraRoutes from './routes/school_infra.js';
import publicationRoutes from './routes/publication.js';
import academicResourcesRoutes from './routes/academic_resources.js';
import storeRoutes from './routes/store.js';
import bookFairRoutes from './routes/book_fair.js';
import qualityRoutes from './routes/quality.js';
import beceDocumentationRoutes from './routes/bece_doc.js';
import beceMonitoringRoutes from './routes/bece_monitoring.js';
import beceReportRoutes from './routes/bece_report.js';
import teacherInfoRoutes from './routes/teacher_info.js';
import studentInfoRoutes from './routes/student_info.js';
import beceExamMonitoringRoutes from './routes/bece_exam_monitoring.js';

// --- School-side helpers ---
import schoolTeacherInfoRoutes from './routes/school_teacher_info.js';
import schoolStudentInfoRoutes from './routes/school_student_info.js';

import { authenticate, requireRole } from './middleware/auth.js';
import { requirePaymentFor } from './middleware/requirePayment.js';

const app = express();

app.set('baseUrl', config.baseUrl);

app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 }));

app.get('/', (_req, res) => res.json({ name: 'RivQEMS API', status: 'ok' }));

// Public routes
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/meta', modulesRoutes);

// Protected routes
// HOD (module-scoped) protected endpoints example placeholder
app.get('/api/hod/ping', authenticate, requireRole('HOD'), (_req, res) => res.json({ ok: true }));

// School protected + payment-gated routes
app.use('/api/school/attestation', authenticate, requireRole('SCHOOL'), requirePaymentFor('ATTESTATION'), attestationRoutes);
app.use('/api/school/placement', authenticate, requireRole('SCHOOL'), requirePaymentFor('PLACEMENT'), placementRoutes);


// HOD module-mounted (requireRole('HOD') + requireModuleScope inside routes)
app.use('/api/hod/exam-screening', examScreeningRoutes);
app.use('/api/hod/waec-exam-monitoring', waecMonitoringRoutes);
app.use('/api/hod/neco-exam-monitoring', necoMonitoringRoutes);
app.use('/api/hod/school-infrastructure-analysis', schoolInfraRoutes);
app.use('/api/hod/publication', publicationRoutes);
app.use('/api/hod/academic-resources', academicResourcesRoutes);
app.use('/api/hod/store', storeRoutes);
app.use('/api/hod/book-fair', bookFairRoutes);
app.use('/api/hod/quality', qualityRoutes);
app.use('/api/hod/bece-documentation', beceDocumentationRoutes);
app.use('/api/hod/bece-monitoring', beceMonitoringRoutes);
app.use('/api/hod/bece-report', beceReportRoutes);
app.use('/api/hod/teacher-info', teacherInfoRoutes);
app.use('/api/hod/student-info', studentInfoRoutes);
app.use('/api/hod/bece-exam-monitoring', beceExamMonitoringRoutes);

// School uploads (no payment gate unless specified)
app.use('/api/school/teacher-info', authenticate, requireRole('SCHOOL'), schoolTeacherInfoRoutes);
app.use('/api/school/student-info', authenticate, requireRole('SCHOOL'), schoolStudentInfoRoutes);


app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error', error: err.message });
});

export default app;