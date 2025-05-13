UPDATE public.metadata
SET key = key || '.pdf'
WHERE key NOT LIKE '%.pdf';
