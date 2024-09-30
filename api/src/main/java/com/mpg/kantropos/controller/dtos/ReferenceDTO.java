package com.mpg.kantropos.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

public record ReferenceDTO(
    @JsonInclude(JsonInclude.Include.NON_NULL) String title,
    Integer publicationYear,
    @JsonInclude(JsonInclude.Include.NON_NULL) String paperAbstract,
    List<String> authors,
    List<SourceNodeDTO> sourceNodes) {}
