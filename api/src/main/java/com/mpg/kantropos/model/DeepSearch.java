package com.mpg.kantropos.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class DeepSearch {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @CreatedDate private Date createdDate;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Exchange> followUps = new ArrayList<>();

  @Column(columnDefinition = "TEXT")
  private String synthesizedAnswer;

  @Column(columnDefinition = "TEXT")
  private String thinking;

  public DeepSearch() {}

  public Long getId() {
    return id;
  }

  public Date getCreatedDate() {
    return createdDate;
  }

  public List<Exchange> getFollowUps() {
    return followUps;
  }

  public void addFollowUp(Exchange followUp) {
    followUps.add(followUp);
  }

  public String getSynthesizedAnswer() {
    return synthesizedAnswer;
  }

  public String getThinking() {
    return thinking;
  }

  public void setSynthesizedAnswer(String synthesizedAnswer) {
    this.synthesizedAnswer = synthesizedAnswer;
  }

  public void setThinking(String thinking) {
    this.thinking = thinking;
  }
}
