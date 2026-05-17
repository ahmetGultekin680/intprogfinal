-- ============================================================
-- SCHOOL MANAGEMENT SYSTEM — Seed Data
-- Passwords are bcrypt hashes of: Admin123!
-- ============================================================

USE school_db;

-- Supervisor
INSERT INTO users (role, date, value) VALUES (
  'supervisor', NOW(),
  JSON_OBJECT(
    'name',          'Ahmet Yılmaz',
    'email',         'supervisor@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-111-0001',
    'active',        true,
    'avatar',        '/avatars/supervisor.png'
  )
);

-- Teachers
INSERT INTO users (role, date, value) VALUES (
  'teacher', NOW(),
  JSON_OBJECT(
    'name',          'Fatma Kaya',
    'email',         'teacher@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-222-0001',
    'branch',        'Matematik',
    'classes',       JSON_ARRAY('10-A','10-B','11-A'),
    'active',        true,
    'avatar',        '/avatars/teacher.png'
  )
);

INSERT INTO users (role, date, value) VALUES (
  'teacher', NOW(),
  JSON_OBJECT(
    'name',          'Mehmet Demir',
    'email',         'teacher2@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-222-0002',
    'branch',        'Fizik',
    'classes',       JSON_ARRAY('10-A','11-B'),
    'active',        true,
    'avatar',        '/avatars/teacher2.png'
  )
);

-- Students
INSERT INTO users (role, date, value) VALUES (
  'student', NOW(),
  JSON_OBJECT(
    'name',          'Ali Çelik',
    'email',         'student@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-333-0001',
    'class',         '10-A',
    'student_no',    'STU001',
    'parent_ids',    JSON_ARRAY(7),
    'active',        true,
    'avatar',        '/avatars/student.png'
  )
);

INSERT INTO users (role, date, value) VALUES (
  'student', NOW(),
  JSON_OBJECT(
    'name',          'Zeynep Arslan',
    'email',         'student2@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-333-0002',
    'class',         '10-B',
    'student_no',    'STU002',
    'parent_ids',    JSON_ARRAY(8),
    'active',        true,
    'avatar',        '/avatars/student2.png'
  )
);

INSERT INTO users (role, date, value) VALUES (
  'student', NOW(),
  JSON_OBJECT(
    'name',          'Burak Şahin',
    'email',         'student3@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-333-0003',
    'class',         '11-A',
    'student_no',    'STU003',
    'parent_ids',    JSON_ARRAY(7),
    'active',        true,
    'avatar',        '/avatars/student3.png'
  )
);

-- Parents
INSERT INTO users (role, date, value) VALUES (
  'parent', NOW(),
  JSON_OBJECT(
    'name',          'Hasan Çelik',
    'email',         'parent@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-444-0001',
    'children_ids',  JSON_ARRAY(4, 6),
    'active',        true,
    'avatar',        '/avatars/parent.png'
  )
);

INSERT INTO users (role, date, value) VALUES (
  'parent', NOW(),
  JSON_OBJECT(
    'name',          'Selma Arslan',
    'email',         'parent2@school.com',
    'password',      '$2a$10$1WFonkrzNPqFcDv96cTQ5.34PwQ4FM1X1/HxKGeoLE3nuEIDDECZq',
    'phone',         '0555-444-0002',
    'children_ids',  JSON_ARRAY(5),
    'active',        true,
    'avatar',        '/avatars/parent2.png'
  )
);

-- Default permissions (file upload allowed roles)
INSERT INTO permissions (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'name',          'file_upload',
    'allowed_roles', JSON_ARRAY('supervisor','teacher','student','parent'),
    'max_size_mb',   10,
    'allowed_types', JSON_ARRAY('pdf','doc','docx','txt','jpg','png','xlsx')
  )
);

-- Sample Announcements
INSERT INTO announcements (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'title',         'Hoş Geldiniz',
    'content',       'Okul Yönetim Sistemine hoş geldiniz! Tüm bilgilerinize buradan ulaşabilirsiniz.',
    'author_id',     1,
    'target_roles',  JSON_ARRAY('student','teacher','parent'),
    'pinned',        true
  )
);

INSERT INTO announcements (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'title',         '2025-2026 Yıl Sonu Töreni',
    'content',       'Yıl sonu töreni 15 Haziran 2026 tarihinde saat 10:00\'da okul bahçesinde yapılacaktır.',
    'author_id',     1,
    'target_roles',  JSON_ARRAY('student','teacher','parent'),
    'pinned',        false
  )
);

-- Sample Assignment
INSERT INTO assignments (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'title',         'Türev ve İntegral Çalışma Kağıdı',
    'description',   'Sayfa 45-60 arasındaki soruları çözünüz.',
    'teacher_id',    2,
    'class',         '10-A',
    'due_date',      '2026-06-01',
    'subject',       'Matematik',
    'status',        'active'
  )
);

-- Sample Grade
INSERT INTO grades (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'student_id',    4,
    'teacher_id',    2,
    'subject',       'Matematik',
    'exam_type',     'Yazılı 1',
    'score',         85,
    'max_score',     100,
    'date',          '2026-04-10',
    'notes',         'Başarılı'
  )
);

-- Sample Attendance
INSERT INTO attendance (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'student_id',    4,
    'teacher_id',    2,
    'class',         '10-A',
    'subject',       'Matematik',
    'att_date',      '2026-05-17',
    'status',        'present'
  )
);

-- Sample Schedule
INSERT INTO schedules (date, value) VALUES (
  NOW(),
  JSON_OBJECT(
    'class',         '10-A',
    'teacher_id',    2,
    'subject',       'Matematik',
    'day',           'Pazartesi',
    'start_time',    '09:00',
    'end_time',      '09:45',
    'room',          'A-101'
  )
);
