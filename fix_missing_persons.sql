-- Fix Missing Person Records Without posted_by Field
-- This script will update records that have null posted_by values

-- First, let's see what records are affected
SELECT 
  id, 
  name, 
  age, 
  gender, 
  created_at,
  posted_by
FROM missing_persons 
WHERE posted_by IS NULL;

-- Update records to assign them to a default user (you'll need to specify a user ID)
-- Replace 'YOUR_DEFAULT_USER_ID' with an actual user ID from your profiles table

-- Option 1: Assign to a specific user (recommended for testing)
-- UPDATE missing_persons 
-- SET posted_by = 'YOUR_DEFAULT_USER_ID'::uuid
-- WHERE posted_by IS NULL;

-- Option 2: Delete invalid records (use with caution)
-- DELETE FROM missing_persons 
-- WHERE posted_by IS NULL;

-- Option 3: Set posted_by to the first available user (use with caution)
-- UPDATE missing_persons 
-- SET posted_by = (SELECT id FROM profiles LIMIT 1)
-- WHERE posted_by IS NULL;

-- After running the update, verify the fix:
SELECT 
  id, 
  name, 
  age, 
  gender, 
  created_at,
  posted_by
FROM missing_persons 
WHERE posted_by IS NOT NULL
ORDER BY created_at DESC
LIMIT 10;


