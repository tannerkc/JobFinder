CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#6366f1',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS search_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    search_term TEXT NOT NULL,
    location TEXT,
    state TEXT,
    distance_miles INTEGER DEFAULT 50,
    job_type TEXT,
    is_remote INTEGER DEFAULT 0,
    sites TEXT DEFAULT 'indeed,linkedin',
    results_wanted INTEGER DEFAULT 120,
    hours_old INTEGER DEFAULT 500,
    is_active INTEGER DEFAULT 1,
    schedule_interval_hours REAL DEFAULT 0,
    last_scan_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    profile_id INTEGER REFERENCES profiles(id),
    experience_level TEXT
);

CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    company_url TEXT,
    job_url TEXT NOT NULL UNIQUE,
    location_city TEXT,
    location_state TEXT,
    location_country TEXT DEFAULT 'US',
    is_remote INTEGER DEFAULT 0,
    description TEXT,
    job_type TEXT,
    salary_min REAL,
    salary_max REAL,
    salary_currency TEXT DEFAULT 'USD',
    date_posted TEXT,
    date_scraped TEXT NOT NULL,
    source TEXT NOT NULL,
    status TEXT DEFAULT 'new',
    is_bookmarked INTEGER DEFAULT 0,
    search_config_id INTEGER REFERENCES search_configs(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    profile_id INTEGER REFERENCES profiles(id)
);

CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_state_city ON jobs(location_state, location_city);
CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs(source);
CREATE INDEX IF NOT EXISTS idx_jobs_date_scraped ON jobs(date_scraped);
CREATE INDEX IF NOT EXISTS idx_jobs_bookmarked ON jobs(is_bookmarked);

CREATE TABLE IF NOT EXISTS job_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_job_notes_job ON job_notes(job_id);

CREATE TABLE IF NOT EXISTS resumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    file_type TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    parsed_skills TEXT,
    parsed_name TEXT,
    parsed_email TEXT,
    parsed_phone TEXT,
    is_active INTEGER DEFAULT 1,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
    profile_id INTEGER REFERENCES profiles(id)
);

CREATE TABLE IF NOT EXISTS embeddings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_type TEXT NOT NULL,
    ref_id TEXT NOT NULL,
    embedding BLOB NOT NULL,
    model_name TEXT NOT NULL DEFAULT 'all-MiniLM-L6-v2',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(ref_type, ref_id)
);

CREATE TABLE IF NOT EXISTS match_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resume_id INTEGER NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    overall_score REAL NOT NULL,
    embedding_similarity REAL NOT NULL,
    skill_overlap_score REAL NOT NULL,
    keyword_score REAL NOT NULL,
    suggestions TEXT,
    computed_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(resume_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_match_score ON match_results(overall_score);

CREATE TABLE IF NOT EXISTS scan_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    search_config_id INTEGER REFERENCES search_configs(id),
    trigger_type TEXT NOT NULL,
    status TEXT DEFAULT 'running',
    started_at TEXT NOT NULL,
    completed_at TEXT,
    jobs_found INTEGER DEFAULT 0,
    jobs_new INTEGER DEFAULT 0,
    error_message TEXT
);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Application Timeline
CREATE TABLE IF NOT EXISTS application_stages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    stage TEXT NOT NULL,
    entered_at TEXT NOT NULL DEFAULT (datetime('now')),
    exited_at TEXT,
    contact_name TEXT,
    contact_email TEXT,
    contact_title TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_app_stages_job ON application_stages(job_id);
CREATE INDEX IF NOT EXISTS idx_app_stages_stage ON application_stages(stage);

-- Networking Tracker
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    title TEXT,
    company TEXT NOT NULL,
    email TEXT,
    linkedin_url TEXT,
    relationship TEXT DEFAULT 'colleague',
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_contacts_company ON contacts(company);

CREATE TABLE IF NOT EXISTS contact_interactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    interaction_type TEXT NOT NULL,
    occurred_at TEXT NOT NULL DEFAULT (datetime('now')),
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_interactions_contact ON contact_interactions(contact_id);

CREATE TABLE IF NOT EXISTS job_contacts (
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    contact_id INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, contact_id)
);

-- Skills Gap Analysis
CREATE TABLE IF NOT EXISTS job_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill TEXT NOT NULL,
    category TEXT,
    extracted_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(job_id, skill)
);
CREATE INDEX IF NOT EXISTS idx_job_skills_skill ON job_skills(skill);
CREATE INDEX IF NOT EXISTS idx_job_skills_job ON job_skills(job_id);
