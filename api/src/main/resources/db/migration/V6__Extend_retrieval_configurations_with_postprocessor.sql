ALTER TABLE retrieval_config
    ADD COLUMN postprocessor varchar(255) NOT NULL DEFAULT 'similarity';

ALTER TABLE retrieval_config
    ALTER COLUMN postprocessor DROP DEFAULT;
