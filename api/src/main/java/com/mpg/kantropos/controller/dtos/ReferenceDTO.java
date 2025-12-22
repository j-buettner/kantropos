package com.mpg.kantropos.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

public record ReferenceDTO(
    String corpus,
    @JsonInclude(JsonInclude.Include.NON_NULL) String title,
    @JsonInclude(JsonInclude.Include.NON_NULL) Integer publicationYear,
    @JsonInclude(JsonInclude.Include.NON_NULL) String paperAbstract,
    @JsonInclude(JsonInclude.Include.NON_NULL) List<String> authors,
    @JsonInclude(JsonInclude.Include.NON_NULL) String filename,
    List<SourceNodeDTO> sourceNodes) {}
