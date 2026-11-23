-- ============================================================
-- LMS YPIPPI
-- PostgreSQL / Supabase
-- ============================================================
-- IMPORTANT:
-- Script ini TIDAK mengubah tabel existing:
--
-- students
-- cbt_exams
-- cbt_sessions
-- cbt_participants
-- cbt_questions
-- cbt_answers
--
-- Hanya membuat tabel tambahan untuk melengkapi LMS.
-- ============================================================


-- ============================================================
-- 0. EXTENSION
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ============================================================
-- 1. ROLES
-- ============================================================

CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 2. PERMISSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    module VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 3. ROLE PERMISSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    role_id UUID NOT NULL
        REFERENCES roles(id)
        ON DELETE CASCADE,

    permission_id UUID NOT NULL
        REFERENCES permissions(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(role_id, permission_id)
);


-- ============================================================
-- 4. APPLICATION USERS
-- ============================================================
-- Tidak mengubah students.
-- Bisa dihubungkan dengan Supabase auth.users.

CREATE TABLE IF NOT EXISTS app_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    auth_user_id UUID UNIQUE,

    role_id UUID
        REFERENCES roles(id)
        ON DELETE SET NULL,

    username VARCHAR(100) UNIQUE,
    email VARCHAR(255),
    full_name VARCHAR(255),
    phone VARCHAR(30),
    avatar_url TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'inactive',
            'suspended',
            'pending'
        )),

    last_login_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 5. STUDENT ACCOUNTS
-- ============================================================
-- Penghubung user login dengan tabel students lama.
-- Tidak mengubah students.

CREATE TABLE IF NOT EXISTS student_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL UNIQUE
        REFERENCES students(id)
        ON DELETE CASCADE,

    app_user_id UUID NOT NULL UNIQUE
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 6. TEACHERS
-- ============================================================

CREATE TABLE IF NOT EXISTS teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID UNIQUE
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    nip VARCHAR(50) UNIQUE,
    nuptk VARCHAR(50) UNIQUE,

    full_name VARCHAR(255) NOT NULL,

    gender VARCHAR(20)
        CHECK (gender IN ('L', 'P')),

    birth_place VARCHAR(100),
    birth_date DATE,

    phone VARCHAR(30),
    email VARCHAR(255),

    specialization VARCHAR(255),
    education VARCHAR(100),

    photo_url TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'inactive',
            'retired'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 7. SCHOOL PROFILE
-- ============================================================

CREATE TABLE IF NOT EXISTS school_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    school_name VARCHAR(255) NOT NULL,
    school_code VARCHAR(50),
    npsn VARCHAR(50),

    address TEXT,
    village VARCHAR(100),
    district VARCHAR(100),
    city VARCHAR(100),
    province VARCHAR(100),
    postal_code VARCHAR(20),

    phone VARCHAR(30),
    email VARCHAR(255),
    website TEXT,

    logo_url TEXT,

    principal_name VARCHAR(255),
    principal_nip VARCHAR(50),

    description TEXT,

    academic_year_default VARCHAR(20),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 8. ACADEMIC YEARS
-- ============================================================

CREATE TABLE IF NOT EXISTS academic_years (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(20) NOT NULL UNIQUE,

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (end_date >= start_date)
);


-- ============================================================
-- 9. SEMESTERS
-- ============================================================

CREATE TABLE IF NOT EXISTS semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    academic_year_id UUID NOT NULL
        REFERENCES academic_years(id)
        ON DELETE CASCADE,

    name VARCHAR(20) NOT NULL
        CHECK (name IN ('Ganjil', 'Genap')),

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(academic_year_id, name)
);


-- ============================================================
-- 10. DEPARTMENTS / JURUSAN
-- ============================================================

CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    code VARCHAR(30) NOT NULL UNIQUE,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 11. ROOMS
-- ============================================================

CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,
    building VARCHAR(100),
    floor VARCHAR(30),

    room_type VARCHAR(50),

    capacity INT
        CHECK (capacity IS NULL OR capacity > 0),

    description TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 12. CLASSES
-- ============================================================

CREATE TABLE IF NOT EXISTS classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    department_id UUID
        REFERENCES departments(id)
        ON DELETE SET NULL,

    academic_year_id UUID
        REFERENCES academic_years(id)
        ON DELETE SET NULL,

    name VARCHAR(100) NOT NULL,
    grade VARCHAR(20),

    room_id UUID
        REFERENCES rooms(id)
        ON DELETE SET NULL,

    homeroom_teacher_id UUID
        REFERENCES teachers(id)
        ON DELETE SET NULL,

    description TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 13. CLASS STUDENTS
-- ============================================================
-- Menghubungkan siswa existing dengan kelas baru.

CREATE TABLE IF NOT EXISTS class_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL
        REFERENCES classes(id)
        ON DELETE CASCADE,

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    academic_year_id UUID
        REFERENCES academic_years(id)
        ON DELETE SET NULL,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'inactive',
            'transferred',
            'graduated'
        )),

    UNIQUE(class_id, student_id, academic_year_id)
);


-- ============================================================
-- 14. SUBJECTS / MATA PELAJARAN
-- ============================================================

CREATE TABLE IF NOT EXISTS subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,

    category VARCHAR(100),

    description TEXT,

    minimum_score NUMERIC(5,2) DEFAULT 75
        CHECK (minimum_score >= 0),

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 15. CLASS SUBJECTS
-- ============================================================

CREATE TABLE IF NOT EXISTS class_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL
        REFERENCES classes(id)
        ON DELETE CASCADE,

    subject_id UUID NOT NULL
        REFERENCES subjects(id)
        ON DELETE CASCADE,

    teacher_id UUID
        REFERENCES teachers(id)
        ON DELETE SET NULL,

    semester_id UUID
        REFERENCES semesters(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(class_id, subject_id, semester_id)
);


-- ============================================================
-- 16. SCHEDULES / JADWAL
-- ============================================================

CREATE TABLE IF NOT EXISTS schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL
        REFERENCES classes(id)
        ON DELETE CASCADE,

    subject_id UUID NOT NULL
        REFERENCES subjects(id)
        ON DELETE CASCADE,

    teacher_id UUID
        REFERENCES teachers(id)
        ON DELETE SET NULL,

    room_id UUID
        REFERENCES rooms(id)
        ON DELETE SET NULL,

    semester_id UUID
        REFERENCES semesters(id)
        ON DELETE CASCADE,

    day_of_week INT
        CHECK (day_of_week BETWEEN 1 AND 7),

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (end_time > start_time)
);


-- ============================================================
-- 17. COURSES
-- ============================================================

CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_subject_id UUID
        REFERENCES class_subjects(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    thumbnail_url TEXT,

    start_date DATE,
    end_date DATE,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'published',
            'archived'
        )),

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        end_date IS NULL
        OR start_date IS NULL
        OR end_date >= start_date
    )
);


-- ============================================================
-- 18. COURSE ENROLLMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS course_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES courses(id)
        ON DELETE CASCADE,

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'completed',
            'dropped',
            'suspended'
        )),

    final_score NUMERIC(5,2),

    UNIQUE(course_id, student_id)
);


-- ============================================================
-- 19. COURSE MODULES
-- ============================================================

CREATE TABLE IF NOT EXISTS course_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES courses(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    order_number INT NOT NULL DEFAULT 1,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(course_id, order_number)
);


-- ============================================================
-- 20. LEARNING MATERIALS
-- ============================================================

CREATE TABLE IF NOT EXISTS learning_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    module_id UUID NOT NULL
        REFERENCES course_modules(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    content TEXT,

    material_type VARCHAR(50) NOT NULL DEFAULT 'text'
        CHECK (material_type IN (
            'text',
            'pdf',
            'video',
            'presentation',
            'document',
            'link',
            'embed',
            'image',
            'audio'
        )),

    file_url TEXT,
    video_url TEXT,

    duration_minutes INT,

    order_number INT NOT NULL DEFAULT 1,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 21. STUDENT MATERIAL PROGRESS
-- ============================================================

CREATE TABLE IF NOT EXISTS student_material_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    material_id UUID NOT NULL
        REFERENCES learning_materials(id)
        ON DELETE CASCADE,

    progress_percentage INT NOT NULL DEFAULT 0
        CHECK (progress_percentage BETWEEN 0 AND 100),

    is_completed BOOLEAN NOT NULL DEFAULT FALSE,

    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    last_accessed_at TIMESTAMPTZ,

    UNIQUE(student_id, material_id)
);


-- ============================================================
-- 22. ASSIGNMENTS / TUGAS
-- ============================================================

CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID
        REFERENCES courses(id)
        ON DELETE CASCADE,

    module_id UUID
        REFERENCES course_modules(id)
        ON DELETE SET NULL,

    title VARCHAR(255) NOT NULL,

    description TEXT,
    instructions TEXT,

    start_at TIMESTAMPTZ,
    due_at TIMESTAMPTZ,

    max_score NUMERIC(6,2) NOT NULL DEFAULT 100,

    allow_late_submission BOOLEAN NOT NULL DEFAULT FALSE,

    late_penalty NUMERIC(5,2) DEFAULT 0,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'published',
            'closed',
            'archived'
        )),

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        due_at IS NULL
        OR start_at IS NULL
        OR due_at >= start_at
    )
);


-- ============================================================
-- 23. ASSIGNMENT QUESTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS assignment_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assignment_id UUID NOT NULL
        REFERENCES assignments(id)
        ON DELETE CASCADE,

    question_text TEXT NOT NULL,

    question_type VARCHAR(50) NOT NULL DEFAULT 'essay'
        CHECK (question_type IN (
            'multiple_choice',
            'multiple_answer',
            'true_false',
            'short_answer',
            'essay',
            'file_upload'
        )),

    options JSONB,

    points NUMERIC(6,2) NOT NULL DEFAULT 1,

    order_number INT NOT NULL DEFAULT 1,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(assignment_id, order_number)
);


-- ============================================================
-- 24. ASSIGNMENT SUBMISSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assignment_id UUID NOT NULL
        REFERENCES assignments(id)
        ON DELETE CASCADE,

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    answer_text TEXT,

    file_url TEXT,

    submitted_at TIMESTAMPTZ,

    score NUMERIC(6,2),

    feedback TEXT,

    graded_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    graded_at TIMESTAMPTZ,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'submitted',
            'late',
            'graded',
            'returned'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(assignment_id, student_id)
);


-- ============================================================
-- 25. ASSIGNMENT ANSWERS
-- ============================================================

CREATE TABLE IF NOT EXISTS assignment_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    submission_id UUID NOT NULL
        REFERENCES assignment_submissions(id)
        ON DELETE CASCADE,

    question_id UUID NOT NULL
        REFERENCES assignment_questions(id)
        ON DELETE CASCADE,

    answer_text TEXT,

    selected_option VARCHAR(255),

    file_url TEXT,

    is_correct BOOLEAN,

    score NUMERIC(6,2),

    feedback TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(submission_id, question_id)
);


-- ============================================================
-- 26. GRADE COMPONENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS grade_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES courses(id)
        ON DELETE CASCADE,

    name VARCHAR(100) NOT NULL,

    type VARCHAR(50) NOT NULL
        CHECK (type IN (
            'assignment',
            'quiz',
            'cbt',
            'uts',
            'uas',
            'practice',
            'project',
            'attendance',
            'other'
        )),

    weight NUMERIC(5,2) NOT NULL DEFAULT 0,

    max_score NUMERIC(6,2) NOT NULL DEFAULT 100,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (weight >= 0 AND weight <= 100)
);


-- ============================================================
-- 27. GRADES
-- ============================================================

CREATE TABLE IF NOT EXISTS grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    course_id UUID NOT NULL
        REFERENCES courses(id)
        ON DELETE CASCADE,

    component_id UUID
        REFERENCES grade_components(id)
        ON DELETE SET NULL,

    reference_id UUID,

    score NUMERIC(6,2) NOT NULL
        CHECK (score >= 0),

    teacher_note TEXT,

    graded_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    graded_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 28. REPORT CARDS
-- ============================================================

CREATE TABLE IF NOT EXISTS report_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    semester_id UUID NOT NULL
        REFERENCES semesters(id)
        ON DELETE CASCADE,

    academic_year_id UUID NOT NULL
        REFERENCES academic_years(id)
        ON DELETE CASCADE,

    final_score NUMERIC(6,2),

    notes TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'review',
            'published'
        )),

    published_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(student_id, semester_id)
);


-- ============================================================
-- 29. REPORT CARD DETAILS
-- ============================================================

CREATE TABLE IF NOT EXISTS report_card_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    report_card_id UUID NOT NULL
        REFERENCES report_cards(id)
        ON DELETE CASCADE,

    subject_id UUID NOT NULL
        REFERENCES subjects(id)
        ON DELETE CASCADE,

    knowledge_score NUMERIC(6,2),
    skill_score NUMERIC(6,2),
    final_score NUMERIC(6,2),

    teacher_note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(report_card_id, subject_id)
);


-- ============================================================
-- 30. ATTENDANCE SESSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS attendance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID
        REFERENCES courses(id)
        ON DELETE CASCADE,

    class_id UUID
        REFERENCES classes(id)
        ON DELETE CASCADE,

    date DATE NOT NULL,

    start_time TIME,
    end_time TIME,

    attendance_type VARCHAR(50) NOT NULL DEFAULT 'manual'
        CHECK (attendance_type IN (
            'manual',
            'qr',
            'online',
            'automatic'
        )),

    qr_code VARCHAR(255) UNIQUE,

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 31. ATTENDANCE RECORDS
-- ============================================================

CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    session_id UUID NOT NULL
        REFERENCES attendance_sessions(id)
        ON DELETE CASCADE,

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    status VARCHAR(30) NOT NULL
        CHECK (status IN (
            'present',
            'late',
            'absent',
            'sick',
            'permission'
        )),

    check_in_at TIMESTAMPTZ,
    check_out_at TIMESTAMPTZ,

    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),

    note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(session_id, student_id)
);


-- ============================================================
-- 32. ANNOUNCEMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,

    target_type VARCHAR(50) NOT NULL DEFAULT 'all'
        CHECK (target_type IN (
            'all',
            'student',
            'teacher',
            'class',
            'course',
            'department'
        )),

    target_id UUID,

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    published_at TIMESTAMPTZ,
    expired_at TIMESTAMPTZ,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'published',
            'expired'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 33. NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,

    type VARCHAR(50),

    reference_type VARCHAR(100),
    reference_id UUID,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    read_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 34. DISCUSSION FORUMS
-- ============================================================

CREATE TABLE IF NOT EXISTS discussion_forums (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES courses(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'locked',
            'archived'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 35. DISCUSSION TOPICS
-- ============================================================

CREATE TABLE IF NOT EXISTS discussion_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    forum_id UUID NOT NULL
        REFERENCES discussion_forums(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    content TEXT NOT NULL,

    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 36. DISCUSSION REPLIES
-- ============================================================

CREATE TABLE IF NOT EXISTS discussion_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    topic_id UUID NOT NULL
        REFERENCES discussion_topics(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 37. FILES
-- ============================================================

CREATE TABLE IF NOT EXISTS files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    uploaded_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),

    file_path TEXT,
    file_url TEXT,

    mime_type VARCHAR(150),

    file_size BIGINT,

    entity_type VARCHAR(100),
    entity_id UUID,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);


-- ============================================================
-- 38. CERTIFICATES
-- ============================================================

CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    course_id UUID
        REFERENCES courses(id)
        ON DELETE SET NULL,

    certificate_number VARCHAR(100) NOT NULL UNIQUE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    certificate_url TEXT,

    verification_code VARCHAR(100) NOT NULL UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 39. USER SESSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    refresh_token TEXT,

    ip_address INET,

    user_agent TEXT,

    device_name VARCHAR(255),

    expires_at TIMESTAMPTZ,

    revoked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 40. AUDIT LOGS
-- ============================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    action VARCHAR(100) NOT NULL,

    module VARCHAR(100),

    entity_type VARCHAR(100),

    entity_id UUID,

    old_data JSONB,

    new_data JSONB,

    ip_address INET,

    user_agent TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 41. SYSTEM SETTINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    setting_key VARCHAR(150) NOT NULL UNIQUE,

    setting_value TEXT,

    setting_type VARCHAR(50) DEFAULT 'string'
        CHECK (setting_type IN (
            'string',
            'number',
            'boolean',
            'json'
        )),

    description TEXT,

    is_public BOOLEAN NOT NULL DEFAULT FALSE,

    updated_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 42. LMS ACTIVITY LOG
-- ============================================================

CREATE TABLE IF NOT EXISTS lms_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    activity_type VARCHAR(100) NOT NULL,

    entity_type VARCHAR(100),

    entity_id UUID,

    description TEXT,

    metadata JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 43. CBT QUESTION BANK
-- ============================================================
-- Tabel baru.
-- CBT questions lama tetap tidak diubah.

CREATE TABLE IF NOT EXISTS cbt_question_banks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    subject_id UUID
        REFERENCES subjects(id)
        ON DELETE SET NULL,

    teacher_id UUID
        REFERENCES teachers(id)
        ON DELETE SET NULL,

    name VARCHAR(255) NOT NULL,

    description TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN (
            'active',
            'inactive',
            'archived'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 44. CBT QUESTION CATEGORIES
-- ============================================================

CREATE TABLE IF NOT EXISTS cbt_question_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    question_bank_id UUID
        REFERENCES cbt_question_banks(id)
        ON DELETE CASCADE,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 45. CBT QUESTION BANK ITEMS
-- ============================================================
-- Menghubungkan question bank baru dengan CBT questions lama.

CREATE TABLE IF NOT EXISTS cbt_question_bank_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    question_bank_id UUID NOT NULL
        REFERENCES cbt_question_banks(id)
        ON DELETE CASCADE,

    question_id UUID NOT NULL
        REFERENCES cbt_questions(id)
        ON DELETE CASCADE,

    category_id UUID
        REFERENCES cbt_question_categories(id)
        ON DELETE SET NULL,

    difficulty VARCHAR(30)
        CHECK (difficulty IN (
            'easy',
            'medium',
            'hard'
        )),

    tags JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(question_bank_id, question_id)
);


-- ============================================================
-- 46. CBT EXAM QUESTIONS
-- ============================================================
-- Menghubungkan ujian lama dengan soal lama
-- tanpa mengubah cbt_exams atau cbt_questions.

CREATE TABLE IF NOT EXISTS cbt_exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    exam_id UUID NOT NULL
        REFERENCES cbt_exams(id)
        ON DELETE CASCADE,

    question_id UUID NOT NULL
        REFERENCES cbt_questions(id)
        ON DELETE CASCADE,

    question_number INT NOT NULL,

    points NUMERIC(6,2) NOT NULL DEFAULT 1,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(exam_id, question_id),
    UNIQUE(exam_id, question_number)
);


-- ============================================================
-- 47. CBT RESULTS
-- ============================================================
-- Menghubungkan hasil dengan participant CBT lama.

CREATE TABLE IF NOT EXISTS cbt_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    participant_id UUID NOT NULL UNIQUE
        REFERENCES cbt_participants(id)
        ON DELETE CASCADE,

    total_questions INT NOT NULL DEFAULT 0,

    correct_answers INT NOT NULL DEFAULT 0,

    wrong_answers INT NOT NULL DEFAULT 0,

    unanswered INT NOT NULL DEFAULT 0,

    score NUMERIC(6,2),

    grade VARCHAR(10),

    passed BOOLEAN,

    started_at TIMESTAMPTZ,

    finished_at TIMESTAMPTZ,

    calculated_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 48. QUIZZES
-- ============================================================

CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID
        REFERENCES courses(id)
        ON DELETE CASCADE,

    module_id UUID
        REFERENCES course_modules(id)
        ON DELETE SET NULL,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    time_limit_minutes INT,

    attempts_allowed INT NOT NULL DEFAULT 1,

    passing_score NUMERIC(6,2) DEFAULT 75,

    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,

    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'published',
            'closed'
        )),

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 49. QUIZ QUESTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    quiz_id UUID NOT NULL
        REFERENCES quizzes(id)
        ON DELETE CASCADE,

    question_text TEXT NOT NULL,

    question_type VARCHAR(50) NOT NULL DEFAULT 'multiple_choice'
        CHECK (question_type IN (
            'multiple_choice',
            'multiple_answer',
            'true_false',
            'short_answer',
            'essay'
        )),

    options JSONB,

    correct_answer VARCHAR(255),

    points NUMERIC(6,2) NOT NULL DEFAULT 1,

    order_number INT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(quiz_id, order_number)
);


-- ============================================================
-- 50. QUIZ ATTEMPTS
-- ============================================================

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    quiz_id UUID NOT NULL
        REFERENCES quizzes(id)
        ON DELETE CASCADE,

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    attempt_number INT NOT NULL DEFAULT 1,

    started_at TIMESTAMPTZ,

    finished_at TIMESTAMPTZ,

    score NUMERIC(6,2),

    correct_answers INT DEFAULT 0,

    wrong_answers INT DEFAULT 0,

    unanswered INT DEFAULT 0,

    status VARCHAR(30) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN (
            'in_progress',
            'completed',
            'expired'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(quiz_id, student_id, attempt_number)
);


-- ============================================================
-- 51. QUIZ ANSWERS
-- ============================================================

CREATE TABLE IF NOT EXISTS quiz_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    attempt_id UUID NOT NULL
        REFERENCES quiz_attempts(id)
        ON DELETE CASCADE,

    question_id UUID NOT NULL
        REFERENCES quiz_questions(id)
        ON DELETE CASCADE,

    selected_answer TEXT,

    is_correct BOOLEAN,

    score NUMERIC(6,2),

    answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(attempt_id, question_id)
);


-- ============================================================
-- 52. CALENDAR EVENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(255) NOT NULL,

    description TEXT,

    event_type VARCHAR(50) NOT NULL DEFAULT 'other'
        CHECK (event_type IN (
            'academic',
            'exam',
            'assignment',
            'holiday',
            'meeting',
            'event',
            'other'
        )),

    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ,

    location VARCHAR(255),

    target_type VARCHAR(50) DEFAULT 'all',

    target_id UUID,

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        end_at IS NULL
        OR end_at >= start_at
    )
);


-- ============================================================
-- 53. STUDENT NOTES
-- ============================================================

CREATE TABLE IF NOT EXISTS student_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    course_id UUID
        REFERENCES courses(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    content TEXT,

    is_private BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 54. BOOKMARKS
-- ============================================================

CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    entity_type VARCHAR(100) NOT NULL,

    entity_id UUID NOT NULL,

    title VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(app_user_id, entity_type, entity_id)
);


-- ============================================================
-- 55. USER PREFERENCES
-- ============================================================

CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID NOT NULL UNIQUE
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    language VARCHAR(20) DEFAULT 'id',

    theme VARCHAR(20) DEFAULT 'system'
        CHECK (theme IN (
            'light',
            'dark',
            'system'
        )),

    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    push_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 56. PARENT / GUARDIAN
-- ============================================================

CREATE TABLE IF NOT EXISTS guardians (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    app_user_id UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    full_name VARCHAR(255) NOT NULL,

    relation VARCHAR(50),

    phone VARCHAR(30),

    email VARCHAR(255),

    address TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 57. STUDENT GUARDIANS
-- ============================================================

CREATE TABLE IF NOT EXISTS student_guardians (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES students(id)
        ON DELETE CASCADE,

    guardian_id UUID NOT NULL
        REFERENCES guardians(id)
        ON DELETE CASCADE,

    is_primary BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(student_id, guardian_id)
);


-- ============================================================
-- 58. MESSAGE THREADS
-- ============================================================

CREATE TABLE IF NOT EXISTS message_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    subject VARCHAR(255),

    created_by UUID
        REFERENCES app_users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 59. MESSAGE PARTICIPANTS
-- ============================================================

CREATE TABLE IF NOT EXISTS message_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    thread_id UUID NOT NULL
        REFERENCES message_threads(id)
        ON DELETE CASCADE,

    app_user_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(thread_id, app_user_id)
);


-- ============================================================
-- 60. MESSAGES
-- ============================================================

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    thread_id UUID NOT NULL
        REFERENCES message_threads(id)
        ON DELETE CASCADE,

    sender_id UUID NOT NULL
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    message TEXT NOT NULL,

    attachment_url TEXT,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- INDEXES - TABLE BARU
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_app_users_role
    ON app_users(role_id);

CREATE INDEX IF NOT EXISTS idx_students_accounts_student
    ON student_accounts(student_id);

CREATE INDEX IF NOT EXISTS idx_students_accounts_user
    ON student_accounts(app_user_id);

CREATE INDEX IF NOT EXISTS idx_classes_department
    ON classes(department_id);

CREATE INDEX IF NOT EXISTS idx_classes_academic_year
    ON classes(academic_year_id);

CREATE INDEX IF NOT EXISTS idx_class_students_student
    ON class_students(student_id);

CREATE INDEX IF NOT EXISTS idx_class_students_class
    ON class_students(class_id);

CREATE INDEX IF NOT EXISTS idx_class_subjects_class
    ON class_subjects(class_id);

CREATE INDEX IF NOT EXISTS idx_class_subjects_subject
    ON class_subjects(subject_id);

CREATE INDEX IF NOT EXISTS idx_class_subjects_teacher
    ON class_subjects(teacher_id);

CREATE INDEX IF NOT EXISTS idx_courses_class_subject
    ON courses(class_subject_id);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_student
    ON course_enrollments(student_id);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_course
    ON course_enrollments(course_id);

CREATE INDEX IF NOT EXISTS idx_course_modules_course
    ON course_modules(course_id);

CREATE INDEX IF NOT EXISTS idx_materials_module
    ON learning_materials(module_id);

CREATE INDEX IF NOT EXISTS idx_material_progress_student
    ON student_material_progress(student_id);

CREATE INDEX IF NOT EXISTS idx_material_progress_material
    ON student_material_progress(material_id);

CREATE INDEX IF NOT EXISTS idx_assignments_course
    ON assignments(course_id);

CREATE INDEX IF NOT EXISTS idx_assignment_submissions_student
    ON assignment_submissions(student_id);

CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment
    ON assignment_submissions(assignment_id);

CREATE INDEX IF NOT EXISTS idx_grades_student
    ON grades(student_id);

CREATE INDEX IF NOT EXISTS idx_grades_course
    ON grades(course_id);

CREATE INDEX IF NOT EXISTS idx_attendance_records_student
    ON attendance_records(student_id);

CREATE INDEX IF NOT EXISTS idx_attendance_records_session
    ON attendance_records(session_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user
    ON notifications(app_user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_unread
    ON notifications(app_user_id, is_read);

CREATE INDEX IF NOT EXISTS idx_discussion_topics_forum
    ON discussion_topics(forum_id);

CREATE INDEX IF NOT EXISTS idx_discussion_replies_topic
    ON discussion_replies(topic_id);

CREATE INDEX IF NOT EXISTS idx_files_entity
    ON files(entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user
    ON audit_logs(app_user_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
    ON audit_logs(entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user
    ON lms_activity_logs(app_user_id);

CREATE INDEX IF NOT EXISTS idx_cbt_bank_items_bank
    ON cbt_question_bank_items(question_bank_id);

CREATE INDEX IF NOT EXISTS idx_cbt_bank_items_question
    ON cbt_question_bank_items(question_id);

CREATE INDEX IF NOT EXISTS idx_cbt_exam_questions_exam
    ON cbt_exam_questions(exam_id);

CREATE INDEX IF NOT EXISTS idx_cbt_exam_questions_question
    ON cbt_exam_questions(question_id);

CREATE INDEX IF NOT EXISTS idx_cbt_results_participant
    ON cbt_results(participant_id);

CREATE INDEX IF NOT EXISTS idx_quizzes_course
    ON quizzes(course_id);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student
    ON quiz_attempts(student_id);

CREATE INDEX IF NOT EXISTS idx_quiz_answers_attempt
    ON quiz_answers(attempt_id);

CREATE INDEX IF NOT EXISTS idx_messages_thread
    ON messages(thread_id);


-- ============================================================
-- DEFAULT ROLES
-- ============================================================

INSERT INTO roles (name, description)
VALUES
    ('SUPER_ADMIN', 'Administrator utama sistem LMS'),
    ('ADMIN', 'Administrator sekolah'),
    ('TEACHER', 'Guru / pengajar'),
    ('STUDENT', 'Peserta didik'),
    ('STAFF', 'Tenaga kependidikan'),
    ('HEADMASTER', 'Kepala sekolah'),
    ('PARENT', 'Orang tua / wali siswa')
ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- DEFAULT PERMISSIONS
-- ============================================================

INSERT INTO permissions (name, module, description)
VALUES

-- Dashboard
('dashboard.view', 'dashboard', 'Melihat dashboard'),

-- Student
('student.view', 'student', 'Melihat siswa'),
('student.create', 'student', 'Menambah siswa'),
('student.update', 'student', 'Mengubah siswa'),
('student.delete', 'student', 'Menghapus siswa'),

-- Teacher
('teacher.view', 'teacher', 'Melihat guru'),
('teacher.create', 'teacher', 'Menambah guru'),
('teacher.update', 'teacher', 'Mengubah guru'),
('teacher.delete', 'teacher', 'Menghapus guru'),

-- Class
('class.view', 'class', 'Melihat kelas'),
('class.create', 'class', 'Membuat kelas'),
('class.update', 'class', 'Mengubah kelas'),
('class.delete', 'class', 'Menghapus kelas'),

-- Subject
('subject.view', 'subject', 'Melihat mata pelajaran'),
('subject.create', 'subject', 'Membuat mata pelajaran'),
('subject.update', 'subject', 'Mengubah mata pelajaran'),

-- Course
('course.view', 'course', 'Melihat course'),
('course.create', 'course', 'Membuat course'),
('course.update', 'course', 'Mengubah course'),
('course.delete', 'course', 'Menghapus course'),

-- Material
('material.view', 'material', 'Melihat materi'),
('material.create', 'material', 'Membuat materi'),
('material.update', 'material', 'Mengubah materi'),
('material.delete', 'material', 'Menghapus materi'),

-- Assignment
('assignment.view', 'assignment', 'Melihat tugas'),
('assignment.create', 'assignment', 'Membuat tugas'),
('assignment.update', 'assignment', 'Mengubah tugas'),
('assignment.grade', 'assignment', 'Menilai tugas'),

-- CBT
('cbt.view', 'cbt', 'Melihat CBT'),
('cbt.create', 'cbt', 'Membuat ujian CBT'),
('cbt.update', 'cbt', 'Mengubah CBT'),
('cbt.delete', 'cbt', 'Menghapus CBT'),
('cbt.grade', 'cbt', 'Melihat hasil CBT'),

-- Grade
('grade.view', 'grade', 'Melihat nilai'),
('grade.create', 'grade', 'Membuat nilai'),
('grade.update', 'grade', 'Mengubah nilai'),

-- Attendance
('attendance.view', 'attendance', 'Melihat presensi'),
('attendance.create', 'attendance', 'Membuat presensi'),
('attendance.update', 'attendance', 'Mengubah presensi'),

-- Report
('report.view', 'report', 'Melihat rapor'),
('report.publish', 'report', 'Mempublikasikan rapor'),

-- Announcement
('announcement.view', 'announcement', 'Melihat pengumuman'),
('announcement.create', 'announcement', 'Membuat pengumuman'),
('announcement.update', 'announcement', 'Mengubah pengumuman'),

-- Forum
('forum.view', 'forum', 'Melihat forum'),
('forum.create', 'forum', 'Membuat forum'),
('forum.moderate', 'forum', 'Moderasi forum'),

-- System
('settings.view', 'system', 'Melihat pengaturan'),
('settings.update', 'system', 'Mengubah pengaturan'),
('audit.view', 'system', 'Melihat audit log')

ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- DEFAULT SYSTEM SETTINGS
-- ============================================================

INSERT INTO system_settings
    (setting_key, setting_value, setting_type, description, is_public)
VALUES
    ('school_name', 'SMK YPIPPI', 'string', 'Nama sekolah', TRUE),
    ('app_name', 'LMS YPIPPI', 'string', 'Nama aplikasi', TRUE),
    ('default_language', 'id', 'string', 'Bahasa default', TRUE),
    ('maintenance_mode', 'false', 'boolean', 'Mode maintenance', FALSE),
    ('allow_registration', 'false', 'boolean', 'Izinkan pendaftaran mandiri', FALSE),
    ('default_passing_score', '75', 'number', 'Nilai minimum kelulusan', TRUE),
    ('timezone', 'Asia/Jakarta', 'string', 'Timezone sistem', TRUE)
ON CONFLICT (setting_key) DO NOTHING;


-- ============================================================
-- DONE
-- ============================================================

SELECT
    'LMS database structure successfully created.' AS message;
