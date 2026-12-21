-- LUMIO Development Seed (Fictional Sample Data Only)

INSERT INTO public.course_categories (slug, name, description, sort_order) VALUES
  ('web-development', 'Web Development', 'HTML, CSS, JavaScript, and accessible UI foundations.', 1),
  ('python', 'Python Programming', 'Core syntax, problem solving, and data structures.', 2),
  ('java', 'Java Foundations', 'Object-oriented design and core language essentials.', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.courses (slug, category_id, title, short_description, difficulty, price_minor, currency, status, estimated_minutes, published_at)
SELECT
  'html-css-starter-journey',
  c.id,
  'HTML & CSS Starter Journey',
  'Learn semantic HTML, responsive layouts, Flexbox, and CSS Grid with live interactive previews.',
  'beginner',
  0,
  'INR',
  'published',
  360,
  NOW()
FROM public.course_categories c WHERE c.slug = 'web-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.courses (slug, category_id, title, short_description, difficulty, price_minor, currency, status, estimated_minutes, published_at)
SELECT
  'python-problem-solving',
  c.id,
  'Python Problem Solving & Data Structures',
  'Master lists, dictionaries, recursion, and clean algorithmic thinking through hands-on practice.',
  'intermediate',
  149900,
  'INR',
  'published',
  540,
  NOW()
FROM public.course_categories c WHERE c.slug = 'python'
ON CONFLICT (slug) DO NOTHING;
