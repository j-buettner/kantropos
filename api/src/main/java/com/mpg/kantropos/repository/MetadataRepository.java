package com.mpg.kantropos.repository;

import com.mpg.kantropos.model.Metadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MetadataRepository extends JpaRepository<Metadata, Integer> {
  
  Optional<Metadata> findByKey(String key);
}
