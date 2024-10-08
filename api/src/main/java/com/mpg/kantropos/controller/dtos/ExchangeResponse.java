package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record ExchangeResponse(
    String dialogueId, Long exchangeId, String answer, List<ReferenceDTO> references) {}
