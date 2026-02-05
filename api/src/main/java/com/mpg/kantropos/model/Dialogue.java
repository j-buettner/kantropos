package com.mpg.kantropos.model;

import jakarta.persistence.*;
import java.util.Date;
import java.util.List;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Dialogue {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String dialogueId;

  @CreatedBy private String userId;

  @CreatedDate private Date createdDate;

  @LastModifiedDate private Date lastModifiedDate;
  
  @Column(columnDefinition = "TEXT")
  private String title;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Exchange> exchanges;

  public Dialogue() {}

  public Dialogue(String title, List<Exchange> exchanges) {
    this.title = title;
    this.exchanges = exchanges;
  }

  public String getDialogueId() {
    return dialogueId;
  }

  public String getUserId() {
    return userId;
  }

  public Date getCreatedDate() {
    return createdDate;
  }

  public Date getLastModifiedDate() {
    return lastModifiedDate;
  }

  public String getTitle() {
    return title;
  }

  public List<Exchange> getExchanges() {
    return exchanges;
  }

  public Exchange getLastExchange() {
    if (exchanges != null && !exchanges.isEmpty()) {
      return exchanges.get(exchanges.size() - 1);
    }
    return null;
  }
}
