package com.mpg.kantropos.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

public class MetadataDTO {
  private String key;
  private Integer publicationYear;
  private List<String> authors;
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String title;
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String paperAbstract;
  
  public MetadataDTO(String key, Integer publicationYear, List<String> authors, String title, String paperAbstract) {
    this.key = key;
    this.publicationYear = publicationYear;
    this.authors = authors;
    this.title = title;
    this.paperAbstract = paperAbstract;
  }
  
  public String getKey() {
    return key;
  }
  
  public void setKey(String key) {
    this.key = key;
  }
  
  public Integer getPublicationYear() {
    return publicationYear;
  }
  
  public void setPublicationYear(Integer publicationYear) {
    this.publicationYear = publicationYear;
  }
  
  public List<String> getAuthors() {
    return authors;
  }
  
  public void setAuthors(List<String> authors) {
    this.authors = authors;
  }
  
  public String getTitle() {
    return title;
  }
  
  public void setTitle(String title) {
    this.title = title;
  }
  
  public String getPaperAbstract() {
    return paperAbstract;
  }
  
  public void setPaperAbstract(String paperAbstract) {
    this.paperAbstract = paperAbstract;
  }
}
