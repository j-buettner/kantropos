package com.mpg.kantropos.repository;

import com.mpg.kantropos.model.Metadata;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MetadataRepository extends JpaRepository<Metadata, Integer> {
  
  Optional<Metadata> findByKeyAndCorpus(String key, String corpus);
}
