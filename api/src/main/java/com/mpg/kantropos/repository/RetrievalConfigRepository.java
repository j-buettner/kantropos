package com.mpg.kantropos.repository;

import com.mpg.kantropos.model.RetrievalConfig;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RetrievalConfigRepository extends JpaRepository<RetrievalConfig, Integer> {

  Optional<RetrievalConfig> findByModelAndSimilarityCutoffAndSimilarityTopK(
      String model, float similarityCutoff, int similarityTopK);
}
