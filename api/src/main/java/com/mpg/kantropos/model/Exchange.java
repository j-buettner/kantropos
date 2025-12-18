package com.mpg.kantropos.model;

import jakarta.persistence.*;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Exchange {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @CreatedDate private Date createdDate;

  @Column(columnDefinition = "TEXT")
  private String question;

  @Column(columnDefinition = "TEXT")
  private String answer;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
  private List<SourceNode> sourceNodes;

  @ManyToOne private LlmConfig llmConfig;

  @ManyToOne private RetrievalConfig retrievalConfig;

  public Exchange() {}

  public Exchange(String question, String answer, List<SourceNode> sourceNodes) {
    this.question = question;
    this.answer = answer;
    this.sourceNodes = sourceNodes;
  }

  public Long getId() {
    return id;
  }

  public String getQuestion() {
    return question;
  }

  public String getAnswer() {
    return answer;
  }

  public List<SourceNode> getSourceNodes() {
    return sourceNodes;
  }

  public Optional<LlmConfig> getLlmConfig() {
    return Optional.ofNullable(llmConfig);
  }

  public Optional<RetrievalConfig> getRetrievalConfig() {
    return Optional.ofNullable(retrievalConfig);
  }

  public void setLlmConfig(LlmConfig llmConfig) {
    this.llmConfig = llmConfig;
  }

  public void setRetrievalConfig(RetrievalConfig retrievalConfig) {
    this.retrievalConfig = retrievalConfig;
  }
}
