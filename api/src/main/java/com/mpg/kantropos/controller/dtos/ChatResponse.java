package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record ChatResponse(
    String contextId, Long exchangeId, String answer, List<ReferenceDTO> references) {}
