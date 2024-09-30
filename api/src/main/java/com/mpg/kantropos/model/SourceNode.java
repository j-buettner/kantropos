package com.mpg.kantropos.model;

import jakarta.persistence.*;

@Entity
public class SourceNode {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String filename;

  @Column(columnDefinition = "TEXT")
  private String excerpt;

  private double score;

  public SourceNode() {}

  public SourceNode(String filename, String excerpt, double score) {
    this.filename = filename;
    this.excerpt = excerpt;
    this.score = score;
  }

  public long getId() {
    return id;
  }

  public String getFilename() {
    return filename;
  }

  public String getExcerpt() {
    return excerpt;
  }

  public double getScore() {
    return score;
  }
}
