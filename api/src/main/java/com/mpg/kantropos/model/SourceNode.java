package com.mpg.kantropos.model;

import jakarta.persistence.*;

@Entity
public class SourceNode {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String filename;

  @Column(nullable = false)
  private String corpus;

  @Column(columnDefinition = "TEXT")
  private String excerpt;

  @Column(nullable = false)
  private double score;

  public SourceNode() {}

  public SourceNode(String filename, String corpus, String excerpt, double score) {
    this.filename = filename;
    this.corpus = corpus;
    this.excerpt = excerpt;
    this.score = score;
  }

  public long getId() {
    return id;
  }

  public String getFilename() {
    return filename;
  }

  public String getCorpus() {
    return corpus;
  }

  public String getExcerpt() {
    return excerpt;
  }

  public double getScore() {
    return score;
  }
}
