-- Strict completion: align isCompleted / completedAt with progressPercent >= 0.9
UPDATE "Progress"
SET
  "isCompleted" = ("progressPercent" >= 0.9),
  "completedAt" = CASE
    WHEN "progressPercent" >= 0.9 THEN COALESCE("completedAt", NOW())
    ELSE NULL
  END;
