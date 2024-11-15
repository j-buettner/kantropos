package com.mpg.kantropos.repository;

import com.mpg.kantropos.model.Dialogue;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DialogueRepository extends JpaRepository<Dialogue, String> {

  Collection<Dialogue> findByUserIdOrderByCreatedDateDesc(String userId);
}
