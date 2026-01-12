package com.mpg.kantropos.controller.dtos;

public record RetrievalConfigDTO(
    String model, float similarityCutoff, int similarityTopK, String postProcessor) {}
