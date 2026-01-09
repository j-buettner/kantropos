package com.mpg.kantropos.model;

import jakarta.persistence.*;

@Entity
public class RetrievalConfig {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  @Column(nullable = false)
  private String model;

  private String postprocessor;

  private float similarityCutoff;

  private int similarityTopK;

  public RetrievalConfig() {}

  public RetrievalConfig(String model) {
    this.model = model;
  }

  public Integer getId() {
    return id;
  }

  public String getModel() {
    return model;
  }

  public String getPostprocessor() {
        return postprocessor;
    }

  public float getSimilarityCutoff() {
    return similarityCutoff;
  }

  public int getSimilarityTopK() {
    return similarityTopK;
  }

  public void setPostprocessor(String postprocessor) {
        this.postprocessor = postprocessor;
    }

  public void setSimilarityCutoff(float similarityCutoff) {
    this.similarityCutoff = similarityCutoff;
  }

  public void setSimilarityTopK(int similarityTopK) {
    this.similarityTopK = similarityTopK;
  }
}
