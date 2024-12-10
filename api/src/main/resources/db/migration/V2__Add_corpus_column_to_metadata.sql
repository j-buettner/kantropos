ALTER TABLE public.metadata
    ADD COLUMN corpus varchar(255) NOT NULL DEFAULT 'sample-corpus';

ALTER TABLE public.metadata
    ALTER COLUMN corpus DROP DEFAULT;

ALTER TABLE public.metadata
    DROP CONSTRAINT uk_64x5o3ya3vqpyfusfxlu82s45;
