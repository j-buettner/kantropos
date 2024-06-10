package com.kantropos.mvp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.persistence.*;
import org.hibernate.annotations.NaturalId;

import java.util.List;

@Entity
public class Metadata {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @JsonIgnore
  private Integer id;
  
  @NaturalId
  @Column(nullable = false)
  @JsonIgnore
  private String key;
  
  private Integer publicationYear;
  
  @SuppressWarnings("JpaDataSourceORMInspection")
  @ElementCollection
  @CollectionTable(name = "metadata_authors", joinColumns = @JoinColumn(name = "metadata_id"))
  @Column(name = "author")
  private List<String> authors;
  
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String title;
  
  @Basic(fetch = FetchType.LAZY)
  @Column(columnDefinition = "TEXT")
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String paperAbstract;
  
  public Metadata() {
  }
  
  public Metadata(String key, Integer publicationYear, List<String> authors, String title, String paperAbstract) {
    this.key = key;
    this.publicationYear = publicationYear;
    this.authors = authors;
    this.title = title;
    this.paperAbstract = paperAbstract;
  }
  
  public Integer getId() {
    return id;
  }
  
  public String getKey() {
    return key;
  }
  
  public Integer getPublicationYear() {
    return publicationYear;
  }
  
  public List<String> getAuthors() {
    return authors;
  }
  
  public String getTitle() {
    return title;
  }
  
  public String getPaperAbstract() {
    return paperAbstract;
  }
}
