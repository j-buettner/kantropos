package com.kantropos.mvp.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

public class MetadataDTO {
  private Integer publicationYear;
  private List<String> authors;
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String title;
  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String paperAbstract;
  
  public MetadataDTO(Integer publicationYear, List<String> authors, String title, String paperAbstract) {
    this.publicationYear = publicationYear;
    this.authors = authors;
    this.title = title;
    this.paperAbstract = paperAbstract;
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
