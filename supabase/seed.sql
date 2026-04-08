-- Advisors Table
CREATE TABLE advisors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students Table
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id UUID REFERENCES advisors(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
  priority INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student Briefings (Depth data)
CREATE TABLE student_briefings (
  student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  detailed_case_briefing TEXT NOT NULL
);

-- Interaction Logs
CREATE TABLE interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id UUID REFERENCES advisors(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'email', 'call', 'note', 'resolution'
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Example Insert (Seed)
-- INSERT INTO advisors (full_name, email) VALUES ('Dr. Julian Santiago', 'advisor@example.com');
