package com.mpg.kantropos.controller.dtos;

import java.util.Collection;
import java.util.List;

public record FollowUpExchangeResponse(
    String dialogueId,
    Long exchangeId,
    String question,
    String answer,
    Collection<String> corpora,
    List<ReferenceDTO> references) {}
