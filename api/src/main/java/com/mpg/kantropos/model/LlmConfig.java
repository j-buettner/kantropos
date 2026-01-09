package com.mpg.kantropos.model;

import jakarta.persistence.*;

@Entity
public class LlmConfig {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  @Column(nullable = false)
  private String model;

  private float temperature;

  public LlmConfig() {}

  public LlmConfig(String model) {
    this.model = model;
  }

  public Integer getId() {
    return id;
  }

  public String getModel() {
    return model;
  }

  public float getTemperature() {
    return temperature;
  }

  public void setTemperature(float temperature) {
    this.temperature = temperature;
  }
}
