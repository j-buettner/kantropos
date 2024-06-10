package com.kantropos.mvp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.kantropos.mvp.repository")
@EntityScan(basePackages = "com.kantropos.mvp.model")
public class WebApplication {
  
  public static void main(String[] args) {
    SpringApplication.run(WebApplication.class, args);
  }
}
