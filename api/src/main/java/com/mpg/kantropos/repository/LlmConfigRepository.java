package com.mpg.kantropos.repository;

import com.mpg.kantropos.model.LlmConfig;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LlmConfigRepository extends JpaRepository<LlmConfig, Integer> {

  Optional<LlmConfig> findByModelAndTemperature(String model, float temperature);
}
