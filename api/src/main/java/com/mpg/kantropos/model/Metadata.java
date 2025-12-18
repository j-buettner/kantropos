package com.mpg.kantropos.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
public class Metadata {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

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

  @Column(nullable = false)
  private String corpus;

  public Metadata() {}

  public Metadata(
      String key,
      Integer publicationYear,
      List<String> authors,
      String title,
      String paperAbstract,
      String corpus) {
    this.key = key;
    this.publicationYear = publicationYear;
    this.authors = authors;
    this.title = title;
    this.paperAbstract = paperAbstract;
    this.corpus = corpus;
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

  public String getCorpus() {
    return corpus;
  }
}
