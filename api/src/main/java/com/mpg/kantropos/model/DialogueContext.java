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
public class DialogueContext {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String contextId;

  @CreatedBy private String userId;

  @CreatedDate private Date createdDate;

  @LastModifiedDate private Date lastModifiedDate;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Exchange> exchanges;

  public DialogueContext() {}

  public DialogueContext(List<Exchange> exchanges) {
    this.exchanges = exchanges;
  }

  public String getContextId() {
    return contextId;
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
