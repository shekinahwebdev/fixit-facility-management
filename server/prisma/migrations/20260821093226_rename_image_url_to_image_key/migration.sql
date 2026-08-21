-- Rename rather than drop+add: preserves any existing imageUrl values
-- (there are none as of this migration, but a rename is the correct
-- operation regardless) instead of discarding the column outright.
ALTER TABLE "issues" RENAME COLUMN "imageUrl" TO "imageKey";
