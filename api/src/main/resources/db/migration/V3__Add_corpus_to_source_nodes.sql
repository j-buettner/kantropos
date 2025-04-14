ALTER TABLE public.source_node
    ADD COLUMN corpus varchar(255);

UPDATE public.source_node sn
    SET corpus = m.corpus
    FROM public.metadata m
    WHERE sn.filename = m.key || '.pdf';

ALTER TABLE public.source_node
    ALTER COLUMN filename SET NOT NULL,
    ALTER COLUMN corpus SET NOT NULL;

ALTER TABLE ONLY public.metadata
    ADD CONSTRAINT uk_64x5o3ya3vqpyfusfxlu82s45 UNIQUE (key, corpus);
