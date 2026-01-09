package com.mpg.kantropos.controller.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

public record FullExchangeDTO(
    String question,
    String answer,
    @JsonInclude(JsonInclude.Include.NON_NULL) LlmConfigDTO llmConfigs,
    List<ReferenceDTO> references,
    @JsonInclude(JsonInclude.Include.NON_NULL) RetrievalConfigDTO retrievalConfigs) {}
