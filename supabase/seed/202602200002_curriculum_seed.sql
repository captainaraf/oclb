-- Bangladesh curriculum hierarchy seed (class -> group -> subject -> chapter -> topic).
-- References used while preparing this structure:
-- 1) NCTB textbook lists for 2024-2026 (class-wise lists, including class 6/7/8/9-10 and XI-XII pages): https://nctb.gov.bd/site/page/6f2514dd-f79f-4811-8b8e-d7cb17ca58ec/-
-- 2) National Curriculum 2012 framework excerpts for science/humanities/business grouping in secondary/higher-secondary.

insert into public.curriculum_classes(slug, title, grade_level, sort_order)
values
  ('class-6', 'Class 6', 6, 6),
  ('class-7', 'Class 7', 7, 7),
  ('class-8', 'Class 8', 8, 8),
  ('class-9', 'Class 9', 9, 9),
  ('class-10', 'Class 10', 10, 10),
  ('class-11', 'Class 11', 11, 11),
  ('class-12', 'Class 12', 12, 12)
on conflict (slug) do update
set title = excluded.title,
    grade_level = excluded.grade_level,
    sort_order = excluded.sort_order;

with class_map as (
  select id, slug from public.curriculum_classes
)
insert into public.curriculum_groups(class_id, slug, title, sort_order)
select cm.id, g.slug, g.title, g.sort_order
from class_map cm
join (
  values
    ('class-6',  'general', 'General', 1),
    ('class-7',  'general', 'General', 1),
    ('class-8',  'general', 'General', 1),
    ('class-9',  'science', 'Science', 1),
    ('class-9',  'humanities', 'Humanities', 2),
    ('class-9',  'business', 'Business Studies', 3),
    ('class-10', 'science', 'Science', 1),
    ('class-10', 'humanities', 'Humanities', 2),
    ('class-10', 'business', 'Business Studies', 3),
    ('class-11', 'science', 'Science', 1),
    ('class-11', 'humanities', 'Humanities', 2),
    ('class-11', 'business', 'Business Studies', 3),
    ('class-12', 'science', 'Science', 1),
    ('class-12', 'humanities', 'Humanities', 2),
    ('class-12', 'business', 'Business Studies', 3)
) as g(class_slug, slug, title, sort_order)
  on cm.slug = g.class_slug
on conflict (class_id, slug) do update
set title = excluded.title,
    sort_order = excluded.sort_order;

with group_map as (
  select cg.id, cc.slug as class_slug, cg.slug as group_slug
  from public.curriculum_groups cg
  join public.curriculum_classes cc on cc.id = cg.class_id
),
subject_seed as (
  select * from (
    values
      -- Class 6 (General)
      ('class-6','general','bangla','Bangla',1),
      ('class-6','general','english','English',2),
      ('class-6','general','mathematics','Mathematics',3),
      ('class-6','general','science-investigation','Science Investigation',4),
      ('class-6','general','science-practice','Science Practice',5),
      ('class-6','general','history-social-science','History and Social Science',6),
      ('class-6','general','digital-technology','Digital Technology',7),
      ('class-6','general','health-protection','Health Protection',8),
      ('class-6','general','life-livelihood','Life and Livelihood',9),
      ('class-6','general','arts-culture','Arts and Culture',10),
      ('class-6','general','islam-education','Islam and Moral Education',11),
      ('class-6','general','hindu-religion','Hindu Religion and Moral Education',12),
      ('class-6','general','christian-religion','Christian Religion and Moral Education',13),
      ('class-6','general','buddhist-religion','Buddhist Religion and Moral Education',14),

      -- Class 7 (General)
      ('class-7','general','bangla','Bangla',1),
      ('class-7','general','english','English',2),
      ('class-7','general','mathematics','Mathematics',3),
      ('class-7','general','science-investigation','Science Investigation',4),
      ('class-7','general','science-practice','Science Practice',5),
      ('class-7','general','history-social-science','History and Social Science',6),
      ('class-7','general','digital-technology','Digital Technology',7),
      ('class-7','general','health-protection','Health Protection',8),
      ('class-7','general','life-livelihood','Life and Livelihood',9),
      ('class-7','general','arts-culture','Arts and Culture',10),
      ('class-7','general','islam-education','Islam and Moral Education',11),
      ('class-7','general','hindu-religion','Hindu Religion and Moral Education',12),
      ('class-7','general','christian-religion','Christian Religion and Moral Education',13),
      ('class-7','general','buddhist-religion','Buddhist Religion and Moral Education',14),

      -- Class 8 (General)
      ('class-8','general','bangla','Bangla',1),
      ('class-8','general','english','English',2),
      ('class-8','general','mathematics','Mathematics',3),
      ('class-8','general','science-investigation','Science Investigation',4),
      ('class-8','general','science-practice','Science Practice',5),
      ('class-8','general','history-social-science','History and Social Science',6),
      ('class-8','general','digital-technology','Digital Technology',7),
      ('class-8','general','health-protection','Health Protection',8),
      ('class-8','general','life-livelihood','Life and Livelihood',9),
      ('class-8','general','arts-culture','Arts and Culture',10),
      ('class-8','general','islam-education','Islam and Moral Education',11),
      ('class-8','general','hindu-religion','Hindu Religion and Moral Education',12),
      ('class-8','general','christian-religion','Christian Religion and Moral Education',13),
      ('class-8','general','buddhist-religion','Buddhist Religion and Moral Education',14),

      -- Class 9/10 Science
      ('class-9','science','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-9','science','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-9','science','english-1st-paper','English 1st Paper',3),
      ('class-9','science','english-2nd-paper','English 2nd Paper',4),
      ('class-9','science','mathematics','Mathematics',5),
      ('class-9','science','physics','Physics',6),
      ('class-9','science','chemistry','Chemistry',7),
      ('class-9','science','biology','Biology',8),
      ('class-9','science','higher-mathematics','Higher Mathematics',9),
      ('class-9','science','ict','Information and Communication Technology',10),
      ('class-9','science','bangladesh-global-studies','Bangladesh and Global Studies',11),

      ('class-10','science','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-10','science','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-10','science','english-1st-paper','English 1st Paper',3),
      ('class-10','science','english-2nd-paper','English 2nd Paper',4),
      ('class-10','science','mathematics','Mathematics',5),
      ('class-10','science','physics','Physics',6),
      ('class-10','science','chemistry','Chemistry',7),
      ('class-10','science','biology','Biology',8),
      ('class-10','science','higher-mathematics','Higher Mathematics',9),
      ('class-10','science','ict','Information and Communication Technology',10),
      ('class-10','science','bangladesh-global-studies','Bangladesh and Global Studies',11),

      -- Class 9/10 Humanities
      ('class-9','humanities','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-9','humanities','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-9','humanities','english-1st-paper','English 1st Paper',3),
      ('class-9','humanities','english-2nd-paper','English 2nd Paper',4),
      ('class-9','humanities','mathematics','Mathematics',5),
      ('class-9','humanities','history-of-bangladesh-world-civilization','History of Bangladesh and World Civilization',6),
      ('class-9','humanities','civics-citizenship','Civics and Citizenship',7),
      ('class-9','humanities','economics','Economics',8),
      ('class-9','humanities','geography-environment','Geography and Environment',9),
      ('class-9','humanities','ict','Information and Communication Technology',10),
      ('class-9','humanities','bangladesh-global-studies','Bangladesh and Global Studies',11),

      ('class-10','humanities','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-10','humanities','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-10','humanities','english-1st-paper','English 1st Paper',3),
      ('class-10','humanities','english-2nd-paper','English 2nd Paper',4),
      ('class-10','humanities','mathematics','Mathematics',5),
      ('class-10','humanities','history-of-bangladesh-world-civilization','History of Bangladesh and World Civilization',6),
      ('class-10','humanities','civics-citizenship','Civics and Citizenship',7),
      ('class-10','humanities','economics','Economics',8),
      ('class-10','humanities','geography-environment','Geography and Environment',9),
      ('class-10','humanities','ict','Information and Communication Technology',10),
      ('class-10','humanities','bangladesh-global-studies','Bangladesh and Global Studies',11),

      -- Class 9/10 Business
      ('class-9','business','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-9','business','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-9','business','english-1st-paper','English 1st Paper',3),
      ('class-9','business','english-2nd-paper','English 2nd Paper',4),
      ('class-9','business','mathematics','Mathematics',5),
      ('class-9','business','accounting','Accounting',6),
      ('class-9','business','finance-banking','Finance and Banking',7),
      ('class-9','business','business-entrepreneurship','Business Entrepreneurship',8),
      ('class-9','business','ict','Information and Communication Technology',9),
      ('class-9','business','bangladesh-global-studies','Bangladesh and Global Studies',10),

      ('class-10','business','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-10','business','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-10','business','english-1st-paper','English 1st Paper',3),
      ('class-10','business','english-2nd-paper','English 2nd Paper',4),
      ('class-10','business','mathematics','Mathematics',5),
      ('class-10','business','accounting','Accounting',6),
      ('class-10','business','finance-banking','Finance and Banking',7),
      ('class-10','business','business-entrepreneurship','Business Entrepreneurship',8),
      ('class-10','business','ict','Information and Communication Technology',9),
      ('class-10','business','bangladesh-global-studies','Bangladesh and Global Studies',10),

      -- Class 11/12 Science
      ('class-11','science','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-11','science','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-11','science','english-1st-paper','English 1st Paper',3),
      ('class-11','science','english-2nd-paper','English 2nd Paper',4),
      ('class-11','science','ict','Information and Communication Technology',5),
      ('class-11','science','physics-1st-paper','Physics 1st Paper',6),
      ('class-11','science','physics-2nd-paper','Physics 2nd Paper',7),
      ('class-11','science','chemistry-1st-paper','Chemistry 1st Paper',8),
      ('class-11','science','chemistry-2nd-paper','Chemistry 2nd Paper',9),
      ('class-11','science','higher-mathematics-1st-paper','Higher Mathematics 1st Paper',10),
      ('class-11','science','higher-mathematics-2nd-paper','Higher Mathematics 2nd Paper',11),
      ('class-11','science','biology-1st-paper','Biology 1st Paper',12),
      ('class-11','science','biology-2nd-paper','Biology 2nd Paper',13),

      ('class-12','science','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-12','science','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-12','science','english-1st-paper','English 1st Paper',3),
      ('class-12','science','english-2nd-paper','English 2nd Paper',4),
      ('class-12','science','ict','Information and Communication Technology',5),
      ('class-12','science','physics-1st-paper','Physics 1st Paper',6),
      ('class-12','science','physics-2nd-paper','Physics 2nd Paper',7),
      ('class-12','science','chemistry-1st-paper','Chemistry 1st Paper',8),
      ('class-12','science','chemistry-2nd-paper','Chemistry 2nd Paper',9),
      ('class-12','science','higher-mathematics-1st-paper','Higher Mathematics 1st Paper',10),
      ('class-12','science','higher-mathematics-2nd-paper','Higher Mathematics 2nd Paper',11),
      ('class-12','science','biology-1st-paper','Biology 1st Paper',12),
      ('class-12','science','biology-2nd-paper','Biology 2nd Paper',13),

      -- Class 11/12 Humanities
      ('class-11','humanities','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-11','humanities','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-11','humanities','english-1st-paper','English 1st Paper',3),
      ('class-11','humanities','english-2nd-paper','English 2nd Paper',4),
      ('class-11','humanities','ict','Information and Communication Technology',5),
      ('class-11','humanities','civics-good-governance','Civics and Good Governance',6),
      ('class-11','humanities','history','History',7),
      ('class-11','humanities','islamic-history-culture','Islamic History and Culture',8),
      ('class-11','humanities','geography','Geography',9),
      ('class-11','humanities','economics','Economics',10),
      ('class-11','humanities','social-work','Social Work',11),

      ('class-12','humanities','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-12','humanities','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-12','humanities','english-1st-paper','English 1st Paper',3),
      ('class-12','humanities','english-2nd-paper','English 2nd Paper',4),
      ('class-12','humanities','ict','Information and Communication Technology',5),
      ('class-12','humanities','civics-good-governance','Civics and Good Governance',6),
      ('class-12','humanities','history','History',7),
      ('class-12','humanities','islamic-history-culture','Islamic History and Culture',8),
      ('class-12','humanities','geography','Geography',9),
      ('class-12','humanities','economics','Economics',10),
      ('class-12','humanities','social-work','Social Work',11),

      -- Class 11/12 Business
      ('class-11','business','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-11','business','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-11','business','english-1st-paper','English 1st Paper',3),
      ('class-11','business','english-2nd-paper','English 2nd Paper',4),
      ('class-11','business','ict','Information and Communication Technology',5),
      ('class-11','business','accounting-1st-paper','Accounting 1st Paper',6),
      ('class-11','business','accounting-2nd-paper','Accounting 2nd Paper',7),
      ('class-11','business','business-organization-management-1st-paper','Business Organization and Management 1st Paper',8),
      ('class-11','business','business-organization-management-2nd-paper','Business Organization and Management 2nd Paper',9),
      ('class-11','business','finance-banking-insurance-1st-paper','Finance, Banking and Insurance 1st Paper',10),
      ('class-11','business','finance-banking-insurance-2nd-paper','Finance, Banking and Insurance 2nd Paper',11),

      ('class-12','business','bangla-1st-paper','Bangla 1st Paper',1),
      ('class-12','business','bangla-2nd-paper','Bangla 2nd Paper',2),
      ('class-12','business','english-1st-paper','English 1st Paper',3),
      ('class-12','business','english-2nd-paper','English 2nd Paper',4),
      ('class-12','business','ict','Information and Communication Technology',5),
      ('class-12','business','accounting-1st-paper','Accounting 1st Paper',6),
      ('class-12','business','accounting-2nd-paper','Accounting 2nd Paper',7),
      ('class-12','business','business-organization-management-1st-paper','Business Organization and Management 1st Paper',8),
      ('class-12','business','business-organization-management-2nd-paper','Business Organization and Management 2nd Paper',9),
      ('class-12','business','finance-banking-insurance-1st-paper','Finance, Banking and Insurance 1st Paper',10),
      ('class-12','business','finance-banking-insurance-2nd-paper','Finance, Banking and Insurance 2nd Paper',11)
  ) as t(class_slug, group_slug, subject_slug, title, sort_order)
)
insert into public.curriculum_subjects(group_id, slug, title, sort_order)
select gm.id, ss.subject_slug, ss.title, ss.sort_order
from subject_seed ss
join group_map gm on gm.class_slug = ss.class_slug and gm.group_slug = ss.group_slug
on conflict (group_id, slug) do update
set title = excluded.title,
    sort_order = excluded.sort_order;

-- Generic chapter scaffolding for all subjects. Contributors can refine chapter names later.
insert into public.curriculum_chapters(subject_id, slug, title, chapter_no, summary)
select
  s.id,
  format('%s-chapter-%s', s.slug, g.n),
  format('Chapter %s', g.n),
  g.n,
  'Initial chapter scaffold. To be refined by contributors according to NCTB chapter naming.'
from public.curriculum_subjects s
cross join generate_series(1, 8) as g(n)
on conflict (subject_id, chapter_no) do nothing;

-- Replace physics chapters for class 11/12 science with concrete chapter titles.
with physics_subjects as (
  select s.id, cc.slug as class_slug
  from public.curriculum_subjects s
  join public.curriculum_groups cg on cg.id = s.group_id
  join public.curriculum_classes cc on cc.id = cg.class_id
  where cg.slug = 'science'
    and s.slug = 'physics-1st-paper'
    and cc.slug in ('class-11', 'class-12')
)
delete from public.curriculum_chapters ch
using physics_subjects ps
where ch.subject_id = ps.id;

with physics_subjects as (
  select s.id, cc.slug as class_slug
  from public.curriculum_subjects s
  join public.curriculum_groups cg on cg.id = s.group_id
  join public.curriculum_classes cc on cc.id = cg.class_id
  where cg.slug = 'science'
    and s.slug = 'physics-1st-paper'
    and cc.slug = 'class-11'
),
chapter_seed as (
  select * from (
    values
      (1, 'physical-world-and-measurement', 'Physical World and Measurement'),
      (2, 'motion-in-a-straight-line', 'Motion in a Straight Line'),
      (3, 'motion-in-a-plane', 'Motion in a Plane'),
      (4, 'laws-of-motion', 'Laws of Motion'),
      (5, 'work-energy-power', 'Work, Energy and Power'),
      (6, 'rotational-motion', 'Rotational Motion'),
      (7, 'gravitation', 'Gravitation'),
      (8, 'properties-of-matter', 'Properties of Matter')
  ) as t(chapter_no, slug, title)
)
insert into public.curriculum_chapters(subject_id, slug, title, chapter_no)
select ps.id, cs.slug, cs.title, cs.chapter_no
from physics_subjects ps
cross join chapter_seed cs
on conflict (subject_id, chapter_no) do update
set slug = excluded.slug,
    title = excluded.title;

with physics_subjects as (
  select s.id, cc.slug as class_slug
  from public.curriculum_subjects s
  join public.curriculum_groups cg on cg.id = s.group_id
  join public.curriculum_classes cc on cc.id = cg.class_id
  where cg.slug = 'science'
    and s.slug = 'physics-1st-paper'
    and cc.slug = 'class-12'
),
chapter_seed as (
  select * from (
    values
      (1, 'thermodynamics', 'Thermodynamics'),
      (2, 'oscillations-and-waves', 'Oscillations and Waves'),
      (3, 'electrostatics', 'Electrostatics'),
      (4, 'current-electricity', 'Current Electricity')
  ) as t(chapter_no, slug, title)
)
insert into public.curriculum_chapters(subject_id, slug, title, chapter_no)
select ps.id, cs.slug, cs.title, cs.chapter_no
from physics_subjects ps
cross join chapter_seed cs
on conflict (subject_id, chapter_no) do update
set slug = excluded.slug,
    title = excluded.title;

-- Topic scaffolding: each chapter gets default topics, then selected subjects get refined topic names.
insert into public.curriculum_topics(chapter_id, slug, title, topic_no, summary)
select
  ch.id,
  format('%s-topic-%s', ch.slug, g.n),
  format('Topic %s', g.n),
  g.n,
  'Initial topic scaffold. To be refined by contributors according to NCTB topic flow.'
from public.curriculum_chapters ch
cross join generate_series(1, 3) as g(n)
on conflict (chapter_id, topic_no) do nothing;

-- Refined topics for Class 11 Science Physics 1st Paper
with class11_physics as (
  select ch.id as chapter_id, ch.slug as chapter_slug
  from public.curriculum_chapters ch
  join public.curriculum_subjects s on s.id = ch.subject_id
  join public.curriculum_groups g on g.id = s.group_id
  join public.curriculum_classes c on c.id = g.class_id
  where c.slug = 'class-11'
    and g.slug = 'science'
    and s.slug = 'physics-1st-paper'
),
topic_seed as (
  select * from (
    values
      ('physical-world-and-measurement', 1, 'scope-of-physics', 'Scope of Physics'),
      ('physical-world-and-measurement', 2, 'units-and-dimensions', 'Units and Dimensions'),
      ('physical-world-and-measurement', 3, 'errors-in-measurement', 'Errors in Measurement'),
      ('motion-in-a-straight-line', 1, 'position-displacement-distance', 'Position, Displacement and Distance'),
      ('motion-in-a-straight-line', 2, 'uniformly-accelerated-motion', 'Uniformly Accelerated Motion'),
      ('motion-in-a-plane', 1, 'vectors-and-vector-operations', 'Vectors and Vector Operations'),
      ('motion-in-a-plane', 2, 'projectile-motion', 'Projectile Motion'),
      ('laws-of-motion', 1, 'newtons-laws-of-motion', 'Newton''s Laws of Motion'),
      ('work-energy-power', 1, 'work-and-energy', 'Work and Energy'),
      ('rotational-motion', 1, 'circular-motion', 'Circular Motion'),
      ('rotational-motion', 2, 'moment-of-inertia-and-torque', 'Moment of Inertia and Torque'),
      ('gravitation', 1, 'newtons-law-of-gravitation', 'Newton''s Law of Gravitation'),
      ('gravitation', 2, 'orbital-motion-and-satellites', 'Orbital Motion and Satellites'),
      ('properties-of-matter', 1, 'elasticity', 'Elasticity'),
      ('properties-of-matter', 2, 'fluid-mechanics', 'Fluid Mechanics')
  ) as t(chapter_slug, topic_no, slug, title)
)
insert into public.curriculum_topics(chapter_id, slug, title, topic_no)
select cp.chapter_id, ts.slug, ts.title, ts.topic_no
from class11_physics cp
join topic_seed ts on ts.chapter_slug = cp.chapter_slug
on conflict (chapter_id, topic_no) do update
set slug = excluded.slug,
    title = excluded.title;

-- Refined topics for Class 12 Science Physics 1st Paper
with class12_physics as (
  select ch.id as chapter_id, ch.slug as chapter_slug
  from public.curriculum_chapters ch
  join public.curriculum_subjects s on s.id = ch.subject_id
  join public.curriculum_groups g on g.id = s.group_id
  join public.curriculum_classes c on c.id = g.class_id
  where c.slug = 'class-12'
    and g.slug = 'science'
    and s.slug = 'physics-1st-paper'
),
topic_seed as (
  select * from (
    values
      ('thermodynamics', 1, 'heat-and-temperature', 'Heat and Temperature'),
      ('thermodynamics', 2, 'laws-of-thermodynamics', 'Laws of Thermodynamics'),
      ('oscillations-and-waves', 1, 'simple-harmonic-motion', 'Simple Harmonic Motion'),
      ('oscillations-and-waves', 2, 'wave-motion', 'Wave Motion'),
      ('electrostatics', 1, 'electric-charge-and-coulombs-law', 'Electric Charge and Coulomb''s Law'),
      ('electrostatics', 2, 'electric-potential-and-capacitance', 'Electric Potential and Capacitance'),
      ('current-electricity', 1, 'ohms-law-and-resistance', 'Ohm''s Law and Resistance'),
      ('current-electricity', 2, 'electrical-energy-and-power', 'Electrical Energy and Power')
  ) as t(chapter_slug, topic_no, slug, title)
)
insert into public.curriculum_topics(chapter_id, slug, title, topic_no)
select cp.chapter_id, ts.slug, ts.title, ts.topic_no
from class12_physics cp
join topic_seed ts on ts.chapter_slug = cp.chapter_slug
on conflict (chapter_id, topic_no) do update
set slug = excluded.slug,
    title = excluded.title;
