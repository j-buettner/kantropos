package com.kantropos.mvp.model;

import jakarta.persistence.*;
import org.hibernate.annotations.NaturalId;

import java.util.List;

@Entity
public class Metadata {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;
  
  @NaturalId
  @Column(nullable = false)
  private String key;
  
  private Integer publicationYear;
  
  @SuppressWarnings("JpaDataSourceORMInspection")
  @ElementCollection
  @CollectionTable(name = "metadata_authors", joinColumns = @JoinColumn(name = "metadata_id"))
  @Column(name = "author")
  @OrderColumn(name = "author_order")
  private List<String> authors;
  
  @Column(columnDefinition = "TEXT")
  private String title;
  
  @Basic(fetch = FetchType.LAZY)
  @Column(columnDefinition = "TEXT")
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
