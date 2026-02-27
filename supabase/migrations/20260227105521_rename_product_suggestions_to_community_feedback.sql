-- Rename the `product_suggestions` table to `community_feedback`
ALTER TABLE public.product_suggestions RENAME TO community_feedback;

-- Update the enum type to match the new naming, if needed we can rename it. 
-- For now, let's keep the enum types as `suggestion_type` and `suggestion_status` since enum renaming in postgres can be tricky, 
-- but let's change column names if they are suggestion specific.
-- We will rename `suggestion_type` column to `feedback_type` within the table to make it consistent.
ALTER TABLE public.community_feedback RENAME COLUMN suggestion_type TO feedback_type;

-- Update the audit log trigger function or any references if they exist as strings.
-- (Currently we handle audit logs manually via server actions, so no DB trigger needs updating, just the server actions)
